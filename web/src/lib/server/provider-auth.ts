// Configuration failures cannot recover by retrying the same key. Keep a short,
// bounded cooldown per provider family; never retain a key, URL or error body.
const failures = new Map<string, { until: number; status: number }>();
const COOLDOWN_MS = 300_000;
const ERROR_PREFIX_TIMEOUT_MS = 250;

export function providerFamily(url: string): string | null {
  try {
    const parsed = new URL(url);
    const backend = parsed.pathname.match(/^\/api\/v1\/om\/([a-z-]+)$/);
    if (backend) return backend[1];
    if (parsed.hostname === "api.open-meteo.com" || parsed.hostname === "customer-api.open-meteo.com") return "forecast";
    return parsed.hostname.match(/^(?:customer-)?([a-z-]+)-api\.open-meteo\.com$/)?.[1] ?? null;
  } catch { return null; }
}

/** Inspect only a bounded error prefix, never retain or forward provider messages. */
export async function captureProviderAuth(response: Response, family: string): Promise<Response | null> {
  if (![400, 401, 403, 503].includes(response.status)) return null;
  const classified = response.headers.get("x-upstream-failure") === "configuration";
  let prefix = "";
  if (!classified && response.status === 400 && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    let timer: ReturnType<typeof setTimeout>;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("provider_error_prefix_timeout")), ERROR_PREFIX_TIMEOUT_MS);
    });
    try {
      while (bytes < 4096) {
        const chunk = await Promise.race([reader.read(), deadline]);
        if (chunk.done) break;
        const part = chunk.value.subarray(0, 4096 - bytes);
        prefix += decoder.decode(part, { stream: true });
        bytes += part.byteLength;
      }
    } catch { /* no classification without a matching error prefix */ }
    finally { clearTimeout(timer!); void reader.cancel().catch(() => {}); }
  }
  if (!classified && !providerAuthFailure(response.status, prefix)) return null;
  if (classified || response.status !== 400) void response.body?.cancel().catch(() => {});
  const status = classified ? Number(response.headers.get("x-upstream-status")) || 401 : response.status;
  const retryAfter = classified ? Number(response.headers.get("retry-after")) : 0;
  const cooldown = Number.isFinite(retryAfter) && retryAfter > 0
    ? Math.min(retryAfter * 1000, COOLDOWN_MS)
    : COOLDOWN_MS;
  noteProviderAuthFailure(family, status, cooldown);
  return providerAuthResponse(family);
}

export function providerAuthFailure(status: number, body: string): boolean {
  return status === 401 || status === 403 || (status === 400 &&
    /(?:api[ _-]?key.{0,60}(?:invalid|missing|expired)|(?:invalid|missing|expired).{0,60}api[ _-]?key)/i.test(body));
}

export function noteProviderAuthFailure(family: string, status: number, cooldownMs = COOLDOWN_MS): void {
  if (failures.size >= 16 && !failures.has(family)) failures.delete(failures.keys().next().value!);
  failures.set(family, { until: Date.now() + cooldownMs, status });
}

export function providerAuthResponse(family: string): Response | null {
  const failure = failures.get(family);
  if (!failure) return null;
  const remaining = failure.until - Date.now();
  if (remaining <= 0) { failures.delete(family); return null; }
  return Response.json({ error: "upstream_configuration" }, {
    status: 503,
    headers: {
      "cache-control": "no-store",
      "retry-after": String(Math.ceil(remaining / 1000)),
      "x-upstream-status": String(failure.status),
      "x-upstream-failure": "configuration",
      "x-circuit-open": String(Math.ceil(remaining / 1000)),
    },
  });
}
