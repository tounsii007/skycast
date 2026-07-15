import "server-only";
// SERVER-ONLY client for the Java backend's app-state tier (/api/v1/{vitals,feedback,push}).
// PRIMARY for CWV RUM, per-place feedback and Web-Push subscriptions; the Next.js routes/db
// modules call these and fall back to node-postgres only when the backend is unset/unreachable
// (a boolean-false / null return signals "fall back"). Server-side origin only — never public.
const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const V1 = BASE ? `${BASE}/api/v1` : "";
const TIMEOUT_MS = 4000;

/** True when the Java app-state tier is configured. */
export function appstateApiConfigured(): boolean {
  return V1.length > 0;
}

async function post(path: string, body: unknown): Promise<boolean> {
  if (!V1) return false;
  try {
    const res = await fetch(`${V1}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function del(path: string): Promise<boolean> {
  if (!V1) return false;
  try {
    const res = await fetch(`${V1}${path}`, { method: "DELETE", signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok;
  } catch {
    return false;
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  if (!V1) return null;
  try {
    const res = await fetch(`${V1}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ── Core Web Vitals ────────────────────────────────────────────────────────────
export function recordVital(name: string, rating: string, value: number): Promise<boolean> {
  return post("/vitals", { name, rating, value });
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
export function savePushApi(sub: {
  endpoint: string; p256dh: string; auth: string; lat: number; lon: number;
  lang?: string; units?: string; name?: string; countryCode?: string;
}): Promise<boolean> {
  return post("/push/subscribe", sub);
}
export function deletePushApi(endpoint: string): Promise<boolean> {
  return del(`/push/subscribe?endpoint=${encodeURIComponent(endpoint)}`);
}
export function allPushApi(): Promise<PushSubJson[] | null> {
  return getJson("/push/subscriptions");
}
export function markPushSentApi(endpoint: string, alertId: string): Promise<boolean> {
  return post(`/push/mark-sent?endpoint=${encodeURIComponent(endpoint)}&alertId=${encodeURIComponent(alertId)}`, {});
}
