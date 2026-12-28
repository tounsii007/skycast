/** Distinguish an unavailable upstream from a successful but empty response.
 * Indexability still requires useful content. Stale valid data belongs in the
 * loader cache, before its normal quality predicate is evaluated. */
export interface DataProbe<T> {
  data: T | null;
  upstreamOk: boolean;
}

export async function probeUpstream<T>(fetchIt: () => Promise<T | null>): Promise<DataProbe<T>> {
  try {
    return { data: await fetchIt(), upstreamOk: true };
  } catch {
    return { data: null, upstreamOk: false };
  }
}

/** A verified substantive fallback may survive a failed probe. Empty error
 * placeholders do not become indexable simply because a fetch failed. */
export function gateHasData(has: boolean, probe: { upstreamOk: boolean }, hasSubstantiveFallback = false): boolean {
  return has || (!probe.upstreamOk && hasSubstantiveFallback);
}
