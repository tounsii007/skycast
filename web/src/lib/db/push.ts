// Durable store for Web-Push subscriptions (severe-weather alerts). SERVER-ONLY.
//
// One row per browser push endpoint, tagged with the location + language the user
// subscribed for, so the sender (/api/push/send) can fetch that place's forecast,
// derive alerts in the right language, and push only when something is actually wrong.
// `last_alert` + `last_sent_at` dedupe so a standing warning isn't re-pushed hourly.
//
// JAVA-ONLY: persistence goes exclusively through the Java app-state tier
// (/api/v1/push/*); the Next.js process holds no Postgres connection. Preserve store
// failures so callers can distinguish an unavailable store from an empty list.
import { savePushApi, deletePushApi, allPushApi, markPushSentApi, clearPushAlertApi, type PushCredentials } from "@/lib/api/appstate";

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

/** Upsert a subscription (re-subscribing the same endpoint updates its place/lang). */
export function savePushSubscription(s: PushSubscriptionInput) {
  return savePushApi(s);
}

/** Remove a subscription (user opted out, or its endpoint went 404/410 at send time). */
export function deletePushSubscription(credentials: PushCredentials): Promise<boolean> {
  return deletePushApi(credentials);
}

/** All subscriptions, or null when the store is unavailable. */
export function allPushSubscriptions(): Promise<PushSubscriptionRow[] | null> {
  return allPushApi();
}

/** Record the alert we just pushed, so a standing warning isn't re-sent every run. */
export function markPushSent(endpoint: string, alertId: string): Promise<boolean> {
  return markPushSentApi(endpoint, alertId);
}

export function clearPushAlert(endpoint: string, previousAlert: string): Promise<boolean> {
  return clearPushAlertApi(endpoint, previousAlert);
}
