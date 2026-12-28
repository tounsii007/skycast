// Browser-side Web-Push plumbing for severe-weather alerts. Talks to the service
// worker's PushManager and the /api/push/* routes. All functions are no-ops on
// unsupported browsers (iOS < 16.4, no-SW contexts) so callers never need to guard.

/** The VAPID public key (base64url). Empty until the deployment provisions a keypair. */
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** True when this browser can do Web-Push AND the deployment configured a VAPID key. */
export function pushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window &&
    VAPID_PUBLIC_KEY.length > 0
  );
}

/** Current OS-level permission ("default" | "granted" | "denied"), or "unsupported". */
export function notificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

// Returns a Uint8Array explicitly backed by an ArrayBuffer (not ArrayBufferLike) so it
// satisfies PushSubscriptionOptionsInit.applicationServerKey under TS 5.7+'s generic typing.
// Exported for unit testing (the base64url → bytes decode is the classic Web-Push bug spot).
export function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export interface PushLocation {
  lat: number;
  lon: number;
  lang?: string;
  units?: string;
  name?: string;
  countryCode?: string;
}

export type SubscribedLocation = Pick<PushLocation, "lat" | "lon"> & { name: string; countryCode: string };
export type SubscribeResult = { status: "subscribed"; location: SubscribedLocation } | { status: "denied" | "unsupported" | "error" };

async function activeRegistration(): Promise<ServiceWorkerRegistration> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const unavailable = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => reject(new Error("Service worker is unavailable")), 8000);
  });
  try {
    return await Promise.race([navigator.serviceWorker.ready, unavailable]);
  } finally {
    clearTimeout(timeout);
  }
}

/** The browser permission and the server-side subscription are separate states. */
export async function readPushLocation(): Promise<SubscribedLocation | null> {
  if (!pushSupported() || Notification.permission !== "granted") return null;
  const registration = await activeRegistration();
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return null;
  const response = await fetch("/api/push/subscribe", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON() }),
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("Push subscription status is unavailable");
  return ((await response.json()) as { location?: SubscribedLocation | null }).location ?? null;
}

/** Request permission (if needed), subscribe via PushManager, persist server-side. */
export async function subscribeToPush(loc: PushLocation): Promise<SubscribeResult> {
  if (!pushSupported()) return { status: "unsupported" };
  try {
    const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (permission !== "granted") return { status: permission === "denied" ? "denied" : "error" };

    const reg = await activeRegistration();
    const existing = await reg.pushManager.getSubscription();
    const sub =
      existing ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      }));

    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), ...loc }),
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return { status: "error" };
    const { location } = await res.json() as { location?: SubscribedLocation };
    return location ? { status: "subscribed", location } : { status: "error" };
  } catch {
    return { status: "error" };
  }
}

/** Remove the server row before giving up the browser credentials needed to retry. */
export async function unsubscribeFromPush(): Promise<boolean> {
  if (!pushSupported()) return false;
  try {
    const reg = await activeRegistration();
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return true;
    const response = await fetch("/api/push/unsubscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON() }),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return false;
    await sub.unsubscribe().catch(() => false);
    return true;
  } catch {
    return false;
  }
}
