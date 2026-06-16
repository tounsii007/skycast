// Shared helpers for the same-origin DATA proxy routes (/api/forecast, /api/air,
// /api/geocode, /api/brief, /api/marine, /api/grid, /api/revgeo, /api/radar,
// /api/atlas). Every external data origin the browser used to hit directly is
// now reached SERVER-SIDE through these routes, so the page CSP collapses to
// 'self'. Each route validates/clamps its inputs, forwards an upstream timeout,
// passes the client's AbortSignal, and maps upstream failure to a clean status.

// Upstream Open-Meteo + reverse-geocode origins. These appear ONLY here and in
// the other server-side route files — never in client code.
export const OM = {
  forecast: "https://api.open-meteo.com/v1/forecast",
  geocode: "https://geocoding-api.open-meteo.com/v1/search",
  air: "https://air-quality-api.open-meteo.com/v1/air-quality",
  marine: "https://marine-api.open-meteo.com/v1/marine",
} as const;

export const REVGEO = "https://api.bigdatacloud.net/data/reverse-geocode-client";
export const RADAR = "https://api.rainviewer.com/public/weather-maps.json";
export const ATLAS = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/** Wall-clock budget for a single upstream call before we give up with a 504. */
export const UPSTREAM_TIMEOUT_MS = 12_000;

/** Finite-number guard: returns the parsed number or null (so callers can 400). */
export function finiteNum(raw: string | null): number | null {
  if (raw == null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** Latitude clamped to [-90, 90], or null if not a finite number. */
export function clampLat(raw: string | null): number | null {
  const n = finiteNum(raw);
  return n == null ? null : Math.max(-90, Math.min(90, n));
}

/** Longitude clamped to [-180, 180], or null if not a finite number. */
export function clampLon(raw: string | null): number | null {
  const n = finiteNum(raw);
  return n == null ? null : Math.max(-180, Math.min(180, n));
}

/** Validates a client language code (ISO-639 + optional region). Falls back to
 *  "en" so arbitrary text can never reach an upstream query param. */
export function safeLang(raw: string | null): string {
  const v = (raw ?? "").trim();
  return /^[a-z]{2}(-[a-zA-Z]{2})?$/.test(v) ? v : "en";
}

const errBody = (msg: string) => JSON.stringify({ error: msg });

/** Clean JSON error with a no-store cache header. */
export function jsonError(msg: string, status: number): Response {
  return new Response(errBody(msg), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

/**
 * Fetch `url` upstream and return its JSON to the caller VERBATIM (so the
 * existing client mappers keep working unchanged). Adds a sensible Cache-Control
 * on success and maps failure to a clean status:
 *   - upstream 429            → 429 (passthrough; the client's getJSON backs off)
 *   - upstream timeout/abort  → 504
 *   - other non-ok / network  → 502
 * The caller's AbortSignal aborts the upstream request too.
 */
export async function proxyJson(
  url: string,
  cacheControl: string,
  signal?: AbortSignal,
): Promise<Response> {
  // Compose the caller's abort with our own upstream timeout.
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const composed = signal ? anySignal([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(url, { signal: composed, headers: { accept: "application/json" } });
  } catch (e) {
    // The timeout fires a TimeoutError; a real client abort surfaces as AbortError.
    const name = (e as { name?: string })?.name;
    if (name === "TimeoutError") return jsonError("upstream_timeout", 504);
    if (name === "AbortError") return jsonError("aborted", 504);
    return jsonError("upstream_unreachable", 502);
  }

  if (res.status === 429) {
    // Surface the throttle (and any Retry-After) so the client's existing
    // backoff-retry treats it exactly as it did the direct call.
    const ra = res.headers.get("retry-after");
    return new Response(errBody("rate_limited"), {
      status: 429,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
        ...(ra ? { "retry-after": ra } : {}),
      },
    });
  }
  if (!res.ok) return jsonError("upstream_error", 502);

  // Stream the body straight through, preserving the upstream content-type but
  // applying OUR cache policy (the browser only ever caches the same-origin route).
  const body = await res.text();
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
      "cache-control": cacheControl,
    },
  });
}

/** Combine multiple AbortSignals into one that aborts when any of them do.
 *  (AbortSignal.any exists in modern runtimes; this is a tiny safe fallback so
 *  the route never depends on its availability.) */
export function anySignal(signals: AbortSignal[]): AbortSignal {
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === "function") return anyFn(signals);
  const ctrl = new AbortController();
  const onAbort = (s: AbortSignal) => {
    if (!ctrl.signal.aborted) ctrl.abort(s.reason);
  };
  for (const s of signals) {
    if (s.aborted) {
      onAbort(s);
      break;
    }
    s.addEventListener("abort", () => onAbort(s), { once: true });
  }
  return ctrl.signal;
}
