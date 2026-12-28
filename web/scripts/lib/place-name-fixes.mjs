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
// correction here is slug-NEUTRAL by construction — a diacritic, a capital, a hyphen for a
// space, a slash for a spaced hyphen, nothing else — because slugify() folds diacritics away,
// lowercases, and collapses ANY run of non-alphanumerics to one dash.
// place-name-fixes.test.ts asserts that for every entry against the app's own slugify, so a
// future entry that WOULD move a URL cannot be added by accident.
//
// Applied by load-geonames-db.mjs (full reload) and topup-geonames-db.mjs (new rows), and
// retro-fitted onto an already-loaded store by fix-place-names.mjs. The audit that FINDS
// candidates is audit-place-name-admin-twins.mjs; it reported 5,083 slug-neutral disagreements
// worldwide, 93 of them in Italy, so this table is a curated head and not the whole tail.
//
// THE AUDIT DETECTS, IT DOES NOT DECIDE — and the Italian pass is the proof. Of the 93, eleven
// are Aosta Valley seats (Étroubles is the twelfth fix but is NOT among the 93: it is `alt`-only
// and invisible to that audit by construction) and 82 are the rest of the country. All 82 were
// read against ISTAT's register (see the second block below), and the administrative row agreed
// with ISTAT on all 82 — which is corroboration from ONE lineage, not two, because GeoNames'
// Italian A rows are themselves ISTAT-derived. What the register actually settles is the
// direction: 42 of the 49 capitalisation fixes LOWERCASE a preposition, but six do the opposite
// (Morra De Sanctis, Bastia Umbra, Torre Le Nocelle, San Vincenzo La Costa, San Giorgio La
// Molara, Sant'Angelo Le Fratte), and the hyphen/space family splits both ways too. Applying
// the audit in bulk would have mis-spelled fifteen names while looking perfectly systematic.
//
// TWO OF THE 82 ARE DELIBERATELY ABSENT, and they are the other half of the same lesson:
// 2524831 Donorì and 3218897 Comèlico Superiore are the cases where the stored name carries an
// accent the register does NOT have (ISTAT: "Donori", "Comelico Superiore"). Correcting them
// would REMOVE a mark, which is indistinguishable from the ASCII-flattening regression the
// "keeps a mark or a hyphen" test exists to catch — and for Donorì the secondary sources are
// split (it.wikipedia has Donòri, de.wikipedia Donorì), so this table is not the place to
// settle it. Note that this reverses what this comment claimed on 07.10.2026, when Donorì was
// cited here as a case where the STORED name is right; ISTAT does not support that reading.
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
  /**
   * The rest of Italy — 80 commune seats whose stored name is not how the commune is spelled.
   *
   * Each one read off ISTAT's own register of comune denominations (Elenco dei comuni italiani,
   * istat.it, downloaded 09.10.2026) and joined to it on the ISTAT comune code the dump carries
   * in its admin3 column — never on the name, so no near-match can creep in. Measured, not
   * transcribed: the entries below are generated from that join.
   */
  // Capitalised prepositions and articles — the largest family, and it runs BOTH WAYS.
  // ISTAT lowercases a preposition inside a commune name (Cassano all'Ionio), and 42 of these 49
  // do lose a capital. SIX GAIN ONE, because the word is not a preposition at all: Morra De
  // Sanctis is the surname of Francesco De Sanctis, Bastia Umbra an adjective, and Torre Le
  // Nocelle / San Vincenzo La Costa / San Giorgio La Molara / Sant'Angelo Le Fratte an article
  // the register keeps capital. The 49th, Santa Caterina d'Este, moves a capital off the
  // preposition and onto the name. A blanket lowercase rule would have broken all seven.
  { id: 6534925, cc: "IT", stored: "Albese Con Cassano", name: "Albese con Cassano", via: "adm:6542911" },
  { id: 2525752, cc: "IT", stored: "Alcara Li Fusi", name: "Alcara li Fusi", via: "adm:6539144" },
  { id: 3182289, cc: "IT", stored: "Bastia umbra", name: "Bastia Umbra", via: "adm:6542181" },
  { id: 3181945, cc: "IT", stored: "Boffalora Sopra Ticino", name: "Boffalora sopra Ticino", via: "adm:6536137" },
  { id: 3180624, cc: "IT", stored: "Capriati A Volturno", name: "Capriati a Volturno", via: "adm:6541149" },
  { id: 6534417, cc: "IT", stored: "Casnate Con Bernate", name: "Casnate con Bernate", via: "adm:6542486" },
  { id: 2525110, cc: "IT", stored: "Cassano All'Ionio", name: "Cassano all'Ionio", via: "adm:6542233" },
  { id: 3179629, cc: "IT", stored: "Castelletto Sopra Ticino", name: "Castelletto sopra Ticino", via: "adm:6538128" },
  { id: 3179382, cc: "IT", stored: "Castrignano De' Greci", name: "Castrignano de' Greci", via: "adm:6540756" },
  { id: 6535441, cc: "IT", stored: "Cavaglio D'Agogna", name: "Cavaglio d'Agogna", via: "adm:6543422" },
  { id: 3179297, cc: "IT", stored: "Cavaria Con Premezzo", name: "Cavaria con Premezzo", via: "adm:6537076" },
  { id: 3176801, cc: "IT", stored: "Fontaneto D'Agogna", name: "Fontaneto d'Agogna", via: "adm:6541447" },
  { id: 3176615, cc: "IT", stored: "Fragneto L'Abate", name: "Fragneto l'Abate", via: "adm:6541153" },
  { id: 6534922, cc: "IT", stored: "Jerago Con Orago", name: "Jerago con Orago", via: "adm:6542908" },
  { id: 3174950, cc: "IT", stored: "Lecce Nei Marsi", name: "Lecce nei Marsi", via: "adm:6537433" },
  { id: 3172644, cc: "IT", stored: "Montorio Nei Frentani", name: "Montorio nei Frentani", via: "adm:6541726" },
  { id: 3172577, cc: "IT", stored: "Morra de Sanctis", name: "Morra De Sanctis", via: "adm:6537368" },
  { id: 3172033, cc: "IT", stored: "Oltre Il Colle", name: "Oltre il Colle", via: "adm:6540175" },
  { id: 6534239, cc: "IT", stored: "Pessano Con Bornago", name: "Pessano con Bornago", via: "adm:6542314" },
  { id: 3170487, cc: "IT", stored: "Poggio A Caiano", name: "Poggio a Caiano", via: "adm:6538018" },
  { id: 3169256, cc: "IT", stored: "Riva Presso Chieri", name: "Riva presso Chieri", via: "adm:6538078" },
  { id: 3169211, cc: "IT", stored: "Robecchetto Con Induno", name: "Robecchetto con Induno", via: "adm:6541661" },
  { id: 6534295, cc: "IT", stored: "Rocca De' Baldi", name: "Rocca de' Baldi", via: "adm:6542365" },
  { id: 3169004, cc: "IT", stored: "Ronco All'Adige", name: "Ronco all'Adige", via: "adm:6538247" },
  { id: 3168437, cc: "IT", stored: "San Demetrio Ne' Vestini", name: "San Demetrio ne' Vestini", via: "adm:6541206" },
  { id: 6534252, cc: "IT", stored: "San Felice A Cancello", name: "San Felice a Cancello", via: "adm:6542326" },
  { id: 3168294, cc: "IT", stored: "San Giorgio la Molara", name: "San Giorgio La Molara", via: "adm:6541160" },
  { id: 6535150, cc: "IT", stored: "San Giorgio Su Legnano", name: "San Giorgio su Legnano", via: "adm:6543136" },
  { id: 3168258, cc: "IT", stored: "San Giovanni A Piro", name: "San Giovanni a Piro", via: "adm:6537413" },
  { id: 3168027, cc: "IT", stored: "San Martino Dall'Argine", name: "San Martino dall'Argine", via: "adm:6542221" },
  { id: 3167989, cc: "IT", stored: "San Maurizio D'Opaglio", name: "San Maurizio d'Opaglio", via: "adm:6541449" },
  { id: 3167963, cc: "IT", stored: "San Michele All'Adige", name: "San Michele all'Adige", via: "adm:6536248" },
  { id: 2523242, cc: "IT", stored: "San Vincenzo la Costa", name: "San Vincenzo La Costa", via: "adm:6539064" },
  { id: 2523237, cc: "IT", stored: "San Vito Sullo Ionio", name: "San Vito sullo Ionio", via: "adm:6537702" },
  { id: 6534276, cc: "IT", stored: "Sant'Agata Li Battiati", name: "Sant'Agata li Battiati", via: "adm:6542347" },
  { id: 6534583, cc: "IT", stored: "Sant'Alessio Con Vialone", name: "Sant'Alessio con Vialone", via: "adm:6542632" },
  { id: 6535294, cc: "IT", stored: "Sant'Angelo A Cupolo", name: "Sant'Angelo a Cupolo", via: "adm:6543279" },
  { id: 3167455, cc: "IT", stored: "Sant'Angelo A Fasanella", name: "Sant'Angelo a Fasanella", via: "adm:6541192" },
  { id: 3167453, cc: "IT", stored: "Sant'Angelo A Scala", name: "Sant'Angelo a Scala", via: "adm:6541172" },
  { id: 6535302, cc: "IT", stored: "Sant'Angelo All'Esca", name: "Sant'Angelo all'Esca", via: "adm:6543286" },
  { id: 3167441, cc: "IT", stored: "Sant'Angelo le Fratte", name: "Sant'Angelo Le Fratte", via: "adm:6539013" },
  { id: 12750023, cc: "IT", stored: "Santa Caterina D'este", name: "Santa Caterina d'Este", via: "adm:13060466" },
  { id: 3167562, cc: "IT", stored: "Santa Maria A Vico", name: "Santa Maria a Vico", via: "adm:6541677" },
  { id: 6534269, cc: "IT", stored: "Santa Maria La Carità", name: "Santa Maria la Carità", via: "adm:6542341" },
  { id: 3165436, cc: "IT", stored: "Torre le Nocelle", name: "Torre Le Nocelle", via: "adm:6541174" },
  { id: 3164722, cc: "IT", stored: "Vaprio D'Agogna", name: "Vaprio d'Agogna", via: "adm:6538138" },
  { id: 3164712, cc: "IT", stored: "Varano De' Melegari", name: "Varano de' Melegari", via: "adm:6538432" },
  { id: 6534950, cc: "IT", stored: "Veduggio Con Colzano", name: "Veduggio con Colzano", via: "adm:6542936" },
  { id: 3164506, cc: "IT", stored: "Vertemate Con Minoprio", name: "Vertemate con Minoprio", via: "adm:6540331" },

  // South Tyrol's bilingual names: the register joins the two languages with a BARE SLASH.
  // GeoNames writes a spaced hyphen where ISTAT writes the slash. Slug-neutral because slugify
  // collapses any run of non-alphanumerics to a single dash, so Valle Aurina - Ahrntal and
  // Valle Aurina/Ahrntal both produce valle-aurina-ahrntal.
  { id: 6534774, cc: "IT", stored: "Barbiano - Barbian", name: "Barbiano/Barbian", via: "adm:6536006" },
  { id: 6534776, cc: "IT", stored: "Brennero - Brenner", name: "Brennero/Brenner", via: "adm:6536007" },
  { id: 6534777, cc: "IT", stored: "Caines - Kuens", name: "Caines/Kuens", via: "adm:6536008" },
  { id: 3179737, cc: "IT", stored: "Castelbello-Ciardes - Kastelbell-Tschars", name: "Castelbello-Ciardes/Kastelbell-Tschars", via: "adm:6535955" },
  { id: 6534567, cc: "IT", stored: "La Valle - Wengen", name: "La Valle/Wengen", via: "adm:6535996" },
  { id: 3166910, cc: "IT", stored: "Naz-Sciaves - Natz-Schabs", name: "Naz-Sciaves/Natz-Schabs", via: "adm:6535975" },
  { id: 6534783, cc: "IT", stored: "Proves - Proveis", name: "Proves/Proveis", via: "adm:6536013" },
  { id: 6534784, cc: "IT", stored: "Racines - Ratschings", name: "Racines/Ratschings", via: "adm:6536014" },
  { id: 6534785, cc: "IT", stored: "Rasun Anterselva - Rasen-Antholz", name: "Rasun-Anterselva/Rasen-Antholz", via: "adm:3169576" },
  { id: 6534787, cc: "IT", stored: "Rodengo - Rodeneck", name: "Rodengo/Rodeneck", via: "adm:6536016" },
  { id: 6535868, cc: "IT", stored: "Scena - Schenna", name: "Scena/Schenna", via: "adm:6536029" },
  { id: 6534791, cc: "IT", stored: "Ultimo - Ulten", name: "Ultimo/Ulten", via: "adm:3165053" },
  { id: 6534793, cc: "IT", stored: "Valle Aurina - Ahrntal", name: "Valle Aurina/Ahrntal", via: "adm:6536019" },
  { id: 6534794, cc: "IT", stored: "Valle di Casies - Gsies", name: "Valle di Casies/Gsies", via: "adm:6536020" },
  { id: 6534795, cc: "IT", stored: "Vandoies - Vintl", name: "Vandoies/Vintl", via: "adm:3164738" },
  { id: 6534797, cc: "IT", stored: "Villandro - Villanders", name: "Villandro/Villanders", via: "adm:6536022" },

  // Hyphen against space in a double name — both ways again, and nothing but the register
  // settles it: Trentola Ducenta and Usmate Velate take a space, Toscolano-Maderno and
  // Castello-Molina di Fiemme a hyphen. There is no rule to derive here, only a list to read.
  { id: 3179585, cc: "IT", stored: "Castello Molina di Fiemme", name: "Castello-Molina di Fiemme", via: "adm:6535965" },
  { id: 11238207, cc: "IT", stored: "Dimaro-Folgarida", name: "Dimaro Folgarida", via: "adm:11287679" },
  { id: 3173789, cc: "IT", stored: "Masi-Torello", name: "Masi Torello", via: "adm:6541836" },
  { id: 6534749, cc: "IT", stored: "Rodengo-Saiano", name: "Rodengo Saiano", via: "adm:6536000" },
  { id: 3165356, cc: "IT", stored: "Toscolano Maderno", name: "Toscolano-Maderno", via: "adm:6535871" },
  { id: 3165296, cc: "IT", stored: "Travedona Monate", name: "Travedona-Monate", via: "adm:6535949" },
  { id: 3165240, cc: "IT", stored: "Trentola-Ducenta", name: "Trentola Ducenta", via: "adm:6535881" },
  { id: 3165018, cc: "IT", stored: "Usmate-Velate", name: "Usmate Velate", via: "adm:6536140" },
  { id: 3164965, cc: "IT", stored: "Vairano-Patenora", name: "Vairano Patenora", via: "adm:6536379" },

  // A missing or misturned diacritic, the same defect as the Aosta Valley's — except that two of
  // these also carry a capital where ISTAT has an apostrophe (Cava Dè Tirreni is Cava de' Tirreni).
  { id: 3179337, cc: "IT", stored: "Cava Dè Tirreni", name: "Cava de' Tirreni", via: "adm:6538814" },
  { id: 3174186, cc: "IT", stored: "Malè", name: "Malé", via: "adm:6536239" },
  { id: 3173682, cc: "IT", stored: "Mazze", name: "Mazzè", via: "adm:6538063" },
  { id: 3172510, cc: "IT", stored: "Motta Dè Conti", name: "Motta de' Conti", via: "adm:6542243" },
  { id: 2523004, cc: "IT", stored: "Staletti", name: "Stalettì", via: "adm:6536402" },
  { id: 6534626, cc: "IT", stored: "Vò", name: "Vo'", via: "adm:6542674" },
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
