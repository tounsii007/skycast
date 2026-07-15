// Durable store for Web-Push subscriptions (severe-weather alerts). SERVER-ONLY.
//
// One row per browser push endpoint, tagged with the location + language the user
// subscribed for, so the sender (/api/push/send) can fetch that place's forecast,
// derive alerts in the right language, and push only when something is actually wrong.
// `last_alert` + `last_sent_at` dedupe so a standing warning isn't re-pushed hourly.
//
// JAVA-ONLY: persistence goes exclusively through the Java app-state tier
// (/api/v1/push/*); the Next.js process holds no Postgres connection. Every call fails
// SOFT: if the backend is unavailable the functions return a neutral value (false / []),
// so a missing backend degrades push to "off" instead of 500-ing subscribe or crashing
// the sender.
import { savePushApi, deletePushApi, allPushApi, markPushSentApi } from "@/lib/api/appstate";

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
export function savePushSubscription(s: PushSubscriptionInput): Promise<boolean> {
  return savePushApi(s);
}

/** Remove a subscription (user opted out, or its endpoint went 404/410 at send time). */
export function deletePushSubscription(endpoint: string): Promise<boolean> {
  return deletePushApi(endpoint);
}

/** All subscriptions (sender iterates these). Empty array when the backend is unavailable. */
export async function allPushSubscriptions(): Promise<PushSubscriptionRow[]> {
  return (await allPushApi()) ?? [];
}

/** Record the alert we just pushed, so a standing warning isn't re-sent every run. */
export async function markPushSent(endpoint: string, alertId: string): Promise<void> {
  await markPushSentApi(endpoint, alertId);
}
