// Severe-weather push SENDER. Iterates every stored subscription, checks that
// location's official warnings and forecast, and pushes a localized
// notification when one appears (deduped so a standing warning isn't re-sent).
//
// NOT public: protected by a shared bearer token (PUSH_SEND_TOKEN). Meant to be
// invoked on a schedule by an external cron / the platform scheduler, e.g.
//     curl -X POST -H "Authorization: Bearer $PUSH_SEND_TOKEN" https://…/api/push/send
//
// Inert until VAPID keys + the token are configured (returns 503), so deploying
// this code changes nothing until the operator opts in.
import { withApiCounter } from "@/lib/api-stats";
import { safeEqual } from "@/lib/safe-equal";
import { createHash } from "node:crypto";
import { sendNotification, setVapidDetails, type PushSubscription as WebPushSubscription } from "web-push";
import { allPushSubscriptions, clearPushAlert, deletePushSubscription, markPushSent, type PushSubscriptionRow } from "@/lib/db/push";
import { nearestNamedPlace, regionDisplayName } from "@/lib/db/seo";
import { getForecastDirect, getAirQualityDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { deriveAlerts, type Severity, type WeatherAlert } from "@/lib/alerts";
import { tstr } from "@/lib/i18n-server";
import { localizeWarning } from "@/lib/warn-i18n";
import { resolveWarningsResult } from "@/lib/warnings/dispatch";
import { warningLocationHref } from "@/lib/warning-location";
import { pushCopy } from "@/lib/push-copy";
import type { UnitSystem } from "@/lib/types";

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY ?? "";
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@weathervio.com";
const SEND_TOKEN = process.env.PUSH_SEND_TOKEN ?? "";
// Bound provider and push-service pressure while removing the serial delivery bottleneck.
const SEND_CONCURRENCY = 6;
const SEND_TIMEOUT_MS = 8_000;

// Only push real hazards — advisories (UV etc.) are too noisy for an interruption.
const PUSHABLE: ReadonlySet<Severity> = new Set<Severity>(["warning", "watch"]);

let _vapidReady = false;
function ensureVapid(): boolean {
  if (_vapidReady) return true;
  if (!VAPID_PUBLIC || !VAPID_PRIVATE) return false;
  setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);
  _vapidReady = true;
  return true;
}

/** Highest-severity pushable alert for a location, or null (no hazard / fetch failed). */
async function modelAlert(lat: number, lon: number, lang: string, units: UnitSystem) {
  try {
    const [f, air] = await Promise.all([
      getForecastDirect(lat, lon, 1800, await timezoneForCoords(lat, lon)),
      getAirQualityDirect(lat, lon).catch(() => null),
    ]);
    return { complete: air !== null, alert: deriveAlerts(f, air, (k) => tstr(lang, k), units).find((a) => PUSHABLE.has(a.severity)) ?? null };
  } catch {
    return { complete: false, alert: null };
  }
}

type LocationAlerts = { alert: WeatherAlert | null; official: boolean; clear: boolean; country: string; admin1: string };
async function locationAlerts({ lat, lon, name, countryCode, lang, units }: PushSubscriptionRow): Promise<LocationAlerts> {
  const city = await nearestNamedPlace(lat, lon).catch(() => null);
  const country = (countryCode || city?.countryCode || "").toUpperCase();
  const admin1 = city?.countryCode === country && city.region
    ? await regionDisplayName(country, city.region).catch(() => null) ?? "" : "";
  const [official, model] = await Promise.all([
    resolveWarningsResult({ lat, lon, name, country, admin1, signal: AbortSignal.timeout(10_000) }, false),
    modelAlert(lat, lon, lang, units === "imperial" ? "imperial" : "metric"),
  ]);
  const warning = official.warnings.find((item) => !item.derived && PUSHABLE.has(item.severity));
  if (warning) {
    return { alert: { ...warning, ...localizeWarning(warning, lang) }, official: true, clear: false, country, admin1 };
  }
  const clear = model.complete && (official.status === "ok" || official.status === "unsupported");
  return { alert: model.alert, official: false, clear, country, admin1 };
}

async function handle(req: Request): Promise<Response> {
  if (!SEND_TOKEN) return Response.json({ ok: false, error: "send_disabled" }, { status: 503 });
  // Constant-time compare — a plain `!==` short-circuits at the first differing byte and leaks the
  // token via response timing. Matches the stats/SEO gates.
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${SEND_TOKEN}`)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!ensureVapid()) return Response.json({ ok: false, error: "vapid_unconfigured" }, { status: 503 });

  const subscriptions = await allPushSubscriptions();
  if (!Array.isArray(subscriptions)) {
    return Response.json({ ok: false, error: "subscriptions_unavailable" }, { status: 503 });
  }
  const subs: PushSubscriptionRow[] = subscriptions;
  let checked = 0;
  let sent = 0;
  let pruned = 0;
  let failed = 0;
  let storeFailures = 0;

  function recordStoreFailure() {
    failed++;
    storeFailures++;
  }

  // Share one upstream forecast fetch across all subscribers at the same rounded
  // place + language + units (keeps Open-Meteo load proportional to PLACES, not users).
  const cache = new Map<string, Promise<LocationAlerts>>();
  let next = 0;

  async function sendOne(s: PushSubscriptionRow): Promise<void> {
    // Promise values deduplicate provider calls even when the same place is picked
    // up by different workers at the same time.
    const key = JSON.stringify([s.lat, s.lon, s.name, s.countryCode, s.lang, s.units]);
    let resultPromise = cache.get(key);
    if (!resultPromise) {
      resultPromise = locationAlerts(s);
      cache.set(key, resultPromise);
    }
    const result = await resultPromise;
    const top = result.alert;
    if (!top) {
      if (result.clear && s.lastAlert && !(await clearPushAlert(s.endpoint, s.lastAlert))) recordStoreFailure();
      return;
    }
    const kind = result.official ? "official" : "model";
    const alertId = createHash("sha256").update(JSON.stringify([s.lat, s.lon, kind, top.source, top.id, top.severity])).digest("hex");
    if (alertId === s.lastAlert || (!result.official && top.id === s.lastAlert)) return;

    const source = result.official && top.source ? `${pushCopy(s.lang).official} · ${top.source}` : pushCopy(s.lang)[kind];
    const content = Array.from([top.title, s.name, top.detail].filter(Boolean).join(" — ").replace(/\s+/gu, " ")).slice(0, 320).join("");
    const payload = JSON.stringify({
      title: `${top.icon} ${source}`,
      body: content,
      severity: top.severity,
      tag: `wx-${s.endpoint.slice(-16)}`,
      url: warningLocationHref({ ...s, countryCode: result.country }, s.lang, result.admin1),
      renotify: true,
    });

    const subscription: WebPushSubscription = {
      endpoint: s.endpoint,
      keys: { p256dh: s.p256dh, auth: s.auth },
    };

    try {
      await sendNotification(subscription, payload, { timeout: SEND_TIMEOUT_MS });
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      // 404/410 → the browser dropped this subscription; stop tracking it.
      if (code === 404 || code === 410) {
        if (await deletePushSubscription({ endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth })) pruned++;
        else recordStoreFailure();
      } else {
        failed++;
      }
      return;
    }
    sent++;
    // Retry just the idempotent store write. Sending again here could duplicate a delivered alert.
    if (!(await markPushSent(s.endpoint, alertId)) && !(await markPushSent(s.endpoint, alertId))) recordStoreFailure();
  }

  async function worker(): Promise<void> {
    for (;;) {
      const index = next++;
      if (index >= subs.length) return;
      checked++;
      try {
        await sendOne(subs[index]);
      } catch {
        // A broken place lookup or store operation must not stop other subscribers.
        failed++;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(SEND_CONCURRENCY, subs.length) }, () => worker()));

  return Response.json(
    { ok: failed === 0, checked, sent, pruned, failed, ...(storeFailures > 0 ? { storeFailures } : {}) },
    { status: failed === 0 ? 200 : 503 },
  );
}

const __POST = handle;
const __GET = handle; // allow simple GET cron pingers that send the bearer header

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("push/send", "GET", __GET);
export const POST = withApiCounter("push/send", "POST", __POST);
