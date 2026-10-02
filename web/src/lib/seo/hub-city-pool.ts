// SERVER-ONLY — die Staedte eines Ansichts-Hubs, MIT Koordinaten, und zwei Quellen, weil die
// erste ausfallen darf.
//
// Herausgezogen aus components/seo/ViewHubLive am 02.10.2026: dieselbe Auswahl braucht jetzt auch
// der Werteblock der acht Vertikalen-Hubs (components/seo/ViewHubBoard). Zweimal dieselbe
// Verdrahtung waere zweimal dieselbe Gelegenheit, den Betreiberzuschnitt an einer Stelle zu
// vergessen — und genau diese Liste bestimmt, welche Unterseiten der Hub ueberhaupt verlinkt.
//
// Der erste Entwurf von ViewHubLive hing allein an `topWorldCities` (Java-Ortsspeicher). Faellt
// der aus, gibt er eine LEERE Liste zurueck, und der Block verschwand wortlos. Also: bevorzugt
// der Ortsspeicher (mehr Staedte, nach Einwohnerzahl), sonst die kuratierte Weltliste aus
// travel-data — statisch, global gestreut, und beim Bauen wie im Betrieb da.
import { cityPath, countrySlug } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";
import { discoveryCitiesFor } from "@/lib/seo/discovery-links";
import { LINKABLE_CITIES } from "@/lib/travel-data";
import { inSuggestScope } from "@/lib/seo/suggest-scope";
import { curatedSlug } from "@/lib/seo/curated";
import { stableHash } from "@/lib/seo/stable-hash";

/** Eine Stadt des Hubs: englischer Name (Schluessel fuer localizedCity), Land, Koordinate, Pfad
 *  in der kanonischen /weather-Form (viewCityTarget macht daraus den Pfad der Ansicht). */
export interface HubCity {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  path: string;
}

/** Die kuratierte Reserve, auf den Betreiberzuschnitt gebracht (26.09.2026,
 *  lib/seo/suggest-scope): Westeuropa, GB, USA, Kanada, Japan — keine chinesischen Ziele.
 *
 *  LINKABLE_CITIES und nicht die Vollliste: diese Zeile baut Pfade (`curatedSlug(c.name)`) und
 *  rendert sie als <Link>. Die Aliaszeilen der Vollliste wuerden daraus
 *  /weather/portugal/lisbon-sintra machen — eine noindex-Seite, verlinkt von fuenfzehn Ansichten
 *  in 34 Sprachen. */
const SCOPED = LINKABLE_CITIES.filter((c) => inSuggestScope(c.countryCode));

/**
 * `n` Staedte aus der kuratierten Reserve, deterministisch je Ansicht.
 *
 * SCHRITTWEITE statt am Stueck: die kuratierte Liste ist nach Laendern gruppiert, und zwoelf
 * aufeinanderfolgende Eintraege waren deshalb zwoelf europaeische Staedte — „von Edinburgh im
 * Norden bis Genf im Sueden, 1.082 km" ist auf einer WELT-Ansicht eine armselige Spanne. Die
 * Schrittweite muss TEILERFREMD zur Listenlaenge sein, sonst laeuft sie im Kreis: 17 auf 119
 * Staedten (= 7 x 17) trifft genau sieben Indizes, und die Zeile hatte statt zwoelf nur sieben.
 * Also hochzaehlen, bis der groesste gemeinsame Teiler 1 ist.
 *
 * `perCountry` ist die Obergrenze je Land. Bei zwoelf Griffen sind zwei richtig (eine Zeile aus
 * zwoelf spanischen Staedten sagt ueber die Spanne der Werte nichts); bei den 24 Zeilen des
 * Werteblocks reichen zwei nicht, die Reserve hat nach dem Zuschnitt nur noch so viele Laender —
 * deshalb ist es ein Parameter und keine Konstante.
 */
export function curatedHubCities(view: string, n: number, perCountryMax = 2): HubCity[] {
  if (!SCOPED.length) return [];
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  let step = 17;
  while (gcd(step, SCOPED.length) !== 1) step++;
  const start = stableHash(view) % SCOPED.length;
  const out: HubCity[] = [];
  const perCountry = new Map<string, number>();
  for (let i = 0; i < SCOPED.length && out.length < n; i++) {
    const c = SCOPED[(start + i * step) % SCOPED.length];
    if (out.some((o) => o.name === c.name)) continue;
    const k = perCountry.get(c.countryCode) ?? 0;
    if (k >= perCountryMax) continue;
    perCountry.set(c.countryCode, k + 1);
    out.push({
      name: c.name,
      countryCode: c.countryCode,
      lat: c.lat,
      lon: c.lon,
      path: `/weather/${countrySlug(c.countryCode)}/${curatedSlug(c.name)}`,
    });
  }
  return out;
}

/**
 * Die `n` Staedte dieses Hubs: Ortsspeicher, sonst kuratierte Reserve.
 *
 * 800 statt 72, dann der Betreiberzuschnitt (26.09.2026). Unter den 72 bevoelkerungsreichsten
 * Orten der WELT liegt kaum einer im Zuschnitt; bei 800 reicht die Rangfolge etwa bis 500.000
 * Einwohner hinunter, also bis Frankfurt, Bordeaux, Kyoto, Seattle, Vancouver — jede weit ueber
 * der Indexschwelle. Dieselbe Zahl und damit derselbe Cache-Eintrag wie in ViewExplore und
 * ViewHubLive: EIN Ortsspeicher-Abruf fuer alle drei Bloecke einer Seite.
 */
export async function hubCityPool(view: string, n: number): Promise<HubCity[]> {
  const pool = (await topWorldCities(800)).filter(
    (c) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && inSuggestScope(c.countryCode),
  );
  if (pool.length >= n) {
    return discoveryCitiesFor(view, pool, n).map((c) => ({
      name: c.name,
      countryCode: c.countryCode,
      lat: c.lat,
      lon: c.lon,
      path: cityPath(c),
    }));
  }
  // Je mehr Zeilen gebraucht werden, desto mehr darf ein Land stellen — sonst bleibt die
  // Reserve unter der angefragten Zahl und der Block faellt unter seine Mindestlaenge.
  return curatedHubCities(view, n, n > 12 ? 3 : 2);
}
