// Durable store for Web-Push subscriptions (severe-weather alerts). SERVER-ONLY.
//
// One row per browser push endpoint, tagged with the location + language the user
// subscribed for, so the sender (/api/push/send) can fetch that place's forecast,
// derive alerts in the right language, and push only when something is actually wrong.
// `last_alert` + `last_sent_at` dedupe so a standing warning isn't re-pushed hourly.
//
// Every call fails SOFT: if Postgres is unavailable the functions log once and
// return a neutral value (false / []), so a missing DB degrades push to "off"
// instead of 500-ing the subscribe endpoint or crashing the sender.
import { query } from "./pool";
import { appstateApiConfigured, savePushApi, deletePushApi, allPushApi, markPushSentApi } from "@/lib/api/appstate";

export interface PushSubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
  lat: number;
  lon: number;
  lang: string;
  units: string;
  name: string;
  countryCode: string;
  lastAlert: string | null;
  lastSentAt: string | null;
}

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
  lat: number;
  lon: number;
  lang?: string;
  units?: string;
  name?: string;
  countryCode?: string;
}

let _ensured: Promise<boolean> | null = null;

/** Create the table on first use (idempotent). Memoised per process. */
export function ensurePushTable(): Promise<boolean> {
  if (!_ensured) {
    _ensured = query(`
      CREATE TABLE IF NOT EXISTS push_subscriptions (
        endpoint      TEXT PRIMARY KEY,
        p256dh        TEXT NOT NULL,
        auth          TEXT NOT NULL,
        lat           DOUBLE PRECISION NOT NULL,
        lon           DOUBLE PRECISION NOT NULL,
        lang          TEXT NOT NULL DEFAULT 'en',
        units         TEXT NOT NULL DEFAULT 'metric',
        name          TEXT NOT NULL DEFAULT '',
        country_code  TEXT NOT NULL DEFAULT '',
        last_alert    TEXT,
        last_sent_at  TIMESTAMPTZ,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)
      .then(() => true)
      .catch((e: unknown) => {
        console.error("[push] ensure table failed:", (e as Error).message);
        _ensured = null; // allow a later retry
        return false;
      });
  }
  return _ensured;
}

/** Upsert a subscription (re-subscribing the same endpoint updates its place/lang). */
export async function savePushSubscription(s: PushSubscriptionInput): Promise<boolean> {
  if (appstateApiConfigured() && (await savePushApi(s))) return true; // PRIMARY: Java
  if (!(await ensurePushTable())) return false;
  try {
    await query(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, lat, lon, lang, units, name, country_code)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (endpoint) DO UPDATE SET
         p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth, lat=EXCLUDED.lat, lon=EXCLUDED.lon,
         lang=EXCLUDED.lang, units=EXCLUDED.units, name=EXCLUDED.name, country_code=EXCLUDED.country_code`,
      [s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.lang ?? "en", s.units ?? "metric", s.name ?? "", s.countryCode ?? ""],
    );
    return true;
  } catch (e) {
    console.error("[push] save failed:", (e as Error).message);
    return false;
  }
}

/** Remove a subscription (user opted out, or its endpoint went 404/410 at send time). */
export async function deletePushSubscription(endpoint: string): Promise<boolean> {
  if (appstateApiConfigured() && (await deletePushApi(endpoint))) return true; // PRIMARY: Java
  if (!(await ensurePushTable())) return false;
  try {
    await query(`DELETE FROM push_subscriptions WHERE endpoint=$1`, [endpoint]);
    return true;
  } catch (e) {
    console.error("[push] delete failed:", (e as Error).message);
    return false;
  }
}

/** All subscriptions (sender iterates these). Empty array when the DB is unavailable. */
export async function allPushSubscriptions(): Promise<PushSubscriptionRow[]> {
  if (appstateApiConfigured()) {
    const j = await allPushApi();
    if (j) return j; // PRIMARY: Java (PushSubJson ⊇ PushSubscriptionRow)
  }
  if (!(await ensurePushTable())) return [];
  try {
    const rows = await query<{
      endpoint: string; p256dh: string; auth: string; lat: number; lon: number;
      lang: string; units: string; name: string; country_code: string;
      last_alert: string | null; last_sent_at: string | null;
    }>(`SELECT endpoint, p256dh, auth, lat, lon, lang, units, name, country_code, last_alert, last_sent_at
        FROM push_subscriptions`);
    return rows.map((r) => ({
      endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth, lat: r.lat, lon: r.lon,
      lang: r.lang, units: r.units, name: r.name, countryCode: r.country_code,
      lastAlert: r.last_alert, lastSentAt: r.last_sent_at,
    }));
  } catch (e) {
    console.error("[push] list failed:", (e as Error).message);
    return [];
  }
}

/** Record the alert we just pushed, so a standing warning isn't re-sent every run. */
export async function markPushSent(endpoint: string, alertId: string): Promise<void> {
  if (appstateApiConfigured() && (await markPushSentApi(endpoint, alertId))) return; // PRIMARY: Java
  try {
    await query(`UPDATE push_subscriptions SET last_alert=$2, last_sent_at=now() WHERE endpoint=$1`, [endpoint, alertId]);
  } catch (e) {
    console.error("[push] mark-sent failed:", (e as Error).message);
  }
}
