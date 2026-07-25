import "server-only";
// Server loader for the /climate-risk view. Pulls two downscaled-CMIP6 windows from the
// Open-Meteo climate API — a 1991–2020 baseline and a 2021–2049 projection for the SAME
// regional model — and reduces them to a city risk profile (buildRiskProfile).
//
// The projection is IMMUTABLE model output: neither window changes between calls, so this is
// cached hard. Two layers stack exactly like climate-server: an in-process L1 Map (fast, per
// replica) and a shared Redis L2 (survives restarts, shared across replicas), plus Next ISR
// `revalidate` on the underlying fetch. One coordinate ⇒ two upstream calls, then never again
// until the cache expires — which keeps this well clear of the climate API's daily quota.
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import {
  buildEnsembleProfile,
  BASELINE_START,
  BASELINE_END,
  FUTURE_START,
  FUTURE_END,
  ENSEMBLE_MODELS,
  CLIMATE_RISK_DAILY,
  type ClimateApiResponse,
  type ClimateRiskProfile,
} from "@/lib/climate-projection";

export interface ClimateRiskBrief extends ClimateRiskProfile {
  /** ISO timestamp of when THIS cached brief was actually computed. */
  computedAt: string;
}

type Entry = { brief: ClimateRiskBrief; expires: number };
const cache = new Map<string, Entry>();
const MAX_ENTRIES = 500;
/** Immutable projection → 30-day L1 window (re-pull only to pick up an API/model refresh). */
const TTL_MS = 30 * 24 * 60 * 60_000;
/** Shared Redis L2 keeps it 30 days too — the whole point is to spare the daily-capped API. */
const REDIS_TTL_S = 30 * 24 * 60 * 60;
/** ISR window on the raw upstream fetch (a week is plenty for a fixed projection). */
const REVALIDATE_S = 7 * 24 * 60 * 60;

/** One multi-model window request. Requesting every ensemble model in a SINGLE call keeps this
 *  at two upstream requests per city total (baseline + future) — rate-limit-neutral versus the
 *  single-model version, just a larger body — and Open-Meteo suffixes each variable per model. */
function climateApiUrl(lat: number, lon: number, start: string, end: string): string {
  const daily = CLIMATE_RISK_DAILY.join(",");
  const models = ENSEMBLE_MODELS.join(",");
  return applyOpenMeteoKey(
    `${OM.climate}?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}` +
      `&models=${models}&daily=${daily}`,
  );
}

async function fetchWindow(lat: number, lon: number, start: string, end: string, signal?: AbortSignal): Promise<ClimateApiResponse> {
  const res = await ssrFetch(climateApiUrl(lat, lon, start, end), {
    revalidate: REVALIDATE_S,
    signal,
    timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS,
  });
  if (!res.ok) throw new Error(`climate-api ${res.status}`);
  return (await res.json()) as ClimateApiResponse;
}

/**
 * Return the multi-model climate-risk profile for a coordinate, computing it server-side and
 * caching the result across L1 (in-process) + L2 (Redis). Returns null on any upstream failure so
 * the page renders its useful fallback instead of a 404 (a transient climate-API blip must never 404).
 */
export async function getClimateRiskBrief(lat: number, lon: number, signal?: AbortSignal): Promise<ClimateRiskBrief | null> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},ens${ENSEMBLE_MODELS.length}`;
  const now = Date.now();

  const hit = cache.get(key); // L1
  if (hit && hit.expires > now) return hit.brief;

  const shared = await cacheGet<ClimateRiskBrief>(`crisk:${key}`); // L2 (best-effort)
  if (shared) {
    cache.set(key, { brief: shared, expires: now + TTL_MS });
    return shared;
  }

  let brief: ClimateRiskBrief;
  try {
    const [baseline, future] = await Promise.all([
      fetchWindow(lat, lon, `${BASELINE_START}-01-01`, `${BASELINE_END}-12-31`, signal),
      fetchWindow(lat, lon, `${FUTURE_START}-01-01`, `${FUTURE_END}-12-31`, signal),
    ]);
    const profile = buildEnsembleProfile(baseline, future, ENSEMBLE_MODELS);
    if (!profile) {
      // A structurally-valid response that carries no usable series → serve stale if we have it.
      return hit?.brief ?? null;
    }
    brief = { ...profile, computedAt: new Date().toISOString() };
  } catch {
    return hit?.brief ?? null; // stale-but-useful beats an empty page
  }

  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { brief, expires: now + TTL_MS });
  await cacheSet(`crisk:${key}`, brief, REDIS_TTL_S); // L2 (best-effort)
  return brief;
}

/** react.cache-free per-request memo isn't needed here (metadata + render share one lookup via
 *  the module cache above), but expose a clear seam for tests. */
export function __clearClimateRiskCache(): void {
  cache.clear();
}
