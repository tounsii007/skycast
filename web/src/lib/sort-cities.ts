// Pure client-side sort for the country-hub city grid. Operates on the already-
// loaded list + the live temp map (no fetch), so the toggle is instant. Kept here
// (not inline) so the ordering rules are unit-tested.

/**
 * `name` und `temp` sind die urspruenglichen Modi des Laender-Grids und bleiben bestehen —
 * `temp` ist ein Alias von `temp-desc`, damit gespeicherte Zustaende und der bestehende
 * Aufrufer weiter funktionieren.
 *
 * Die vier neuen Modi bedienen den Region-Hub: groesste/kleinste Stadt nach Einwohnerzahl,
 * waermste/kaelteste nach der live gemessenen Tageshoechsttemperatur.
 */
export type CitySortMode = "name" | "temp" | "temp-desc" | "temp-asc" | "pop-desc" | "pop-asc";

/** Sort a copy of `cities` by localized name (A→Z) or by live daily-high temp
 *  (warmest first). Cities without a known temp sort to the end of the temp view.
 *  `nameOf` lets the caller sort by the DISPLAYED (localized) name; it defaults to
 *  the raw `name` so the helper is testable without the i18n layer. */
export function sortCities<T extends { name: string; lat: number; lon: number; pop?: number }>(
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

  // Unbekannte Werte gehoeren ans ENDE — in BEIDE Richtungen. Ein fehlender Wert als 0 oder
  // Infinity zu behandeln waere schlimmer als ihn wegzusortieren: bei "kaelteste zuerst" stuenden
  // sonst lauter Orte ohne Messwert vor der tatsaechlich kaeltesten Stadt.
  const cmp = (a: number | undefined, b: number | undefined, desc: boolean): number => {
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    return desc ? b - a : a - b;
  };

  // Gleichstand alphabetisch brechen — aber NUR, wenn beide Werte bekannt sind. Sind beide
  // unbekannt, bleibt die Eingabereihenfolge stehen: "alle ohne Messwert" ist kein Gleichstand,
  // den man sortieren darf, sondern schlicht keine Information (dieselbe Zusage wie bisher).
  const withTiebreak = (a: T, b: T, va: number | undefined, vb: number | undefined, desc: boolean): number => {
    const c = cmp(va, vb, desc);
    if (c !== 0) return c;
    return va != null && vb != null ? nameOf(a).localeCompare(nameOf(b)) : 0;
  };

  if (mode === "pop-desc" || mode === "pop-asc") {
    // pop === 0 ist in der Ortsdatenbank "keine Angabe", nicht "menschenleer" — dieselbe
    // Unterscheidung, an der die Sitemap-Auswahl haengt. Als unbekannt behandeln, sonst fuehrt
    // "kleinste Staedte" eine Liste von Datenluecken statt echter Kleinstaedte an.
    const popOf = (c: T) => (c.pop && c.pop > 0 ? c.pop : undefined);
    arr.sort((a, b) => withTiebreak(a, b, popOf(a), popOf(b), mode === "pop-desc"));
    return arr;
  }

  // "temp" bleibt der Alias fuer "waermste zuerst".
  const maxOf = (c: T) => temps?.[`${c.lat},${c.lon}`]?.max;
  const desc = mode !== "temp-asc";
  arr.sort((a, b) => withTiebreak(a, b, maxOf(a), maxOf(b), desc));
  return arr;
}
