// Curated corrections for place names that arrive MISSPELLED from GeoNames.
//
// The loader copies GeoNames column 2 (`name`) verbatim into places.name — there is no
// de-accenting step anywhere in the pipeline, and none is wanted. The defect is in the source
// record itself, and it is per-record, not a blanket fold: the same dump spells Fénis, Emarèse
// and Rhêmes-Notre-Dame with their marks intact on the ADM3 rows (72 of the Aosta Valley's 74
// commune names are right there), and gets 12 of the POPULATED-PLACE rows — the rows that
// become pages — wrong, with a mark missing, a mark turned the wrong way, or a compound name
// blown apart into separate words.
//
// GEONAMES ITSELF KNOWS BETTER, which is what makes these corrections verifiable rather than
// opinions. Every entry below is backed by one of two other fields of the SAME dump:
//
//   `adm` — the ADM3 administrative record of the very same commune (joined on
//           country|admin1|admin2|admin3). GeoNames carries the municipality twice: once as the
//           administrative division and once as its populated seat, and only the seat row is
//           loaded (feature class P). Record 6542138 reads "Châtillon"; the seat row 3178905,
//           the one that becomes the page, reads "Chatillon".
//   `alt` — the record's OWN alternateNames column, which lists the accented form that the
//           name column drops. Both leading-majuscule cases are of this kind: 3177330 ships
//           `Etroble,Etroubles,Étroubles` and spells its name "Etroubles".
//
// THE SLUG MUST NOT MOVE. The URLs are indexed; renaming one is a separate undertaking with a
// redirect map behind it (see the atomic-letter migration + gen-slug-redirects.mjs). Every
// correction here is slug-NEUTRAL by construction — a diacritic, a hyphen for a space, nothing
// else — because slugify() folds diacritics away and maps hyphen and space to the same dash.
// place-name-fixes.test.ts asserts that for every entry against the app's own slugify, so a
// future entry that WOULD move a URL cannot be added by accident.
//
// Applied by load-geonames-db.mjs (full reload) and topup-geonames-db.mjs (new rows), and
// retro-fitted onto an already-loaded store by fix-place-names.mjs. The audit that FINDS
// candidates is audit-place-name-admin-twins.mjs; it reported 5,083 slug-neutral disagreements
// worldwide, 93 of them in Italy, so this table is a curated head and not the whole tail. The
// audit detects, it does not decide: IT/14 Donorì is a case where the stored name is right and
// the administrative record is the one missing the accent.
//
// `stored` is a GUARD, not documentation: a fix fires only when the dump still carries exactly
// that spelling. If GeoNames corrects a record (or changes it to something else entirely) the
// entry stops firing instead of overwriting fresher data, and the loader says which entries
// went unused.

/** @typedef {{ id: number, cc: string, stored: string, name: string, via: string }} PlaceNameFix */

/**
 * Valle d'Aosta — the 12 commune seats whose stored name is not how the commune is spelled.
 * Measured 07.10.2026 against the GeoNames dump the store is loaded from.
 */
/** @type {PlaceNameFix[]} */
export const PLACE_NAME_FIXES = [
  { id: 3178905, cc: "IT", stored: "Chatillon", name: "Châtillon", via: "adm:6542138" },
  { id: 3177330, cc: "IT", stored: "Etroubles", name: "Étroubles", via: "alt" },
  { id: 6534906, cc: "IT", stored: "Hone", name: "Hône", via: "adm:6542894" },
  { id: 6535074, cc: "IT", stored: "Jovencan", name: "Jovençan", via: "adm:6543060" },
  { id: 3164519, cc: "IT", stored: "Verres", name: "Verrès", via: "adm:6536062" },
  { id: 3183030, cc: "IT", stored: "Antey-Saint-Andrè", name: "Antey-Saint-André", via: "adm:6535879" },
  { id: 6534762, cc: "IT", stored: "Saint Marcel", name: "Saint-Marcel", via: "adm:6536002" },
  { id: 3169851, cc: "IT", stored: "Prè Saint Didier", name: "Pré-Saint-Didier", via: "adm:6535963" },
  { id: 3169448, cc: "IT", stored: "Rhemes-Notre-Dame", name: "Rhêmes-Notre-Dame", via: "adm:6535964" },
  { id: 6534709, cc: "IT", stored: "Rhemes-Saint-Georges", name: "Rhêmes-Saint-Georges", via: "adm:6535999" },
  { id: 3175838, cc: "IT", stored: "Gressoney-La-Trinitè", name: "Gressoney-La-Trinité", via: "adm:6535873" },
  { id: 3177403, cc: "IT", stored: "Emarese", name: "Émarèse", via: "alt" },
];

/** GeoNames id → fix. */
export const PLACE_NAME_FIX_BY_ID = new Map(PLACE_NAME_FIXES.map((f) => [String(f.id), f]));

/**
 * The name a place row should carry, given the id and the name the dump ships.
 *
 * Returns `name` unchanged unless there is a fix for this id AND the dump still carries the
 * exact spelling that fix was written against — see the `stored` guard above. `applied`
 * collects the ids that fired, so a caller can report entries that have gone stale.
 *
 * @param {string|number} id
 * @param {string} name
 * @param {Set<string>} [applied]
 * @returns {string}
 */
export function fixPlaceName(id, name, applied) {
  const fix = PLACE_NAME_FIX_BY_ID.get(String(id));
  if (!fix || name !== fix.stored) return name;
  if (applied) applied.add(String(id));
  return fix.name;
}

/**
 * Which curated entries did NOT fire over a run — a stale `stored` guard, or a place the dump
 * no longer carries. Reported, never fatal: a loader must not refuse to load the planet because
 * GeoNames fixed one of its own records.
 *
 * @param {Set<string>} applied
 * @returns {PlaceNameFix[]}
 */
export function unusedPlaceNameFixes(applied) {
  return PLACE_NAME_FIXES.filter((f) => !applied.has(String(f.id)));
}
