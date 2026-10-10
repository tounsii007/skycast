import type { Metadata } from "next";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

/**
 * Views taken OUT of the search surface on 16.09.2026 — out of the index, out of the sitemap and out
 * of every crawlable internal link. The pages themselves stay: a visitor who reaches one (menu,
 * bookmark, "my place" button) still gets the full view.
 *
 * WHY. Since 25.08.2026 the property's average position fell from ~14 to 60–75 and Googlebot's crawl
 * from 6–16k to ~1.3k pages a day. The sitemap advertised 346k URLs with 3.4 million hreflang
 * alternates; Google had 391,273 of them under "Discovered – currently not indexed". GSC over the
 * site's whole life (06.08.–14.09.2026), per family, with the sitemap URLs each one cost:
 *
 *   /wind-energy/…            12,061 URLs    0 clicks      1 impression
 *   /soaring-weather/…         1,971 URLs    0 clicks      8 impressions
 *   /forecast-confidence/…     1,971 URLs    0 clicks      9 impressions
 *   /air-quality-history/…     1,971 URLs    0 clicks      0 impressions
 *   /mountain-weather/…       12,061 URLs    1 click     276 impressions
 *
 * against e.g. /fire-weather (12,061 URLs, 60 clicks) or /rain-nowcast (12,061 URLs, 37 clicks).
 * Tens of thousands of template pages nobody searches for are exactly what Google's site-level
 * quality signal discounts, and every fetch of one is a fetch the pages that do rank did not get.
 *
 * Operator decision 16.09.2026 ("Tote Familien raus"). To bring a view back, remove it here — the
 * robots gate, the sitemap and the link builders all read this one set.
 */
/*
 * AM 19.09.2026 DAZUGEKOMMEN, auf Betreiberentscheidung („variants und /climate/*​/future:
 * noindex, follow, raus aus der Sitemap"): die vier Varianten-Familien je Stadt.
 *
 *   /outdoor-weather/<land>/<ort>       13.238 URLs
 *   /faq/<land>/<ort>                   13.238
 *   /weather-history/<land>/<ort>       13.238
 *   /long-range-forecast/<land>/<ort>   13.238
 *
 * Es sind vier weitere Vorlagenseiten hinter einer Vorhersage, bei der die Suche ohnehin selten
 * ankommt — dieselbe Begruendung wie bei den fuenf Familien darueber, und dieselbe Folge: die
 * Seiten bleiben erreichbar, wer sie oeffnet bekommt sie vollstaendig.
 *
 * NICHT hier, obwohl sie auch aus der Sitemap fliegen: /uv-index, /solar-weather, /heat-stress,
 * /fire-weather, /farming-weather, /rain-nowcast, /air-quality und /surf-weather. Die bleiben
 * INDEXIERBAR und verlinkt — sie werden nur nicht mehr beworben. Der Unterschied ist der ganze
 * Punkt, und er steht in lib/seo/search-surface.ts.
 */
/*
 * WO DAS noindex JEDER FAMILIE ENTSTEHT — drei Wege, nicht einer (nachverfolgt 10.10.2026).
 *
 * Diese Liste sagt, WAS stillgelegt ist, und sagte bisher nicht, WO das wirkt. Am 09.10.2026
 * wurde an lebenden Seiten gemessen, dass acht per-Ort-Vertikalen fuer jeden Ort der Welt
 * `noindex, follow` tragen — auch fuer Moskau und Muenchen —, und die naheliegende Vermutung war
 * ein Verdrahtungsfehler: das `hasData`-Argument von `cityDataRobotsLang` sei fuer sie immer
 * falsch. Sie war falsch. Es ist genau diese Entscheidung hier, nur auf drei Wegen durchgesetzt:
 *
 *   retireMetadata()    outdoor · faq · history · longrange — in der gemeinsamen Komponente
 *                       (components/seo/*View.tsx), die (en)- und (intl)-Wurzel beide benutzen.
 *                       ACHTUNG: die Aufrufer berechnen `robots` dort WEITER ueber
 *                       cityDataRobotsLang, weil der hreflang-Zweig daran haengt — die Huelle
 *                       wirft das Ergebnis danach weg. Das Datentor entscheidet dort also
 *                       nichts, und wer es anfasst, hat nichts geaendert.
 *   RETIRED_ROBOTS      mountain · windenergy — Ternaer am Seitenrand, in (en) UND (intl)
 *                       je einmal, vor dem Datenabruf. Es gibt keine gemeinsame Komponente.
 *   microNicheRobots()  soaring · confidence · air-history — das Tor in robots.ts antwortet
 *                       selbst RETIRED_ROBOTS, sobald alle drei MICRO_NICHE_VIEWS hier stehen.
 *
 * Festgeschrieben in retired-views.test.ts: wer eine Familie hier laesst, aber ihren Weg beim
 * Umbau verliert, macht sie still wieder indexierbar — gegen diese Entscheidung, und ohne dass
 * die Liste anders aussieht.
 *
 * ── UND EINE UNGLEICHE BEWEISLAGE, die beim Reaktivieren zaehlt ───────────────────────────────
 *
 * Die FUENF vom 16.09. tragen oben ihre eigenen GSC-Zahlen: 0 bis 276 Impressionen auf 1.971 bis
 * 12.061 URLs. Das ist gemessene Nullnachfrage.
 *
 * Die VIER vom 19.09. tragen keine. Ihre Begruendung ist die Analogie („dieselbe Begruendung wie
 * bei den fuenf Familien darueber"), und fuer zwei von ihnen widerspricht die spaetere
 * Keyword-Messung dieser Analogie:
 *
 *   • `long-range-forecast` — «погода в <городе> на месяц» steht auf Google Trends Russland bei
 *     67,0 und damit UEBER «на неделю» (63,9) und «сегодня» (62,0). Gismeteo rankt mit genau
 *     diesem Titel. Dasselbe Horizontwort traegt die TR-Messung (`30 günlük` in 94 von 285
 *     Orten die erste Fortsetzung) und die PL-Messung (`długoterminowa`, Medianrang 2).
 *   • `weather-history` — «погода в <городе> в октябре» mit Jahreszahl ist die gemessene Form;
 *     im italienischen Markt «meteo ieri» 54,9 gegen «storico meteo» 29,4.
 *
 * Das macht die Stilllegung nicht falsch — im Gegenteil, das Crawl-Budget, gegen das sie
 * entschieden wurde, ist seither ENGER geworden. Die Zahl 78.780 (02.10.2026), die weiter unten
 * im Haus herumgereicht wird, ist veraltet: GSC am 09.10.2026 nennt 137.961 URLs unter
 * „Gefunden - zurzeit nicht indexiert", also +75 % in sieben Tagen, bei ~3.000 Entdeckungs-
 * Abrufen am Tag gegen ein Wachstum von ~8.450/Tag. Die Schlange wird dreimal so schnell
 * laenger, wie sie abgearbeitet wird. Es macht die Stilllegung nur zu einer Entscheidung, deren
 * Grundlage fuer diese zwei Familien NICHT gemessen wurde.
 *
 * WER SIE REAKTIVIERT, muss wissen, dass die Schranke dieser Familien nicht der Hebel ist. Fuer
 * `long-range-forecast` durchgerechnet (10.10.2026, Korpus nearby-pool, geprueft an den zwei
 * Ankerwerten oben: 1.969 Orte ab 300k gegen gemessene 1.971, 12.234 ab 50k gegen 12.061):
 *
 *   wie sie heute verdrahtet ist    12.234 EN + 46.085 Zwillinge = 58.319 Seiten
 *   eigene Schranke 200k            3.021 EN + 40.098           = 43.119
 *   eigene Schranke 500k            1.177 EN + 38.841           = 40.018
 *
 * Die Schranke anzuheben bringt also fast nichts, weil 38.841 Seiten aus der 500k-FREMDsprachen-
 * stufe von cityDataRobotsLang kommen: jeder Ort ab 500.000 ist in ALLEN 33 Sprachen
 * indexierbar. Der wirksame Hebel ist diese Stufe, nicht die Schranke:
 *
 *   nur EN + Sprache VOR ORT, 50k    12.234 + 8.081 = 20.315
 *   nur EN + Sprache VOR ORT, 100k    6.130 + 4.179 = 10.309
 *   nur /ru/, EN bleibt stillgelegt   491 (ab 50k) · 254 (ab 100k) · 124 (ab 200k)
 *
 * Die letzte Zeile ist die, die die gemessene russische Nachfrage bedient, ohne das Crawl-Budget
 * der Domain anzufassen: 254 Seiten sind 0,2 % des Rueckstands von 137.961. Eine Reaktivierung
 * ist eine Betreiberentscheidung, keine Textaenderung.
 */
export const RETIRED_VIEWS = new Set([
  "windenergy", "soaring", "confidence", "air-history", "mountain",
  "outdoor", "faq", "history", "longrange",
]);

/** URL segment → view key, for the callers that only know the path. */
export const RETIRED_SEGMENTS: Record<string, string> = {
  "wind-energy": "windenergy",
  "soaring-weather": "soaring",
  "forecast-confidence": "confidence",
  "air-quality-history": "air-history",
  "mountain-weather": "mountain",
  "outdoor-weather": "outdoor",
  faq: "faq",
  "weather-history": "history",
  "long-range-forecast": "longrange",
};

export function isRetiredView(view: string): boolean {
  return RETIRED_VIEWS.has(view);
}

/** True for any path under a retired view's segment, with or without a language prefix. */
export function isRetiredPath(path: string): boolean {
  const segs = path.split("/").filter(Boolean);
  // Gegen die LISTE der Sprachen, nicht gegen ein Muster. Seit „faq" ein Ruhestandssegment ist,
  // haette `[a-z]{2,3}` es fuer einen Sprachcode gehalten und /faq/china/shanghai als „china"
  // gelesen — die Familie waere durch das eigene Sieb gefallen.
  const first = segs.length > 1 && segs[0] && (SEO_LANGS as readonly string[]).includes(segs[0]) ? segs[1] : segs[0];
  return !!first && first in RETIRED_SEGMENTS;
}

export const RETIRED_ROBOTS: NonNullable<Metadata["robots"]> = { index: false, follow: true };

/**
 * Apply retirement to a page's finished metadata: noindex,follow and no hreflang cluster (an
 * alternate set on a noindex page is a crawl invitation for 34 more noindex URLs). The canonical
 * stays, so the URL still consolidates onto itself.
 */
export function retireMetadata(meta: Metadata): Metadata {
  const canonical = meta.alternates?.canonical;
  return { ...meta, robots: RETIRED_ROBOTS, alternates: canonical ? { canonical } : undefined };
}
