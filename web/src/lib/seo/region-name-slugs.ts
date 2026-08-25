// ── Place names that are ALSO the name of an admin1 region ────────────────────────────────
//
// `/weather/germany/sachsen` serves a Bavarian village of ~1,700 people called Sachsen, and its
// title read "Sachsen Weather — Today, Hourly & 16-Day Forecast". Nobody who types "Wetter
// Sachsen" wants that village; they want the federal state, whose hub lives at
// /weather/germany/saxony. Same for /weather/germany/bayern. The existing same-name machinery
// could not help: AMBIGUOUS_SLUGS records place-vs-PLACE collisions, and there is only one
// settlement called Sachsen.
//
// The slugs below are the admin1 regions that matter enough to carry their own news ranking
// (bundesland-news.ts), in both their English and native spellings — which is exactly the set
// whose names get typed into a search box. Derived from that file; re-derive it when a regional
// news topic is added for a new region (region-name-collision.test.ts checks the two agree).
export const REGION_NAME_SLUGS: Record<string, readonly string[]> = {
  AU: ["new-south-wales", "queensland", "south-australia", "victoria", "western-australia"],
  BR: ["bahia", "ceara", "mato-grosso", "minas-gerais", "rio-de-janeiro", "sao-paulo"],
  CA: ["alberta", "british-columbia", "manitoba", "ontario", "quebec"],
  DE: ["baden-wuerttemberg", "baden-wurttemberg", "bavaria", "bayern", "berlin", "brandenburg", "bremen", "hamburg", "hesse", "hessen", "lower-saxony", "mecklenburg-vorpommern", "mecklenburg-western-pomerania", "niedersachsen", "nordrhein-westfalen", "north-rhine-westphalia", "rheinland-pfalz", "rhineland-palatinate", "saarland", "sachsen", "sachsen-anhalt", "saxony", "saxony-anhalt", "schleswig-holstein", "state-of-berlin", "thueringen", "thuringia"],
  ES: ["andalucia", "andalusia", "castile-la-mancha", "castilla-la-mancha", "comunidad-de-madrid", "comunidad-valenciana", "extremadura", "madrid", "murcia", "region-de-murcia", "valencia"],
  GB: ["scotland"],
  IN: ["gujarat", "maharashtra", "rajasthan", "tamil-nadu", "telangana", "uttar-pradesh"],
  IT: ["apulia", "campania", "lazio", "lombardia", "lombardy", "puglia", "sardegna", "sardinia", "sicilia", "sicily"],
  JP: ["aichi", "fukuoka", "gifu", "osaka", "saitama", "tokyo"],
  NL: ["gelderland", "limburg", "noord-brabant", "noord-holland", "north-brabant", "north-holland", "south-holland", "utrecht", "zuid-holland"],
  US: ["california", "florida", "georgia", "illinois", "michigan", "new-york", "north-carolina", "ohio", "pennsylvania", "texas"],
};

/**
 * Below this population a place that shares a region's name is never the dominant search intent
 * for that name, so its heading says which one it is.
 *
 * A threshold is needed because the collision runs BOTH ways. Madrid, Valencia, Tokyo, Osaka,
 * Rio de Janeiro and São Paulo are all cities whose name is also their region's — there the city
 * IS what people mean, and appending "(Comunidad de Madrid)" to Madrid would make the title worse,
 * not clearer. 100,000 separates the two cases with a wide margin in both directions: the villages
 * are in the low thousands, the namesake cities in the hundreds of thousands or millions.
 */
export const REGION_COLLISION_MAX_POP = 100_000;
