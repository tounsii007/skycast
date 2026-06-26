// Pure client-side sort for the country-hub city grid. Operates on the already-
// loaded list + the live temp map (no fetch), so the toggle is instant. Kept here
// (not inline) so the ordering rules are unit-tested.

export type CitySortMode = "name" | "temp";

/** Sort a copy of `cities` by localized name (A→Z) or by live daily-high temp
 *  (warmest first). Cities without a known temp sort to the end of the temp view.
 *  `nameOf` lets the caller sort by the DISPLAYED (localized) name; it defaults to
 *  the raw `name` so the helper is testable without the i18n layer. */
export function sortCities<T extends { name: string; lat: number; lon: number }>(
  cities: readonly T[],
  temps: Record<string, { min: number; max: number }> | undefined,
  mode: CitySortMode,
  nameOf: (c: T) => string = (c) => c.name,
): T[] {
  const arr = [...cities];
  if (mode === "name") {
    arr.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    return arr;
  }
  // mode === "temp": warmest daily-high first; unknown temps last.
  const maxOf = (c: T) => temps?.[`${c.lat},${c.lon}`]?.max;
  arr.sort((a, b) => {
    const ta = maxOf(a);
    const tb = maxOf(b);
    if (ta == null && tb == null) return 0;
    if (ta == null) return 1;
    if (tb == null) return -1;
    return tb - ta;
  });
  return arr;
}
