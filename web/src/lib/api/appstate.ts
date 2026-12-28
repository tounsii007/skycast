import "server-only";
import {
  INTERNAL_ACCEPT_HEADERS,
  INTERNAL_API_CONFIGURED,
  INTERNAL_AUTH_HEADERS,
  INTERNAL_JSON_HEADERS,
} from "./internal-auth";
// SERVER-ONLY client for the Java backend's app-state tier (/api/v1/{vitals,feedback,push}).
// The SOLE path for CWV RUM, per-place feedback and Web-Push subscriptions; the Next.js routes/db
// modules call these and nothing else — no node-postgres fallback. A boolean-false / null return
// signals a backend hiccup and the callers fail soft (drop the write / return empty). Server-side
// origin only — never public.
const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const V1 = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1` : "";
const TIMEOUT_MS = 4000;

async function postStatus(path: string, body: unknown): Promise<number> {
  if (!V1) return 503;
  try {
    const res = await fetch(`${V1}${path}`, {
      method: "POST",
      headers: INTERNAL_JSON_HEADERS,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.status;
  } catch {
    return 503;
  }
}

async function post(path: string, body: unknown): Promise<boolean> {
  const status = await postStatus(path, body);
  return status >= 200 && status < 300;
}

async function del(path: string): Promise<boolean> {
  if (!V1) return false;
  try {
    const res = await fetch(`${V1}${path}`, {
      method: "DELETE",
      headers: INTERNAL_AUTH_HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  if (!V1) return null;
  try {
    const res = await fetch(`${V1}${path}`, {
      headers: INTERNAL_ACCEPT_HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ── Core Web Vitals ────────────────────────────────────────────────────────────
export function recordVital(name: string, rating: string, value: number, routeFamily = "other", deviceClass = "unknown"): Promise<boolean> {
  return post("/vitals", { name, rating, value, routeFamily, deviceClass });
}

// ── Per-place feedback ─────────────────────────────────────────────────────────
export function recordFeedbackApi(slug: string, countryCode: string, verdict: string): Promise<boolean> {
  return post("/feedback", { slug, countryCode, verdict });
}
export function getFeedbackApi(slug: string, cc: string): Promise<{ accurate: number; off: number } | null> {
  return getJson(`/feedback?slug=${encodeURIComponent(slug)}&country=${encodeURIComponent(cc)}`);
}

// ── Web-Push subscriptions ───────────────────────────────────────────────────────
export interface PushSubJson {
  endpoint: string; p256dh: string; auth: string; lat: number; lon: number;
  lang: string; units: string; name: string; countryCode: string;
  lastAlert: string | null; lastSentAt: string | null;
}
export type PushCredentials = Pick<PushSubJson, "endpoint" | "p256dh" | "auth">;

export async function savePushApi(sub: PushCredentials & {
  lat: number; lon: number;
  lang?: string; units?: string; name?: string; countryCode?: string;
}): Promise<"saved" | "conflict" | "unavailable"> {
  const status = await postStatus("/push/subscribe", sub);
  if (status >= 200 && status < 300) return "saved";
  return status === 409 ? "conflict" : "unavailable";
}
export function deletePushApi({ endpoint, p256dh, auth }: PushCredentials): Promise<boolean> {
  return post("/push/unsubscribe", { endpoint, p256dh, auth });
}
export function allPushApi(): Promise<PushSubJson[] | null> {
  return getJson("/push/subscriptions");
}
export function markPushSentApi(endpoint: string, alertId: string): Promise<boolean> {
  return post(`/push/mark-sent?endpoint=${encodeURIComponent(endpoint)}&alertId=${encodeURIComponent(alertId)}`, {});
}
export function clearPushAlertApi(endpoint: string, previousAlert: string): Promise<boolean> {
  const params = new URLSearchParams({ endpoint, previousAlert });
  return del(`/push/mark-sent?${params}`);
}

export async function readPushLocationApi(credentials: PushCredentials) {
  if (!V1) return null;
  try {
    const res = await fetch(`${V1}/push/status`, {
      method: "POST",
      headers: INTERNAL_JSON_HEADERS,
      body: JSON.stringify(credentials),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return await res.json() as { location: { lat: number; lon: number; name: string; countryCode: string } | null };
  } catch {
    return null;
  }
}
