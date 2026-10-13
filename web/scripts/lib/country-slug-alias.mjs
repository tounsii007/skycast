// EIN LAENDERNAME IST KEIN ORTSALIAS IN EINEM ANDEREN LAND.
//
// GeoNames fuehrt unter den alternativen Namen eines Ortes gelegentlich den Namen eines LANDES:
// „Egypt" steht an Goodyear/Arizona, „Benin" an Benin City/Nigeria, „Mali" an Mary/Turkmenistan,
// „Iraq" an Arāk/Iran, „Laos" an Lào Cai/Vietnam, „Albania" an Albany/USA, „Grenada" an drei
// Orten namens Granada (ES, NI, CO). Der Lader schreibt diese Namen nach `place_aliases`, und
// `/weather/<slug>` loest sie auf — gemessen am 13.10.2026 landete `/weather/egypt` auf
// „Goodyear, United States". Neun von achtzehn Laendernamen-Aliassen zeigten so ueber die Grenze.
//
// Das GLEICHE Wort im EIGENEN Land ist dagegen genau der nuetzliche Fall und bleibt erlaubt:
// `mexico` → Mexico City, `panama` → Panama City, `kuwait` → Kuwait City, `belize` → Belize City,
// `guatemala`, `brunei`, `macao`, `puerto-rico`, `paraguay`. Die Regel fragt deshalb nicht, OB
// der Alias ein Land bezeichnet, sondern ob er ein ANDERES bezeichnet als das des Ortes.
//
// Eigenes Modul, weil `load-geonames-db.mjs` beim Import `main()` startet und darum nicht
// testbar ist. Der Waechter dazu: src/lib/seo/country-slug-alias.guard.test.ts.

/**
 * @param {string} aliasSlug    der slugifizierte alternative Name
 * @param {string} placeCc      Laendercode des Ortes, an dem der Name haengt
 * @param {Map<string, string>} countrySlugCc  Laender-Slug → ISO-Code (aus countryInfo.txt)
 * @returns {boolean} true, wenn der Alias ein FREMDES Land bezeichnet und zu verwerfen ist
 */
export function isForeignCountryAlias(aliasSlug, placeCc, countrySlugCc) {
  const bezeichnetLand = countrySlugCc.get(aliasSlug);
  return bezeichnetLand !== undefined && bezeichnetLand !== placeCc;
}
