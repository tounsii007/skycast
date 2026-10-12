// WAHLKREISE SIND KEINE ORTE — und sie hatten indexierbare Wetterseiten.
//
// ── DER BEFUND ────────────────────────────────────────────────────────────────────────────
//
// Am 11.10.2026 fiel bei der URL-Kollisionsprueffung auf:
//
//     /weather/canada/york-south-weston   → 200, selbst-kanonisch, indexierbar, im Sitemap
//     H1: „Weather in York South–Weston, Canada"
//
// `York South—Weston` ist ein kanadischer BUNDESWAHLKREIS. Niemand sucht Wetter fuer einen
// Wahlkreis. Abschnitt 3.8 des Auftrags nennt genau diesen Fall.
//
// KEINE DER BESTEHENDEN REGELN ERKENNT SIE. Sie sind nicht nummeriert (`isNumberedDistrictSlug`),
// nicht positional (`GENERIC_DISTRICT_SLUGS`), und die Himmelsrichtungs-Regel
// (`STADT_HIMMELSRICHTUNG_RE`) trifft nur drei von ihnen zufaellig — `don-valley-north`,
// `don-valley-east`, `don-valley-west` und `scarborough-north` stehen deshalb schon auf
// noindex, `scarborough-southwest` und `scarborough-centre` aber NICHT, weil die Wortliste
// „southwest" und „centre" gar nicht enthaelt. Ihr Name sieht aus wie ein Ortsname mit
// Bindestrich.
//
// ── WARUM EINE LISTE UND KEIN MUSTER ──────────────────────────────────────────────────────
//
// Eine Mustererkennung auf „Name–Name" wuerde echte Doppelnamen treffen: Sarrià-Sant Gervasi,
// Horta-Guinardó und Sants-Montjuïc sind Barcelona-Bezirke mit echten Einwohnern,
// Stoke-on-Trent und Newcastle-under-Lyme sind Staedte. Der Vorbericht hat das Risiko so
// eingeschaetzt: „gering, wenn per LISTE; HOCH, wenn per Namensmuster". Dies ist die Liste.
//
// ── WIE SIE ENTSTANDEN IST, Schritt fuer Schritt (12.10.2026) ─────────────────────────────
//
//  1. Die amtlichen Wahlkreisnamen beider Einteilungen geholt — die von 2025 (343 Wahlkreise)
//     UND die von 2013 (338). BEIDE, weil die Ortsdatenbank die ALTEN Namen traegt:
//     `spadina-fort-york` heisst seit 2025 „Spadina—Harbourfront", und die Seite steht unter
//     dem alten Namen.
//  2. Aus beiden Listen die Namen ENTFERNT, die zugleich echte Orte sind — Victoria, Halifax,
//     Kelowna, Guelph, Oshawa, Delta, Milton, Sherbrooke, Québec, Gatineau, Terrebonne,
//     Lethbridge, Prince Albert, Charlottetown und rund vierzig weitere. Uebrig blieben 307
//     zusammengesetzte oder positionale Namen, 303 verschiedene Slugs.
//  3. Diese 303 mit der ECHTEN `slugify` des Repos gegen die 359 kanadischen Slugs geschnitten,
//     die das LIVE-Sitemap fuehrt (sieben `cities`-Chunks, sequenziell geholt). → 20 Treffer.
//  4. Jeden der 20 live abgerufen und Titel, H1, `robots` und Canonical gelesen. Vier standen
//     schon auf noindex (und trotzdem im Sitemap, siehe unten), sechzehn waren indexierbar.
//  5. Die 16 von Hand geprueft. ZWEI sind KEINE reinen Wahlkreise und bleiben indexierbar:
//
//        ahuntsic-cartierville        Montrealer ARRONDISSEMENT mit eigenen Einwohnern
//        rosemont-la-petite-patrie    ebenso
//
//     Beide tragen denselben Namen als Wahlkreis und als Verwaltungsbezirk. Der Bezirk ist der
//     aeltere und der, nach dem Menschen suchen. Sie stehen NICHT in dieser Liste.
//
// Bleiben 14 indexierbare reine Wahlkreise. Die vier bereits gesperrten stehen hier MIT, denn
// sie sind im Sitemap — und ein noindex im Sitemap ist genau die Widerspruechlichkeit, die eine
// Indexpruefung bemerkt. Macht 18 Eintraege.
//
// ── WAS DIESE DATEI BEWUSST NICHT TUT ─────────────────────────────────────────────────────
//
// * Sie verlangt KEINEN Feature-Code. Die Himmelsrichtungs- und die Generikregel verlangen
//   `PPLX`, weil ihre Namen ambig sind („Old Town" ist eine Stadt in Maine). Hier ist der
//   Schluessel LAND PLUS SLUG und jeder Eintrag handgeprueft, also braucht es den Code nicht —
//   und das ist die sicherere Konstruktion: der Feature-Code ist von aussen nicht messbar
//   (`/api/map/places` liefert ihn nicht), eine Regel, die still an ihm haengt, waere also
//   nicht nachpruefbar.
// * Sie leitet NICHT um. 301 waere endgueltiger als noindex und muesste auf ein Ziel zeigen,
//   das es nicht gibt — ein Wahlkreis hat keinen Ort, der ihn ersetzt.
// * Sie faellt nicht auf einen Namensvergleich zurueck. Steht ein Slug nicht drin, aendert sich
//   nichts.
//
// QUELLE der Namen: die beiden amtlichen Einteilungen (2013 und 2025), ueber die
// Wikipedia-Gesamtlisten geholt. Die Entscheidung je Zeile ist Handarbeit, siehe Schritt 5.

import { countrySlugFromCode } from "@/lib/slug";

/**
 * `<ISO-Laendercode klein>/<Slug>` — ein Wahlkreisname, der KEIN Ortsname ist.
 *
 * Die Schreibweise ist dieselbe, die `en-city-districts` benutzt, und aus demselben Grund: ein
 * nackter Slug waere nicht eindeutig, „Centre" und „Victoria" gibt es in vielen Laendern.
 */
const ELECTORAL_DISTRICT_KEYS: ReadonlySet<string> = new Set([
  // Toronto — die vierzehn, die am 12.10.2026 indexierbar waren.
  "ca/beaches-east-york", //            Beaches—East York
  "ca/eglinton-lawrence", //            Eglinton—Lawrence (zwei Strassennamen)
  "ca/etobicoke-lakeshore", //          Etobicoke—Lakeshore
  "ca/humber-river-black-creek", //     Humber River—Black Creek (zwei Fluesse)
  "ca/scarborough-agincourt", //        Scarborough—Agincourt
  "ca/scarborough-centre", //           Scarborough Centre
  "ca/scarborough-guildwood", //        Scarborough—Guildwood
  "ca/scarborough-rouge-park", //       Scarborough—Rouge Park
  "ca/scarborough-southwest", //        Scarborough Southwest
  "ca/spadina-fort-york", //            Spadina—Fort York (2013; heute Spadina—Harbourfront)
  "ca/toronto-danforth", //             Toronto—Danforth
  "ca/university-rosedale", //          University—Rosedale (zwei Strassennamen)
  "ca/york-centre", //                  York Centre
  "ca/york-south-weston", //            York South—Weston (der Fall aus dem Vorbericht)
  // Diese vier antworteten schon `noindex, follow` — ueber die Himmelsrichtungsregel, nicht
  // ueber eine Wahlkreisregel. Sie stehen hier, damit sie auch aus dem SITEMAP fallen.
  "ca/don-valley-east",
  "ca/don-valley-north",
  "ca/don-valley-west",
  "ca/scarborough-north",
]);

/** Wie viele Eintraege die Liste fuehrt — fuer den Waechter. */
export const ELECTORAL_DISTRICT_COUNT = ELECTORAL_DISTRICT_KEYS.size;

/** Alle Schluessel, fuer den Waechter und den Sitemap-Filter. */
export function electoralDistrictKeys(): readonly string[] {
  return [...ELECTORAL_DISTRICT_KEYS];
}

/**
 * Ist dieser Ort ein Wahlkreis und kein Ort?
 *
 * Ohne Laendercode ist die Antwort NEIN — nicht „vielleicht". Ein Aufrufer, der den Code nicht
 * hat, soll nichts sperren, sondern den Zustand lassen, wie er ist.
 */
export function isElectoralDistrict(city: { countryCode?: string; slug?: string }): boolean {
  if (!city.countryCode || !city.slug) return false;
  return ELECTORAL_DISTRICT_KEYS.has(`${city.countryCode.toLowerCase()}/${city.slug.toLowerCase()}`);
}

// Fuer den Sitemap-Filter: dort liegen PFADE vor (`/weather/canada/york-south-weston`), nicht
// Ortsobjekte, und der mittlere Abschnitt ist der LAENDER-SLUG, nicht der ISO-Code. Die
// Umrechnung einmal beim ersten Aufruf, nicht je Pfad — der Filter laeuft ueber 25.000 Eintraege.
const pathKeys: Set<string> = new Set();
let pathKeysReady = false;

/** Ist dieser `/weather/<land>/<ort>`-Pfad ein Wahlkreis? Jeder andere Pfad: nein. */
export function isElectoralDistrictPath(path: string): boolean {
  if (!pathKeysReady) {
    for (const k of ELECTORAL_DISTRICT_KEYS) {
      const i = k.indexOf("/");
      pathKeys.add(`/weather/${countrySlugFromCode(k.slice(0, i).toUpperCase())}/${k.slice(i + 1)}`);
    }
    pathKeysReady = true;
  }
  return pathKeys.has(path);
}
