import { rankGeoResults, type NearPoint, type RankableGeo } from "@/lib/geo-rank";

export interface BackendGeo {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
  featureCode?: string;
}

// GeoNames stores a great many administrative seats with population 0 (missing data): 7437 PPLA3,
// 4540 PPLA2, 69 PPLA, 2 PPLC. Sorted purely by population they sink BELOW a same-named hamlet that
// happens to carry a number — searching "Marburg" returned the 885-person hamlet in Queensland
// above the German university city (a Kreisstadt of ~76k, stored as population 0). When a row has no
// population we therefore impute an importance floor from its feature code — an administrative seat
// is almost always the place a searcher means — used ONLY for ranking. Rows that DO carry a
// population keep it unchanged, so a genuine town is never demoted by this.
export const ADMIN_POP_FLOOR: Record<string, number> = {
  PPLC: 1_000_000, // national capital
  PPLG: 50_000, // seat of government
  PPLA: 100_000, // first-order admin seat (state / region capital)
  PPLA2: 20_000, // second-order admin seat (district / county seat)
  PPLA3: 8_000, // third-order admin seat
  PPLA4: 3_000, // fourth-order admin seat
  // Islands carry no population in GeoNames, so "Rügen" (Germany's largest island, typed as
  // "Ruegen") ranked below the 13k town of Rügenwalde in Poland (live, 12.09.2026). An island a
  // person searches for by name is a destination, not a hamlet.
  ISL: 20_000, // island
  ISLS: 20_000, // islands (archipelago)
};

/** Effective population used for ranking: the real population, or an admin-seat importance floor
 *  when the population is 0/missing (see ADMIN_POP_FLOOR). */
function rankPop(p: BackendGeo): number {
  const pop = p.population ?? 0;
  if (pop > 0) return pop;
  return (p.featureCode && ADMIN_POP_FLOOR[p.featureCode]) || 0;
}

/** Eine Backend-Zeile in der Form, die die Reihenfolge braucht (lib/geo-rank). */
function toRankable(p: BackendGeo): RankableGeo {
  return {
    name: p.name,
    latitude: p.latitude,
    longitude: p.longitude,
    countryCode: p.countryCode,
    effectivePopulation: rankPop(p),
  };
}

/** Stable re-rank of the backend geocoder rows. Pure + exported for the unit test.
 *
 *  Sortiert wird über die gemeinsame Funktion in lib/geo-rank: zuerst nach Treffergüte
 *  (Namensanfang vor Zweitnamen-Treffer), dann nach Einwohnerzahl + Nähe. Die
 *  Verwaltungssitz-Untergrenze (ADMIN_POP_FLOOR) fließt als `effectivePopulation` ein, das
 *  bisherige Verhalten bleibt darin also erhalten.
 *
 *  `terms` sind die Eingabe UND die Namensvarianten — siehe die Begründung in geo-rank. */
export function rankBackendGeo(rows: BackendGeo[], terms: readonly string[] = [], near?: NearPoint | null): BackendGeo[] {
  const paired = rows.map((p) => ({ p, r: toRankable(p) }));
  const order = new Map(paired.map(({ p, r }) => [r, p]));
  return rankGeoResults(paired.map((x) => x.r), terms, near).map((r) => order.get(r)!);
}

