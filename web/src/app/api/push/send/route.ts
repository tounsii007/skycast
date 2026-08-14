// Severe-weather push SENDER. Iterates every stored subscription, checks that
// location's live forecast for an active warning/watch, and pushes a localized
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
import webpush, { type PushSubscription as WebPushSubscription } from "web-push";
import { allPushSubscriptions, deletePushSubscription, markPushSent } from "@/lib/db/push";
import { getForecastDirect, getAirQualityDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { deriveAlerts, type Severity, type WeatherAlert } from "@/lib/alerts";
import { tstr } from "@/lib/i18n-server";
import type { UnitSystem } from "@/lib/types";

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY ?? "";
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@weathervio.com";
const SEND_TOKEN = process.env.PUSH_SEND_TOKEN ?? "";

// Only push real hazards — advisories (UV etc.) are too noisy for an interruption.
const PUSHABLE: ReadonlySet<Severity> = new Set<Severity>(["warning", "watch"]);

let _vapidReady = false;
function ensureVapid(): boolean {
  if (_vapidReady) return true;
  if (!VAPID_PUBLIC || !VAPID_PRIVATE) return false;
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);
  _vapidReady = true;
  return true;
}

/** Highest-severity pushable alert for a location, or null (no hazard / fetch failed). */
async function topAlert(lat: number, lon: number, lang: string, units: UnitSystem): Promise<WeatherAlert | null> {
  try {
    const [f, air] = await Promise.all([
      getForecastDirect(lat, lon, 1800, await timezoneForCoords(lat, lon)),
      getAirQualityDirect(lat, lon).catch(() => null),
    ]);
    return deriveAlerts(f, air, (k) => tstr(lang, k), units).find((a) => PUSHABLE.has(a.severity)) ?? null;
  } catch {
    return null;
  }
}

async function handle(req: Request): Promise<Response> {
  if (!SEND_TOKEN) return Response.json({ ok: false, error: "send_disabled" }, { status: 503 });
  // Constant-time compare — a plain `!==` short-circuits at the first differing byte and leaks the
  // token via response timing. Matches the stats/SEO gates.
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${SEND_TOKEN}`)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!ensureVapid()) return Response.json({ ok: false, error: "vapid_unconfigured" }, { status: 503 });

  const subs = await allPushSubscriptions();
  let checked = 0;
  let sent = 0;
  let pruned = 0;

  // Share one upstream forecast fetch across all subscribers at the same rounded
  // place + language + units (keeps Open-Meteo load proportional to PLACES, not users).
  const cache = new Map<string, WeatherAlert | null>();

  for (const s of subs) {
    checked++;
    const key = `${s.lat.toFixed(2)},${s.lon.toFixed(2)}:${s.lang}:${s.units}`;
    let top = cache.get(key);
    if (top === undefined) {
      top = await topAlert(s.lat, s.lon, s.lang, (s.units as UnitSystem) || "metric");
      cache.set(key, top);
    }
    if (!top) continue;
    if (top.id === s.lastAlert) continue; // same hazard already pushed — don't nag

    const payload = JSON.stringify({
      title: `${top.icon} ${top.title}`,
      body: s.name ? `${s.name} — ${top.detail}` : top.detail,
      severity: top.severity,
      tag: `wx-${s.endpoint.slice(-16)}`,
      url: "/",
      renotify: true,
    });

    const subscription: WebPushSubscription = {
      endpoint: s.endpoint,
      keys: { p256dh: s.p256dh, auth: s.auth },
    };

    try {
      await webpush.sendNotification(subscription, payload);
      await markPushSent(s.endpoint, top.id);
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      // 404/410 → the browser dropped this subscription; stop tracking it.
      if (code === 404 || code === 410) {
        await deletePushSubscription(s.endpoint);
        pruned++;
      }
    }
  }

  return Response.json({ ok: true, checked, sent, pruned });
}

const __POST = handle;
const __GET = handle; // allow simple GET cron pingers that send the bearer header

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("push/send", "GET", __GET);
export const POST = withApiCounter("push/send", "POST", __POST);
