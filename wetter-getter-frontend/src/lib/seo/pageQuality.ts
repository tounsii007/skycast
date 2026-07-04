// Quality gate for the long-tail place pages. The store holds ~4.7M places, but the vast
// majority are tiny/near-empty OSM fragments — indexing them all invites Google's Scaled
// Content Abuse / Helpful-Content penalties that can drag the WHOLE domain down. So we only
// mark substantial places as indexable (robots + sitemap); everything else is crawlable but
// `noindex,follow`. Deliberately conservative to start — lower the threshold as the domain
// earns authority and smaller places get unique content.
//
// Tunable without a redeploy of logic via env (falls back to a safe default):
//   NEXT_PUBLIC_INDEX_MIN_POP=2000

export const INDEX_MIN_POP = Number(process.env.NEXT_PUBLIC_INDEX_MIN_POP ?? 2000);

// Administrative seats (national/regional capitals) are index-worthy regardless of size —
// they have real search demand and content even when the population figure is small/missing.
const ADMIN_SEATS = new Set(["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLG"]);

// Curated places live in a dedicated negative id space (see seed-curated-places): they exist
// precisely because they are meaningful yet absent elsewhere (the MENA/Tunisia wedge). Always
// index them.
const CURATED_ID_MAX = -3_000_000_000_000;

export interface PlaceQualityInput {
  population?: number | null;
  featureCode?: string | null;
  id?: number | null;
}

/** Whether a place page has enough substance to be indexed (vs. `noindex,follow`). */
export function isIndexablePlace(p: PlaceQualityInput): boolean {
  const pop = Number(p.population ?? 0);
  if (pop >= INDEX_MIN_POP) return true;
  if (p.featureCode && ADMIN_SEATS.has(p.featureCode)) return true;
  if (typeof p.id === "number" && p.id <= CURATED_ID_MAX) return true;
  return false;
}

/**
 * SQL fragment (for the sitemap query) matching the same rule as isIndexablePlace, so the
 * sitemap and the per-page robots never disagree. `a` = the places table alias.
 */
export function indexableSqlWhere(alias = "p"): string {
  return `(${alias}.population >= ${INDEX_MIN_POP}
    OR ${alias}.feature_code IN ('PPLC','PPLA','PPLA2','PPLA3','PPLA4','PPLG')
    OR ${alias}.id <= ${CURATED_ID_MAX})`;
}
