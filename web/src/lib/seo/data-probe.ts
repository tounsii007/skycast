/**
 * ── "No data" and "no answer" are different facts ─────────────────────────────────────────────
 *
 * Every per-city vertical gates indexability on two things: the place's population, and whether
 * its data could be computed. The second half is fed by an upstream fetch wrapped in
 * `try { … } catch { return null }`, and that catch is where the two facts became one. A page for
 * which the models genuinely have nothing (a permanent property, and a fair reason not to index)
 * and a page whose fetch happened to fail (a blip) both arrived as `null`, and the gate read both
 * as thin content.
 *
 * The damage is not a wrong tag for one request — ISR freezes it. Whichever render hit the blip
 * becomes the cached page, `noindex, follow` and all, for the whole revalidate window. Measured on
 * 31.08.2026: Ahrefs found fifteen million-cities on /climate-risk in exactly that state — Moscow,
 * Nairobi, Quito, Jinan, Qingdao, Ningbo, Taiyuan, Wenzhou, Luanda, Faisalabad, Lomé, Ürümqi,
 * Quezon City, Zhuhai, Shiyan. On 01.09.2026 all fifteen were indexable again and no commit in
 * between had touched the gate. The pages were never thin; the fetch was.
 *
 * WHY AN OUTAGE MUST NOT GATE. The asymmetry settles it. Indexing a page that shows its fallback
 * for one revalidate window is a quality blip the next successful render repairs by itself.
 * Noindexing Moscow removes it from the index, and Google does not return the moment the tag does.
 * The population half of the gate is untouched either way, so a small town stays out regardless —
 * only a place that already earned its page keeps it through an outage.
 */

export interface DataProbe<T> {
  data: T | null;
  /** False ONLY when the fetch itself failed. A successful fetch that yields nothing is `true`. */
  upstreamOk: boolean;
}

/**
 * Run a fallible upstream fetch and report WHY the result is missing.
 *
 * Replaces the `try { … } catch { return null }` that every per-city "cached" wrapper grew
 * independently. Note the deliberate asymmetry: a resolved `null` keeps `upstreamOk: true` —
 * the upstream answered, it just had nothing for this coordinate.
 */
export async function probeUpstream<T>(fetchIt: () => Promise<T | null>): Promise<DataProbe<T>> {
  try {
    return { data: await fetchIt(), upstreamOk: true };
  } catch {
    return { data: null, upstreamOk: false };
  }
}

/**
 * The `hasData` argument for a robots gate, given what the probe learned.
 *
 * Reads as: the page has data, OR we are in no position to say it does not. Pass the vertical's
 * own `hasXData(...)` predicate as `has` — this only decides whether a MISSING result is allowed
 * to gate, never what "enough data" means.
 */
export function gateHasData(has: boolean, probe: { upstreamOk: boolean }): boolean {
  return has || !probe.upstreamOk;
}
