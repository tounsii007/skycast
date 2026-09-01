import { HOLIDAY_DESTS } from "@/lib/seo/compare-pairs";
import { countrySlugFromCode } from "@/lib/slug";

/**
 * ── A curated destination slug means the place OUR table says it means ────────────────────────
 *
 * A bare slug is a guess. The place store answers it with the most populous candidate among an
 * exact slug match, a lower-ranked exact match and an ALIAS match, and for four of the 229
 * curated holiday destinations that guess lands on a different city on a different continent.
 * Measured against the live store on 01.09.2026:
 *
 *   kos          → Sihanoukville (KH), pop 73.036     instead of Kos (GR)
 *   kemer        → Kemerovo (RU),      pop 558.973    instead of Kemer (TR)
 *   bridgetown   → Portland (US),      pop 652.503    instead of Bridgetown (BB)
 *   nadi         → Na Di (TH),         pop 57.466     instead of Nadi (FJ)
 *
 * Bridgetown is the one that shows the mechanism cleanly: it is the CAPITAL of Barbados with
 * 98.511 inhabitants — 1.489 short of the 100.000 at which an exact slug match outranks an alias
 * (PlaceRepository.SLUG_TRUMPS_ALIAS_POP) — and "Bridgetown" is a nickname of Portland, Oregon,
 * which the gazetteer carries as an alias. So the nickname of a big city beat the real name of a
 * small capital. Ahrefs saw the result as nine /weather-compare/bridgetown-vs-* pages titled
 * "Portland vs …". kemer/kos are the same shape; nadi is a plain same-slug collision decided by
 * population.
 *
 * The population heuristic is not wrong in general — it is what makes /weather/roma reach Rome
 * rather than a village in Lesotho. It is simply the wrong authority HERE, because for these 229
 * slugs the site already states which place it means: HOLIDAY_DEST_ROWS carries the ISO country
 * code next to every one of them. Asking the store for `<country>/<slug>` turns a guess into a
 * lookup, and all four resolve correctly that way (verified against the live store).
 *
 * Fixing it in the resolver instead was considered and rejected: only bridgetown is a capital, so
 * a "capitals outrank aliases" rule would leave three of the four broken, and widening the rule
 * far enough to catch kemer/kos/nadi would change how five million places resolve to repair four.
 */
const BY_SLUG: ReadonlyMap<string, string> = new Map(
  HOLIDAY_DESTS.flatMap((d) => {
    const country = countrySlugFromCode(d.cc);
    return country ? ([[d.slug, country]] as Array<[string, string]>) : [];
  }),
);

/**
 * The path segments that resolve this slug to the destination the curated table names, or null
 * when the slug is not a curated destination (the overwhelming majority — callers then keep
 * whatever they did before).
 */
export function curatedDestSegments(slug: string): [string, string] | null {
  const country = BY_SLUG.get(slug);
  return country ? [country, slug] : null;
}

/** TEST ONLY: how many destinations carry a usable country — a table that silently emptied would
 *  make every caller fall through to the bare guess again, which is exactly what this prevents. */
export function curatedDestCount(): number {
  return BY_SLUG.size;
}
