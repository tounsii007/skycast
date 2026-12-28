// SERVER-ONLY — die Live-Zeile und der eigene Absatz der ANSICHTS-Hubs.
//
// Befund vom 18.09.2026, live gemessen: /de/hourly-weather trug 129 Woerter Fliesstext,
// /de/weather-compare 125, /de/rain-nowcast 174 — und von sechzehn geprueften Hubs trugen
// VIERZEHN keinen einzigen Messwert im gecrawlten HTML. Der Text beschrieb ausserdem, was die
// STADTSEITE zeigt („Sie umfasst die naechsten 48 Stunden in Ein-Stunden-Schritten…"), nicht
// diese Seite — dieselbe Bauform, die /pollen und /air-quality hatten.
//
// Dieser Block dreht beides um: er zeigt zwoelf Staedte MIT ihrem aktuellen Wert, verlinkt
// jede in genau diese Ansicht, und schreibt darueber einen Absatz aus eben diesen Zahlen. Der
// Satz „Zwischen Kairo mit 34° und Oslo mit 9° liegen heute 25°" steht auf keiner Stadtseite
// und kann auf keiner stehen — er ist die Auskunft, die nur eine Uebersichtsseite geben kann.
//
// Die Staedtemenge kommt aus `discoveryCitiesFor(view, …)`, ist also je Ansicht eine andere:
// /rain-nowcast und /heat-stress zeigen nicht dieselben zwoelf Staedte und darum auch nicht
// dieselben Saetze. Innerhalb einer Ansicht ist sie stabil (der Crawler sieht dieselbe Liste).
//
// Bewusst NICHT hinter `hidden lg:grid` wie das Verweis-Raster darunter: das hier ist Inhalt,
// kein Verzeichnis — auf dem Telefon soll er lesbar sein.
import Link from "next/link";
import { cityPath, countrySlug } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";
import { discoveryCitiesFor } from "@/lib/seo/discovery-links";
import { LINKABLE_CITIES } from "@/lib/travel-data";
import { inSuggestScope } from "@/lib/seo/suggest-scope";
import { curatedSlug } from "@/lib/seo/curated";
import { stableHash } from "@/lib/seo/stable-hash";
import { viewCityTarget } from "@/lib/seo/internal-links";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";
import { collectionLive } from "@/lib/seo/collection-live";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

/** Zwoelf ist der Kompromiss: genug Streuung, dass die Spanne etwas aussagt, und wenig genug,
 *  dass die Zeile auf 375 px kein Verzeichnis wird. */
const N = 12;

/**
 * ALLE Ansichten, die diesen Block rendern — und damit die Menge, die sich EINE
 * Vorlagentabelle und EINEN Staedtepool teilt.
 *
 * Wozu die Reihenfolge: aus ihr kommt der `slot`, mit dem `pickPhrasing` die Formulierungen
 * REIHUM vergibt statt zu wuerfeln. Bei zwoelf Seiten und zwei bis drei Formulierungen je
 * Aussage geht das exakt auf (6/6 bzw. 4/4/4); gewuerfelt lag der groesste Topf bei 6 von 9
 * gemessenen Ansichten, und zwei Hubs trugen denselben Satz — /flood-risk und /ski-weather
 * sagten am 01.10.2026 beide „… are {delta} apart today".
 *
 * Die Liste ist alphabetisch und eingefroren. NICHT umsortieren, um eine Formulierung zu
 * aendern: das zoege alle zwoelf Seiten mit. Ein Waechter prueft, dass jede `view=`, die im
 * Baum an diesen Block geht, hier steht — eine fehlende faellt auf den Hash zurueck, und das
 * ist genau der Zustand, aus dem wir kommen.
 *
 * `news`, `outdoor` und `records` sind leicht zu uebersehen: sie stehen nicht in einer
 * `app/`-Seite, sondern in NewsHubView, OutdoorHubView und WeatherRecordsHub, die en und intl
 * gemeinsam benutzen.
 */
export const VIEW_PROSE_SLOTS: readonly string[] = Object.freeze([
  "cities", "compare", "flood-risk", "history", "hourly", "longrange",
  "news", "nowcast", "outdoor", "records", "river-weather", "travel",
]);

/**
 * Womit jede Ansicht FUEHRT — ihr eigenes Thema (Familiennamen aus `FACT_FAMILIES`).
 *
 * Der Befund, der das noetig machte: /flood-risk eroeffnete am 01.10.2026 mit „Denver at 29°
 * and London at 13° are 16° apart today" und sagte ueber Hochwasser kein Wort. Die
 * Aussagekraft allein kennt den Gegenstand der Seite nicht — zwoelf Hubs ziehen aus EINEM
 * Faktentopf, und wer am lautesten ist, gewinnt, egal worum es auf der Seite geht.
 *
 * Es ist eine REIHENFOLGE, kein Filter: regnet es heute nirgends, fuehrt /flood-risk eben
 * doch mit der Temperatur, statt zu schweigen. Nur steht sie dann nicht mehr vorn, wenn ein
 * eigener Fakt da ist.
 *
 * Mehrere Familien heissen „in dieser Rangfolge gleich gut" — fuer /travel-weather zaehlt
 * Sonne UND Trockenheit, und welche der beiden heute etwas hergibt, entscheiden die Werte.
 *
 * Fuer die sechs Ansichten, deren Gegenstand WIRKLICH die Temperatur ist (Vergleich,
 * Rueckblick, stuendlich, Langfrist, News, Rekorde), steht hier `temp` — das ist kein
 * Verlegenheitswert. Dass sie trotzdem nicht gleich klingen, besorgt die Reihum-Vergabe der
 * Formulierungen (siehe VIEW_PROSE_SLOTS) und der je Ansicht eigene Staedtepool.
 */
export const VIEW_LEAD_FAMILIES: Readonly<Record<string, readonly string[]>> = Object.freeze({
  "cities": ["geo"],
  "compare": ["temp"],
  "flood-risk": ["rain"],
  "history": ["temp"],
  "hourly": ["temp"],
  "longrange": ["temp"],
  "news": ["temp"],
  "nowcast": ["rain"],
  "outdoor": ["rain", "uv"],
  "records": ["temp"],
  "river-weather": ["rain"],
  "travel": ["uv", "rain"],
});

/**
 * Die Staedte dieser Ansicht, mit Koordinaten — und ZWEI Quellen, weil die erste ausfallen darf.
 *
 * Der erste Entwurf hing allein an `topWorldCities` (Java-Ortsspeicher). Faellt der aus, gibt er
 * eine LEERE Liste zurueck, und der Block verschwand wortlos — genau so ist er beim ersten
 * Durchlauf nie erschienen, waehrend das Verweis-Raster daneben unverdaechtig 24 Staedte zeigte:
 * das fuellt sich still aus der kuratierten Reserve, die keine Koordinaten traegt.
 *
 * Also: bevorzugt der Ortsspeicher (mehr Staedte, nach Einwohnerzahl), sonst die kuratierte
 * Weltliste aus travel-data — statisch, global gestreut, und beim Bauen wie im Betrieb da.
 * Der Startpunkt haengt an der Ansicht, damit /rain-nowcast und /flood-risk nicht dieselben
 * zwoelf Staedte und damit nicht dieselben Saetze zeigen.
 */
/** Die kuratierte Reserve, auf den Betreiberzuschnitt gebracht (26.09.2026,
 *  lib/seo/suggest-scope): Westeuropa, GB, USA, Kanada, Japan — keine chinesischen Ziele. */
// LINKABLE_CITIES: diese Zeile baut Pfade (`curatedSlug(c.name)`) und rendert sie als
// <Link>. Die Aliaszeilen der Vollliste wuerden daraus /weather/portugal/lisbon-sintra
// machen — eine noindex-Seite, verlinkt von fuenfzehn Ansichten in 34 Sprachen.
const SCOPED = LINKABLE_CITIES.filter((c) => inSuggestScope(c.countryCode));

function curatedFallback(view: string, n: number) {
  const start = stableHash(view) % SCOPED.length;
  // SCHRITTWEITE statt am Stueck: die kuratierte Liste ist nach Laendern gruppiert, und zwoelf
  // aufeinanderfolgende Eintraege waren deshalb zwoelf europaeische Staedte — „von Edinburgh im
  // Norden bis Genf im Sueden, 1.082 km" ist auf einer WELT-Ansicht eine armselige Spanne. Eine
  // Primzahl als Schritt laeuft einmal quer durch die ganze Liste, bevor sie sich wiederholt.
  // Die Schrittweite muss TEILERFREMD zur Listenlaenge sein, sonst laeuft sie im Kreis: 17 auf
  // 119 Staedten (= 7 x 17) trifft genau sieben Indizes, und die Zeile hatte statt zwoelf nur
  // sieben Staedte. Also hochzaehlen, bis der groesste gemeinsame Teiler 1 ist.
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  let STEP = 17;
  while (gcd(STEP, SCOPED.length) !== 1) STEP++;
  const out: Array<{ name: string; countryCode: string; lat: number; lon: number; path: string }> = [];
  const perCountry = new Map<string, number>();
  for (let i = 0; i < SCOPED.length && out.length < n; i++) {
    const c = SCOPED[(start + i * STEP) % SCOPED.length];
    if (out.some((o) => o.name === c.name)) continue;
    // Hoechstens zwei je Land: eine Zeile aus zwoelf spanischen Staedten sagt ueber die
    // Spanne der Werte nichts.
    const k = perCountry.get(c.countryCode) ?? 0;
    if (k >= 2) continue;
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

export async function ViewHubLive({
  view,
  lang: langProp,
  total,
}: {
  view: string;
  lang?: string;
  /**
   * Was der Zaehlsatz nennen soll, wenn die zwoelf Chips NICHT die Seite sind.
   *
   * Voreinstellung (weggelassen): die zwoelf selbst — auf einem Ansichts-Hub ist die Zeile die
   * Auswahl, und „12 Städte sind hier versammelt" steht unmittelbar ueber genau zwoelf Namen.
   * Eine Zahl setzt stattdessen die Groesse der Seite: /weather-cities verzeichnet weit mehr.
   * `null` laesst den Satz ganz weg — auf /weather-news (444 Themen) und /weather-records
   * (119 Laender) waere nicht nur die Zahl falsch, sondern die Gattung.
   */
  total?: number | null;
}) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp)
    ? (langProp as PageLang)
    : "en";
  const prefix = lang === "en" ? "" : `/${lang}`;

  // 800 statt 72, dann der Betreiberzuschnitt (Westeuropa, GB, USA, Kanada, Japan; keine
  // chinesischen Ziele — 26.09.2026). Unter den 72 bevoelkerungsreichsten Orten der WELT liegt
  // kaum einer im Zuschnitt, die Zeile waere unter die Schwelle von vier gefallen und der Block
  // waere ganz verschwunden. Dieselbe Zahl und damit derselbe Cache-Eintrag wie in ViewExplore.
  //
  // Der Spannensatz darunter lebt weiter, aber enger: zwoelf Staedte von Vancouver bis Neapel
  // tragen im Winter gut zwanzig Grad Unterschied, "Kairo gegen Oslo" sind es dreissig. Das ist
  // der Preis dieser Entscheidung, und er steht hier, damit ihn niemand fuer einen Fehler haelt.
  const pool = (await topWorldCities(800)).filter(
    (c) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && inSuggestScope(c.countryCode),
  );
  const picked: Array<{ name: string; countryCode: string; lat: number; lon: number; path: string }> =
    pool.length >= N
      ? discoveryCitiesFor(view, pool, N).map((c) => ({
          name: c.name, countryCode: c.countryCode, lat: c.lat, lon: c.lon, path: cityPath(c),
        }))
      : curatedFallback(view, N);
  if (picked.length < 4) return null;

  const live = await collectionLive({
    entries: picked.map((c) => ({ name: localizedCity(c.name, lang, c.countryCode), lat: c.lat, lon: c.lon })),
    lang,
    vertical: "city",
    region: ps(lang, "common.worldwide"),
    seedKey: `view:${view}`,
    total,
    // -1 (Ansicht nicht gelistet) heisst bewusst „kein Platz" und faellt auf den Hash zurueck,
    // statt alle Unbekannten auf Platz 0 zu stapeln. Der Waechter macht das Fehlen rot.
    slot: VIEW_PROSE_SLOTS.indexOf(view) < 0 ? undefined : VIEW_PROSE_SLOTS.indexOf(view),
    prefer: VIEW_LEAD_FAMILIES[view],
  });

  const rows = picked.map((c, i) => ({
    href: `${prefix}${viewCityTarget(view, c.path)}`,
    label: localizedCity(c.name, lang, c.countryCode),
    country: localizedCountry(c.countryCode, lang, countryName(c.countryCode)),
    cc: c.countryCode,
    now: live.chips[i] ?? null,
  }));
  // Alle zwoelf Abrufe tot → nur Namen zeigen waere das, was die Seite vorher schon tat.
  if (!rows.some((r) => r.now)) return null;

  // DIESELBE KARTE WIE "WELTWEIT" AUF DER WETTERSEITE (22.09.2026, SeoWorldStrip): sichtbare
  // Ueberschrift, Flagge, Name, Temperatur fett in Tintenfarbe. Hier stand eine Karte OHNE
  // Ueberschrift (nur aria-label "Bestes Wetter gerade jetzt" — das der Zaehlsatz darunter gar nicht
  // einloest) und Chips mit runder Flaggenmuenze und gedaempfter Zahl hinter einem Mittelpunkt: auf
  // einem Bildschirm drei Formen fuer "Stadt mit Temperatur", neben Uebersicht und Ortsseite.
  const heading = ps(lang, "common.worldwide");
  const headingId = `hub-live-${view}`;
  return (
    <section className="mt-4 rounded-3xl glass p-5" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-sm font-semibold text-ink">{heading}</h2>
      {live.prose && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{live.prose}</p>}
      <ul className="mt-3 flex flex-wrap gap-2">
        {rows.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="chip-icon">
              <Flag code={r.cc} className="-ms-0.5" />
              {r.label}
              {r.now && <span className="tnum font-semibold text-ink">{r.now}</span>}
              {/* Das Land traegt die Flagge visuell; ein Screenreader braucht es ausgeschrieben,
                  sonst sind zwei gleichnamige Staedte nicht auseinanderzuhalten. */}
              <span className="sr-only">{r.country}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
