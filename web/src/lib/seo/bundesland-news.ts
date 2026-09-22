// Per-region live weather-news topics (storm + heat rankings scoped to a subnational region).
//
// These extend the national /weather-news model (storm-germany, heatwave-europe) down to individual
// regions: each topic renders a live ranking of that region's cities — by wind for `storm`, by
// temperature for `heat` — resolved via citiesInRegion(country, regionSlug, …). The page-level index
// gate (≥5 cities with data) still applies, so a thin region (e.g. the Berlin city-state) degrades to
// noindex,follow automatically.
//
// COVERAGE: all 16 German federal states (country "DE") + the largest/best-known Dutch provinces
// (country "NL") + the largest US states (country "US") + the largest Canadian provinces (country
// "CA") + a growing set of whole-country heat rankings for hot countries (wholeCountry): the MENA
// belt Tunisia/Morocco/Algeria/Egypt + the Gulf Qatar/Kuwait/Saudi Arabia/Bahrain/UAE/Oman/Iraq, and
// the hot European countries Italy/Spain/Portugal/France/Greece/Croatia/Switzerland/Luxembourg (plus
// the Liechtenstein micro-state, not sitemapped).
//
// SELF-CONTAINED COPY: unlike the national topics (which route through ps()/NEWS_TOPICS_LOCALES and
// the client NEWS_I18N table), every region topic carries its own copy right here — one source of
// truth for both the server metadata/JSON-LD and the client hero. Copy is authored in each region's
// native language(s) + English: German states en+de, Dutch provinces en+nl+de, US states en,
// Canadian provinces en+fr (officially bilingual), Tunisia en+ar+fr+de. Each region is worded
// DIFFERENTLY on purpose (own lead sentence, own region flavour), not a name-swap template. A
// language a topic does NOT author falls back to the English copy and canonicalises onto the EN URL.
//
// This module is intentionally free of `server-only` and of any server import, so the client hero
// (NewsHeader) can read the same copy the server component uses.

import type { NewsMetric } from "./news-metrics";
import { WHOLE_COUNTRY_EXTRA } from "./bundesland-news-extra-locales";
import { clampTitle } from "./title-clamp";
import { clampMeta } from "./meta-description";
import { frInterpolate } from "./fr-liaison";

export type BundeslandKind =
  | "heat" | "storm" | "aqi" | "cold" | "rain" | "snow" | "uv" | "pollen" | "mugginess" | "warmNight" | "feels"
  | "sea" | "sun" | "fire" | "drought" | "windChill" | "frost" | "fog" | "dust";

/** Maps a topic's kind to the NewsMetric that drives its ranking direction, value format, colour band
 *  and alarm threshold (news-metrics.ts). "storm" ranks wind; every other kind is its own metric. */
export const BUNDESLAND_METRIC: Record<BundeslandKind, NewsMetric> = {
  heat: "heat", cold: "cold", storm: "wind", aqi: "aqi", rain: "rain", snow: "snow",
  uv: "uv", pollen: "pollen", mugginess: "mugginess", warmNight: "warmNight", feels: "feels",
  sea: "sea", sun: "sun", fire: "fire", drought: "drought", windChill: "windChill", frost: "frost", fog: "fog",
  // Desert-dust concentration (CAMS), not total PM10 — the same metric the Europe-wide Saharan-dust
  // topic ranks on, and what the Harmattan and the Saharan dust storms are actually made of.
  dust: "dust",
};

/** Locales a topic may author natively; every other language falls back to `en`. German states ship
 *  en+de, Dutch provinces en+nl+de, US states en, Canadian provinces en+fr; the MENA whole-country
 *  rankings en+ar (Morocco & Algeria also +fr); and the European countries their own tongue(s): Italy
 *  en+it, Spain en+es, Portugal en+pt, France en+fr, Greece en+el, Croatia en+hr, Luxembourg en+fr+de,
 *  Switzerland en+de+fr+it, Liechtenstein en+de. `en` is always present (canonical + inline fallback). */
// All content locales (en-US reuses en). The whole-country l10n batches added translations
// for far more languages than the original 10, so a topic's `copy` may key any of these; the
// type is a Partial<Record<…>> (see `copy` below), so listing a language never requires content.
export type BundeslandLang =
  | "en" | "de" | "nl" | "fr" | "ar" | "it" | "es" | "pt" | "el" | "hr"
  | "da" | "fa" | "fi" | "is" | "ja" | "nb" | "ru" | "sv" | "tr" | "zh"
  | "pl" | "uk" | "ro" | "cs" | "sk" | "hu" | "sl" | "lt" | "lv" | "et" | "ca" | "ko" | "vi" | "bg";

export interface BundeslandLead {
  city?: string;
  value?: number;
  count?: number;
}

export interface BundeslandCopy {
  /** Visible H1 + hero title. */
  title: string;
  /** Short label for sibling-link chips + the OG card. */
  label: string;
  metaTitle: string;
  metaDesc: string;
  /** Lead paragraph — the distinctly-worded blurb. Returns the "empty" variant when no winner. */
  lead: (d: BundeslandLead) => string;
}

export interface BundeslandTopic {
  /** URL slug, e.g. "storm-hessen" or "storm-noord-holland". */
  slug: string;
  kind: BundeslandKind;
  /** ISO-2 country the region belongs to (drives citiesInRegion + city links). Defaults to "DE". */
  country?:
    | "DE" | "NL" | "US" | "CA"
    | "TN" | "QA" | "KW" | "SA" | "BH" | "MA" | "EG" | "AE" | "OM" | "IQ" | "DZ"
    | "IT" | "ES" | "PT" | "LU" | "FR" | "GR" | "HR" | "CH" | "LI" | "GB" | "IE" | "DK" | "MT" | "RU" | "TR"
    | "ZA" | "NA" | "BW" | "ZW"
    | "BR" | "AR" | "PE" | "MX"
    | "AU" | "JP" | "IN" | "CN" | "SE" | "NO" | "FI" | "IS" | "KZ" | "ID" | "PH" | "AT" | "PK" | "TH" | "IR" | "NZ" | "CL"
    | "PL" | "UA" | "RO" | "CZ" | "BE" | "HU" | "SK" | "BG" | "RS" | "SI" | "LT" | "LV" | "EE" | "BA" | "CY" | "AL" | "MK" | "BY" | "MD"
    | "KR" | "VN" | "MY" | "SG" | "TW" | "HK" | "BD" | "LK" | "NP" | "MN" | "MM" | "KH" | "UZ" | "AF"
    | "NG" | "KE" | "ET" | "GH" | "TZ" | "UG" | "SN" | "CI" | "CM" | "AO" | "MZ" | "ZM" | "SD" | "LY"
    | "IL" | "JO" | "LB" | "SY"
    | "CO" | "VE" | "EC" | "BO" | "UY" | "PY" | "CR" | "PA" | "GT" | "CU" | "DO" | "JM" | "HN";
  /** When true the ranking spans the WHOLE country (topCitiesOf) instead of one admin1 region —
   *  for a country-level topic like Tunisia. `regionSlug` is then unused. */
  wholeCountry?: boolean;
  /** admin1 region_slug for citiesInRegion(country, …). The place store keys admin1 regions by their
   *  ENGLISH GeoNames name (e.g. "Saxony", "North Holland"), so this is slugify(English). */
  regionSlug: string;
  /** Fallback region_slug tried when `regionSlug` yields no cities — the slugified NATIVE name
   *  (e.g. "sachsen", "noord-holland"). Guards against a store that keyed a region by its native
   *  name instead of the English one, so the ranking self-corrects without a code change. */
  regionSlugAlt?: string;
  /** English region name (breadcrumb/label building, debugging). */
  regionEn: string;
  /** Whether to advertise the URL in the XML sitemap. False for a region expected to stay below the
   *  ≥5-city index gate (city-states) — the page still exists and self-heals to indexable if it
   *  ever clears the gate, we just don't advertise a known-thin URL. */
  inSitemap: boolean;
  /** Per-locale copy. `en` is mandatory (canonical + fallback); de/nl are optional per topic. */
  copy: { en: BundeslandCopy } & Partial<Record<BundeslandLang, BundeslandCopy>>;
}

const round = (n: number) => Math.round(n);

// ── Copy ─────────────────────────────────────────────────────────────────────
// Each entry's `lead` reads differently from its neighbours (per the brief): different opener,
// different regional geography, different rhythm — so no two Bundesländer sound alike.

export const BUNDESLAND_TOPICS: BundeslandTopic[] = [
  // ── Hessen ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-hessen",
    kind: "storm",
    regionSlug: "hesse",
    regionSlugAlt: "hessen",
    regionEn: "Hesse",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Hessen – Wind & Regen live",
        label: "Sturm in Hessen",
        metaTitle: "Sturm in Hessen – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Hessen: die windigsten Städte von der Rhein-Main-Ebene bis Nordhessen, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Hessen weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Von der Rhein-Main-Ebene bis nach Nordhessen zeigt dieses Live-Ranking die ${d.count} windigsten Städte des Landes, jede Stunde neu sortiert.`
          : "Wie stürmisch ist es zwischen Frankfurt, Kassel und dem Rheingau? Dieses Live-Ranking sortiert Hessens Städte nach Windgeschwindigkeit – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Hesse — Live Wind & Rain",
        label: "Storms in Hesse",
        metaTitle: "Storms in Hesse — the windiest cities live",
        metaDesc: "Live wind ranking for Hesse: the windiest cities from the Rhine-Main plain up to northern Hesse, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Right now the windiest city in Hesse is ${d.city} at ${round(d.value!)} km/h. From the Rhine-Main plain up to northern Hesse, this live ranking tracks the state's ${d.count} windiest cities, re-sorted every hour.`
          : "How stormy is it across Hesse right now? This live ranking sorts Frankfurt, Wiesbaden, Kassel and more by wind speed as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-hessen",
    kind: "heat",
    regionSlug: "hesse",
    regionSlugAlt: "hessen",
    regionEn: "Hesse",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Hessen – Live-Temperaturen",
        label: "Hitze in Hessen",
        metaTitle: "Hitze in Hessen – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Hessen: die heißesten Städte im Rhein-Main-Gebiet und darüber hinaus, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Hessen zurzeit in ${d.city} mit ${round(d.value!)} °C. Ob im Rhein-Main-Kessel oder im Nordhessischen Bergland – hier stehen die ${d.count} wärmsten Städte des Landes, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Hessen? Sobald Messwerte vorliegen, sortiert dieses Live-Ranking Frankfurt, Wiesbaden, Kassel & Co. nach Temperatur.",
      },
      en: {
        title: "Heatwave in Hesse — Live Temperatures",
        label: "Heatwave in Hesse",
        metaTitle: "Heatwave in Hesse — the hottest cities live",
        metaDesc: "Live heat ranking for Hesse: the hottest cities across the Rhine-Main region and beyond, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Hesse right now is ${d.city} at ${round(d.value!)} °C. From the Rhine-Main basin to the northern uplands, here are the state's ${d.count} warmest cities, updated hourly.`
          : "Where is the heat building across Hesse? Once readings arrive, this live ranking orders Frankfurt, Wiesbaden, Kassel and more by temperature.",
      },
    },
  },
  // ── Bayern ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-bayern",
    kind: "storm",
    regionSlug: "bavaria",
    regionSlugAlt: "bayern",
    regionEn: "Bavaria",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Bayern – Wind & Regen live",
        label: "Sturm in Bayern",
        metaTitle: "Sturm in Bayern – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Bayern: die stürmischsten Städte vom Alpenrand bis nach Franken, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Bayerns windigste Stadt ist im Moment ${d.city} mit ${round(d.value!)} km/h. Vom Alpenrand bis nach Franken führt dieses Live-Ranking die ${d.count} stürmischsten Orte des Freistaats – stündlich neu berechnet.`
          : "Föhnsturm am Alpenrand oder ruhige Donauebene? Dieses Live-Ranking reiht Bayerns Städte nach Wind – sobald wieder Daten hereinkommen.",
      },
      en: {
        title: "Storms in Bavaria — Live Wind & Rain",
        label: "Storms in Bavaria",
        metaTitle: "Storms in Bavaria — the windiest cities live",
        metaDesc: "Live wind ranking for Bavaria: the stormiest cities from the Alpine foothills to Franconia, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Bavaria's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Alpine foothills to Franconia, this live ranking lists the ${d.count} stormiest places in the Free State, recalculated hourly.`
          : "Föhn gusts by the Alps or a calm Danube plain? This live ranking lines up Bavaria's cities by wind as soon as data returns.",
      },
    },
  },
  {
    slug: "heatwave-bayern",
    kind: "heat",
    regionSlug: "bavaria",
    regionSlugAlt: "bayern",
    regionEn: "Bavaria",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Bayern – Live-Temperaturen",
        label: "Hitze in Bayern",
        metaTitle: "Hitze in Bayern – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Bayern: die heißesten Städte zwischen Alpenvorland, Donautal und Mainfranken, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Im Freistaat glüht derzeit ${d.city} am stärksten: ${round(d.value!)} °C. Zwischen Alpenvorland, Donautal und Mainfranken zeigt dieses Live-Ranking die ${d.count} heißesten Städte Bayerns, jede Stunde aktualisiert.`
          : "Wo wird es in Bayern am heißesten – im Maintal oder im Donauraum? Dieses Live-Ranking sortiert die Städte des Freistaats nach Temperatur, sobald Messwerte da sind.",
      },
      en: {
        title: "Heatwave in Bavaria — Live Temperatures",
        label: "Heatwave in Bavaria",
        metaTitle: "Heatwave in Bavaria — the hottest cities live",
        metaDesc: "Live heat ranking for Bavaria: the hottest cities across the Alpine foreland, the Danube valley and Franconia, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Bavaria right now is ${d.city} at ${round(d.value!)} °C. Across the Alpine foreland, the Danube valley and Franconia, this live ranking shows the ${d.count} warmest places in the Free State, refreshed hourly.`
          : "Where does Bavaria get hottest — the Main valley or the Danube plain? This live ranking sorts the Free State's cities by temperature once readings arrive.",
      },
    },
  },
  // ── Berlin (city-state; typically below the index gate) ──────────────────────
  {
    slug: "storm-berlin",
    kind: "storm",
    regionSlug: "state-of-berlin",
    regionSlugAlt: "berlin",
    regionEn: "Berlin",
    inSitemap: false,
    copy: {
      de: {
        title: "Sturm in Berlin – Wind & Regen live",
        label: "Sturm in Berlin",
        metaTitle: "Sturm in Berlin – Wind & Regen live",
        metaDesc: "Live-Wind-Überblick für die Hauptstadtregion Berlin: aktuelle Windgeschwindigkeiten, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In und um Berlin liegt ${d.city} beim Wind vorn – ${round(d.value!)} km/h. Dieses Live-Ranking behält die ${d.count} windigsten Messpunkte der Hauptstadtregion im Blick, stündlich aktualisiert.`
          : "Wie böig ist es gerade in der Hauptstadt? Dieses Live-Ranking verfolgt den Wind in Berlin und aktualisiert sich stündlich, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Berlin — Live Wind & Rain",
        label: "Storms in Berlin",
        metaTitle: "Storms in Berlin — Live Wind & Rain",
        metaDesc: "Live wind overview for the Berlin capital region: current wind speeds, updated hourly.",
        lead: (d) => d.city
          ? `In and around Berlin, ${d.city} leads for wind right now at ${round(d.value!)} km/h. This live ranking keeps an eye on the ${d.count} windiest points across the capital region, updated hourly.`
          : "How gusty is it in the capital right now? This live ranking follows the wind across Berlin and refreshes hourly once readings are in.",
      },
    },
  },
  {
    slug: "heatwave-berlin",
    kind: "heat",
    regionSlug: "state-of-berlin",
    regionSlugAlt: "berlin",
    regionEn: "Berlin",
    inSitemap: false,
    copy: {
      de: {
        title: "Hitze in Berlin – Live-Temperaturen",
        label: "Hitze in Berlin",
        metaTitle: "Hitze in Berlin – Live-Temperaturen",
        metaDesc: "Live-Temperaturen für die Hauptstadtregion Berlin: wie stark sich der Stadtkessel aufheizt, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Hauptstadtregion ist es derzeit in ${d.city} am heißesten: ${round(d.value!)} °C. Dieses Live-Ranking hält die ${d.count} wärmsten Messpunkte rund um Berlin fest, Stunde für Stunde.`
          : "Wie stark heizt sich der Berliner Stadtkessel auf? Dieses Live-Ranking zeigt die Temperaturen der Hauptstadtregion, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Berlin — Live Temperatures",
        label: "Heatwave in Berlin",
        metaTitle: "Heatwave in Berlin — Live Temperatures",
        metaDesc: "Live temperatures for the Berlin capital region: how much the urban core is heating up, updated hourly.",
        lead: (d) => d.city
          ? `Across the capital region, ${d.city} is hottest right now at ${round(d.value!)} °C. This live ranking tracks the ${d.count} warmest points around Berlin, hour by hour.`
          : "How much is Berlin's urban core heating up? This live ranking shows temperatures across the capital region as soon as readings arrive.",
      },
    },
  },
  // ── Nordrhein-Westfalen ──────────────────────────────────────────────────────
  {
    slug: "storm-nrw",
    kind: "storm",
    regionSlug: "north-rhine-westphalia",
    regionSlugAlt: "nordrhein-westfalen",
    regionEn: "North Rhine-Westphalia",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in NRW – Wind & Regen live",
        label: "Sturm in NRW",
        metaTitle: "Sturm in Nordrhein-Westfalen – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Nordrhein-Westfalen: die windigsten Städte vom Rheinland übers Ruhrgebiet bis Westfalen, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Nordrhein-Westfalen pfeift der Wind aktuell in ${d.city} am heftigsten – ${round(d.value!)} km/h. Vom Rheinland übers Ruhrgebiet bis nach Westfalen listet dieses Live-Ranking die ${d.count} windigsten Städte, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Rhein, Ruhr und Weser? Dieses Live-Ranking ordnet die Städte von NRW nach Windgeschwindigkeit – sobald wieder Daten vorliegen.",
      },
      en: {
        title: "Storms in North Rhine-Westphalia — Live Wind & Rain",
        label: "Storms in NRW",
        metaTitle: "Storms in North Rhine-Westphalia — the windiest cities live",
        metaDesc: "Live wind ranking for North Rhine-Westphalia: the windiest cities from the Rhineland through the Ruhr to Westphalia, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `In North Rhine-Westphalia the wind is strongest right now in ${d.city} at ${round(d.value!)} km/h. From the Rhineland through the Ruhr to Westphalia, this live ranking lists the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the Rhine, the Ruhr and the Weser? This live ranking orders NRW's cities by wind speed as soon as data returns.",
      },
    },
  },
  {
    slug: "heatwave-nrw",
    kind: "heat",
    regionSlug: "north-rhine-westphalia",
    regionSlugAlt: "nordrhein-westfalen",
    regionEn: "North Rhine-Westphalia",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in NRW – Live-Temperaturen",
        label: "Hitze in NRW",
        metaTitle: "Hitze in Nordrhein-Westfalen – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Nordrhein-Westfalen: die heißesten Städte von der Kölner Bucht übers Ruhrgebiet bis ins Münsterland, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am wärmsten ist es in NRW gerade in ${d.city} mit ${round(d.value!)} °C. Ob Kölner Bucht, Ruhrgebiet oder Münsterland – dieses Live-Ranking führt die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Nordrhein-Westfalen? Dieses Live-Ranking sortiert Köln, Düsseldorf, Dortmund & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in North Rhine-Westphalia — Live Temperatures",
        label: "Heatwave in NRW",
        metaTitle: "Heatwave in North Rhine-Westphalia — the hottest cities live",
        metaDesc: "Live heat ranking for North Rhine-Westphalia: the hottest cities from the Cologne Bay through the Ruhr to Münsterland, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in NRW right now is ${d.city} at ${round(d.value!)} °C. Whether the Cologne Bay, the Ruhr area or Münsterland, this live ranking leads with the state's ${d.count} hottest cities, updated hourly.`
          : "Where is the heat pooling in North Rhine-Westphalia? This live ranking sorts Cologne, Düsseldorf, Dortmund and more by temperature once readings arrive.",
      },
    },
  },
  // ── Baden-Württemberg ────────────────────────────────────────────────────────
  {
    slug: "storm-baden-wuerttemberg",
    kind: "storm",
    regionSlug: "baden-wurttemberg",
    regionSlugAlt: "baden-wuerttemberg",
    regionEn: "Baden-Württemberg",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Baden-Württemberg – Wind & Regen live",
        label: "Baden-Württemberg",
        metaTitle: "Sturm in Baden-Württemberg – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Baden-Württemberg: die windigsten Städte vom Oberrheingraben über den Schwarzwald bis zum Bodensee, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am kräftigsten bläst der Wind in Baden-Württemberg gerade in ${d.city} – ${round(d.value!)} km/h. Vom Oberrheingraben über den Schwarzwald bis zum Bodensee führt dieses Live-Ranking die ${d.count} windigsten Städte des Landes, stündlich neu sortiert.`
          : "Wie stürmisch ist es zwischen Schwarzwald, Schwäbischer Alb und Bodensee? Dieses Live-Ranking ordnet Stuttgart, Karlsruhe, Freiburg & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Baden-Württemberg — Live Wind & Rain",
        label: "Baden-Württemberg",
        metaTitle: "Storms in Baden-Württemberg — the windiest cities live",
        metaDesc: "Live wind ranking for Baden-Württemberg: the windiest cities from the Upper Rhine plain across the Black Forest to Lake Constance, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `The wind is blowing hardest in Baden-Württemberg right now in ${d.city} at ${round(d.value!)} km/h. From the Upper Rhine plain across the Black Forest to Lake Constance, this live ranking leads with the state's ${d.count} windiest cities, re-sorted hourly.`
          : "How stormy is it between the Black Forest, the Swabian Jura and Lake Constance? This live ranking orders Stuttgart, Karlsruhe, Freiburg and more by wind once readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-baden-wuerttemberg",
    kind: "heat",
    regionSlug: "baden-wurttemberg",
    regionSlugAlt: "baden-wuerttemberg",
    regionEn: "Baden-Württemberg",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Baden-Württemberg – Live-Temperaturen",
        label: "Baden-Württemberg",
        metaTitle: "Hitze in Baden-Württemberg – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Baden-Württemberg: die heißesten Städte im Oberrheingraben – Deutschlands Wärmepol – und darüber hinaus, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten wird es in Baden-Württemberg zurzeit in ${d.city} mit ${round(d.value!)} °C. Der Oberrheingraben zählt zu den wärmsten Ecken Deutschlands – hier stehen die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Baden-Württemberg – im Oberrheingraben oder im Neckartal? Dieses Live-Ranking sortiert Stuttgart, Mannheim, Freiburg & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Baden-Württemberg — Live Temperatures",
        label: "Baden-Württemberg",
        metaTitle: "Heatwave in Baden-Württemberg — the hottest cities live",
        metaDesc: "Live heat ranking for Baden-Württemberg: the hottest cities in the Upper Rhine plain — among Germany's warmest corners — and beyond, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Baden-Württemberg right now is ${d.city} at ${round(d.value!)} °C. The Upper Rhine plain is one of Germany's warmest corners — here are the state's ${d.count} hottest cities, updated hourly.`
          : "Where is the heat building in Baden-Württemberg — the Upper Rhine or the Neckar valley? This live ranking sorts Stuttgart, Mannheim, Freiburg and more by temperature once readings arrive.",
      },
    },
  },
  // ── Brandenburg ──────────────────────────────────────────────────────────────
  {
    slug: "storm-brandenburg",
    kind: "storm",
    regionSlug: "brandenburg",
    regionEn: "Brandenburg",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Brandenburg – Wind & Regen live",
        label: "Brandenburg",
        metaTitle: "Sturm in Brandenburg – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Brandenburg: die windigsten Städte rund um die Hauptstadt, vom Havelland bis in die Lausitz, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Rund um die Hauptstadt liegt in Brandenburg aktuell ${d.city} beim Wind vorn – ${round(d.value!)} km/h. Vom Havelland über den Spreewald bis in die Lausitz führt dieses Live-Ranking die ${d.count} windigsten Städte der Mark, stündlich sortiert.`
          : "Wie stürmisch ist es in der Mark Brandenburg? Dieses Live-Ranking ordnet Potsdam, Cottbus & Co. nach Windgeschwindigkeit – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Brandenburg — Live Wind & Rain",
        label: "Brandenburg",
        metaTitle: "Storms in Brandenburg — the windiest cities live",
        metaDesc: "Live wind ranking for Brandenburg: the windiest cities around the capital, from the Havelland to Lusatia, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Around the capital, Brandenburg's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Havelland through the Spreewald to Lusatia, this live ranking leads with the ${d.count} windiest cities of the Mark, sorted hourly.`
          : "How stormy is it across the Mark of Brandenburg? This live ranking orders Potsdam, Cottbus and more by wind speed as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-brandenburg",
    kind: "heat",
    regionSlug: "brandenburg",
    regionEn: "Brandenburg",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Brandenburg – Live-Temperaturen",
        label: "Brandenburg",
        metaTitle: "Hitze in Brandenburg – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Brandenburg: die heißesten Städte der Mark, von der Seenlandschaft bis in die Lausitz, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Mark Brandenburg glüht derzeit ${d.city} am stärksten: ${round(d.value!)} °C. Zwischen sandigen Kiefernwäldern und Seenlandschaft zeigt dieses Live-Ranking die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo wird es in Brandenburg am heißesten? Dieses Live-Ranking sortiert Potsdam, Cottbus & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Brandenburg — Live Temperatures",
        label: "Brandenburg",
        metaTitle: "Heatwave in Brandenburg — the hottest cities live",
        metaDesc: "Live heat ranking for Brandenburg: the hottest cities of the Mark, from the lake country to Lusatia, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `In the Mark of Brandenburg, ${d.city} is hottest right now at ${round(d.value!)} °C. Between sandy pine forests and lake country, this live ranking shows the state's ${d.count} hottest cities, updated hourly.`
          : "Where does Brandenburg get hottest? This live ranking sorts Potsdam, Cottbus and more by temperature once readings arrive.",
      },
    },
  },
  // ── Bremen (city-state; typically below the index gate) ──────────────────────
  {
    slug: "storm-bremen",
    kind: "storm",
    regionSlug: "bremen",
    regionEn: "Bremen",
    inSitemap: false,
    copy: {
      de: {
        title: "Sturm in Bremen – Wind & Regen live",
        label: "Bremen",
        metaTitle: "Sturm in Bremen – Wind & Regen live",
        metaDesc: "Live-Wind-Überblick für das Land Bremen: aktuelle Windgeschwindigkeiten in Bremen und Bremerhaven, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Hansestadt-Region Bremen misst ${d.city} gerade die stärksten Böen – ${round(d.value!)} km/h. Dieses Live-Ranking behält die ${d.count} windigsten Messpunkte an der Weser im Blick, stündlich aktualisiert.`
          : "Wie kräftig weht die Nordseeluft über Bremen und Bremerhaven? Dieses Live-Ranking verfolgt den Wind an der Weser und aktualisiert sich stündlich, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Bremen — Live Wind & Rain",
        label: "Bremen",
        metaTitle: "Storms in Bremen — Live Wind & Rain",
        metaDesc: "Live wind overview for the State of Bremen: current wind speeds in Bremen and Bremerhaven, updated hourly.",
        lead: (d) => d.city
          ? `In the Bremen city-state, ${d.city} is recording the strongest gusts right now at ${round(d.value!)} km/h. This live ranking watches the ${d.count} windiest points along the Weser, updated hourly.`
          : "How hard is the North Sea air blowing over Bremen and Bremerhaven? This live ranking follows the wind along the Weser and refreshes hourly once readings are in.",
      },
    },
  },
  {
    slug: "heatwave-bremen",
    kind: "heat",
    regionSlug: "bremen",
    regionEn: "Bremen",
    inSitemap: false,
    copy: {
      de: {
        title: "Hitze in Bremen – Live-Temperaturen",
        label: "Bremen",
        metaTitle: "Hitze in Bremen – Live-Temperaturen",
        metaDesc: "Live-Temperaturen für das Land Bremen: wie warm es in Bremen und Bremerhaven an der Weser wird, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Hansestadt-Region Bremen ist es zurzeit in ${d.city} am wärmsten: ${round(d.value!)} °C. Dieses Live-Ranking hält die ${d.count} wärmsten Messpunkte an der Weser fest, Stunde für Stunde.`
          : "Wie warm wird es an der Weser zwischen Bremen und Bremerhaven? Dieses Live-Ranking zeigt die Temperaturen des Landes, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Bremen — Live Temperatures",
        label: "Bremen",
        metaTitle: "Heatwave in Bremen — Live Temperatures",
        metaDesc: "Live temperatures for the State of Bremen: how warm it gets in Bremen and Bremerhaven on the Weser, updated hourly.",
        lead: (d) => d.city
          ? `In the Bremen city-state, ${d.city} is warmest right now at ${round(d.value!)} °C. This live ranking tracks the ${d.count} warmest points along the Weser, hour by hour.`
          : "How warm is it on the Weser between Bremen and Bremerhaven? This live ranking shows the state's temperatures once readings arrive.",
      },
    },
  },
  // ── Hamburg (city-state; typically below the index gate) ─────────────────────
  {
    slug: "storm-hamburg",
    kind: "storm",
    regionSlug: "hamburg",
    regionEn: "Hamburg",
    inSitemap: false,
    copy: {
      de: {
        title: "Sturm in Hamburg – Wind & Regen live",
        label: "Hamburg",
        metaTitle: "Sturm in Hamburg – Wind & Regen live",
        metaDesc: "Live-Wind-Überblick für die Hansestadt Hamburg: aktuelle Windgeschwindigkeiten an Elbe, Hafen und Alster, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `An Elbe und Alster ist es in Hamburg zurzeit in ${d.city} am stürmischsten – ${round(d.value!)} km/h. Dieses Live-Ranking behält die ${d.count} windigsten Messpunkte der Hansestadt im Blick, stündlich aktualisiert.`
          : "Wie kräftig fegt der Westwind über Hafen und Elbe? Dieses Live-Ranking verfolgt den Wind in Hamburg und aktualisiert sich stündlich, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Hamburg — Live Wind & Rain",
        label: "Hamburg",
        metaTitle: "Storms in Hamburg — Live Wind & Rain",
        metaDesc: "Live wind overview for the city-state of Hamburg: current wind speeds along the Elbe, the port and the Alster, updated hourly.",
        lead: (d) => d.city
          ? `Along the Elbe and the Alster, Hamburg is stormiest right now in ${d.city} at ${round(d.value!)} km/h. This live ranking keeps an eye on the ${d.count} windiest points across the Hanseatic city, updated hourly.`
          : "How hard is the westerly sweeping over the port and the Elbe? This live ranking follows the wind across Hamburg and refreshes hourly once readings are in.",
      },
    },
  },
  {
    slug: "heatwave-hamburg",
    kind: "heat",
    regionSlug: "hamburg",
    regionEn: "Hamburg",
    inSitemap: false,
    copy: {
      de: {
        title: "Hitze in Hamburg – Live-Temperaturen",
        label: "Hamburg",
        metaTitle: "Hitze in Hamburg – Live-Temperaturen",
        metaDesc: "Live-Temperaturen für die Hansestadt Hamburg: wie stark sich die Stadt an Elbe und Alster aufheizt, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `An Elbe und Alster klettert das Thermometer in Hamburg gerade in ${d.city} am höchsten: ${round(d.value!)} °C. Dieses Live-Ranking hält die ${d.count} wärmsten Messpunkte der Hansestadt fest, Stunde für Stunde.`
          : "Wie stark heizt sich Hamburg zwischen Hafen und Alster auf? Dieses Live-Ranking zeigt die Temperaturen der Hansestadt, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Hamburg — Live Temperatures",
        label: "Hamburg",
        metaTitle: "Heatwave in Hamburg — Live Temperatures",
        metaDesc: "Live temperatures for the Hanseatic city of Hamburg: how much the city heats up along the Elbe and the Alster, updated hourly.",
        lead: (d) => d.city
          ? `Along the Elbe and the Alster, Hamburg's mercury climbs highest right now in ${d.city} at ${round(d.value!)} °C. This live ranking tracks the ${d.count} warmest points across the Hanseatic city, hour by hour.`
          : "How much does Hamburg heat up between the port and the Alster? This live ranking shows the city's temperatures once readings arrive.",
      },
    },
  },
  // ── Mecklenburg-Vorpommern ───────────────────────────────────────────────────
  {
    slug: "storm-mecklenburg-vorpommern",
    kind: "storm",
    regionSlug: "mecklenburg-western-pomerania",
    regionSlugAlt: "mecklenburg-vorpommern",
    regionEn: "Mecklenburg-Western Pomerania",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Mecklenburg-Vorpommern – Wind & Regen live",
        label: "Mecklenburg-Vorpommern",
        metaTitle: "Sturm in Mecklenburg-Vorpommern – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Mecklenburg-Vorpommern: die windigsten Städte von der Ostseeküste bis zur Seenplatte, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Zwischen Ostseeküste und Seenplatte weht der Wind in Mecklenburg-Vorpommern gerade in ${d.city} am heftigsten – ${round(d.value!)} km/h. Dieses Live-Ranking führt die ${d.count} windigsten Städte des Landes, stündlich sortiert.`
          : "Wie kräftig drückt der Ostseewind auf Rügen, Usedom und das Binnenland? Dieses Live-Ranking ordnet Rostock, Schwerin & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Mecklenburg-Western Pomerania — Live Wind & Rain",
        label: "Mecklenburg-Western Pomerania",
        metaTitle: "Storms in Mecklenburg-Western Pomerania — the windiest cities live",
        metaDesc: "Live wind ranking for Mecklenburg-Western Pomerania: the windiest cities from the Baltic coast to the lake district, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Between the Baltic coast and the lake district, the wind is strongest in Mecklenburg-Western Pomerania right now in ${d.city} at ${round(d.value!)} km/h. This live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How hard is the Baltic wind pressing on Rügen, Usedom and the interior? This live ranking orders Rostock, Schwerin and more by wind as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-mecklenburg-vorpommern",
    kind: "heat",
    regionSlug: "mecklenburg-western-pomerania",
    regionSlugAlt: "mecklenburg-vorpommern",
    regionEn: "Mecklenburg-Western Pomerania",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Mecklenburg-Vorpommern – Live-Temperaturen",
        label: "Mecklenburg-Vorpommern",
        metaTitle: "Hitze in Mecklenburg-Vorpommern – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Mecklenburg-Vorpommern: die heißesten Städte zwischen Ostseeküste und Seenplatte, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Zwischen Ostseeküste und Seenplatte ist es in Mecklenburg-Vorpommern gerade in ${d.city} am wärmsten: ${round(d.value!)} °C. Fern der kühlenden Brise staut sich im Binnenland die Wärme – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo wird es in Mecklenburg-Vorpommern am heißesten – an der Küste oder im Binnenland? Dieses Live-Ranking sortiert Rostock, Schwerin & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Mecklenburg-Western Pomerania — Live Temperatures",
        label: "Mecklenburg-Western Pomerania",
        metaTitle: "Heatwave in Mecklenburg-Western Pomerania — the hottest cities live",
        metaDesc: "Live heat ranking for Mecklenburg-Western Pomerania: the hottest cities between the Baltic coast and the lake district, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `Between the Baltic coast and the lake district, ${d.city} is warmest in Mecklenburg-Western Pomerania right now at ${round(d.value!)} °C. Away from the cooling breeze, heat pools inland — here are the ${d.count} hottest cities, updated hourly.`
          : "Where does Mecklenburg-Western Pomerania get hottest — the coast or inland? This live ranking sorts Rostock, Schwerin and more by temperature once readings arrive.",
      },
    },
  },
  // ── Niedersachsen ────────────────────────────────────────────────────────────
  {
    slug: "storm-niedersachsen",
    kind: "storm",
    regionSlug: "lower-saxony",
    regionSlugAlt: "niedersachsen",
    regionEn: "Lower Saxony",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Niedersachsen – Wind & Regen live",
        label: "Niedersachsen",
        metaTitle: "Sturm in Niedersachsen – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Niedersachsen: die windigsten Städte von der Nordseeküste über die Lüneburger Heide bis zum Harz, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Von der Nordsee bis zum Harz führt in Niedersachsen gerade ${d.city} das Windfeld an – ${round(d.value!)} km/h. Zwischen Ostfriesland, Heide und Weserbergland listet dieses Live-Ranking die ${d.count} windigsten Städte, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Nordseeküste, Lüneburger Heide und Harz? Dieses Live-Ranking ordnet Hannover, Braunschweig, Oldenburg & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Lower Saxony — Live Wind & Rain",
        label: "Lower Saxony",
        metaTitle: "Storms in Lower Saxony — the windiest cities live",
        metaDesc: "Live wind ranking for Lower Saxony: the windiest cities from the North Sea coast across the Lüneburg Heath to the Harz, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `From the North Sea to the Harz, Lower Saxony's wind is led right now by ${d.city} at ${round(d.value!)} km/h. Across East Frisia, the heath and the Weser uplands, this live ranking lists the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the North Sea coast, the Lüneburg Heath and the Harz? This live ranking orders Hanover, Braunschweig, Oldenburg and more by wind once readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-niedersachsen",
    kind: "heat",
    regionSlug: "lower-saxony",
    regionSlugAlt: "niedersachsen",
    regionEn: "Lower Saxony",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Niedersachsen – Live-Temperaturen",
        label: "Niedersachsen",
        metaTitle: "Hitze in Niedersachsen – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Niedersachsen: die heißesten Städte von der Küste bis zum Harzrand, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Niedersachsen gerade in ${d.city} mit ${round(d.value!)} °C. Ob Emsland, Lüneburger Heide oder Weserbergland – dieses Live-Ranking führt die ${d.count} wärmsten Städte des Landes, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Niedersachsen? Dieses Live-Ranking sortiert Hannover, Braunschweig, Osnabrück & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Lower Saxony — Live Temperatures",
        label: "Lower Saxony",
        metaTitle: "Heatwave in Lower Saxony — the hottest cities live",
        metaDesc: "Live heat ranking for Lower Saxony: the hottest cities from the coast to the edge of the Harz, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Lower Saxony right now is ${d.city} at ${round(d.value!)} °C. Whether the Emsland, the Lüneburg Heath or the Weser uplands, this live ranking leads with the state's ${d.count} hottest cities, updated hourly.`
          : "Where is the heat pooling in Lower Saxony? This live ranking sorts Hanover, Braunschweig, Osnabrück and more by temperature once readings arrive.",
      },
    },
  },
  // ── Rheinland-Pfalz ──────────────────────────────────────────────────────────
  {
    slug: "storm-rheinland-pfalz",
    kind: "storm",
    regionSlug: "rhineland-palatinate",
    regionSlugAlt: "rheinland-pfalz",
    regionEn: "Rhineland-Palatinate",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Rheinland-Pfalz – Wind & Regen live",
        label: "Rheinland-Pfalz",
        metaTitle: "Sturm in Rheinland-Pfalz – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Rheinland-Pfalz: die windigsten Städte entlang von Rhein und Mosel, über Eifel, Hunsrück und Pfälzerwald, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Entlang von Rhein und Mosel ist ${d.city} in Rheinland-Pfalz aktuell am windigsten – ${round(d.value!)} km/h. Über Eifel, Hunsrück und Pfälzerwald führt dieses Live-Ranking die ${d.count} windigsten Städte des Landes, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Eifel, Mosel und Pfälzerwald? Dieses Live-Ranking ordnet Mainz, Koblenz, Trier & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Rhineland-Palatinate — Live Wind & Rain",
        label: "Rhineland-Palatinate",
        metaTitle: "Storms in Rhineland-Palatinate — the windiest cities live",
        metaDesc: "Live wind ranking for Rhineland-Palatinate: the windiest cities along the Rhine and the Moselle, across the Eifel, Hunsrück and Palatinate Forest, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Along the Rhine and the Moselle, ${d.city} is the windiest in Rhineland-Palatinate right now at ${round(d.value!)} km/h. Across the Eifel, the Hunsrück and the Palatinate Forest, this live ranking leads with the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the Eifel, the Moselle and the Palatinate Forest? This live ranking orders Mainz, Koblenz, Trier and more by wind once readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-rheinland-pfalz",
    kind: "heat",
    regionSlug: "rhineland-palatinate",
    regionSlugAlt: "rheinland-pfalz",
    regionEn: "Rhineland-Palatinate",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Rheinland-Pfalz – Live-Temperaturen",
        label: "Rheinland-Pfalz",
        metaTitle: "Hitze in Rheinland-Pfalz – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Rheinland-Pfalz: die heißesten Städte in den Weinlagen von Rhein und Mosel und darüber hinaus, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In den Weinlagen von Rhein und Mosel wird es in Rheinland-Pfalz gerade in ${d.city} am heißesten: ${round(d.value!)} °C. Die geschützten Flusstäler zählen zu den wärmsten Ecken – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Rheinland-Pfalz – im Rheintal oder an der Mosel? Dieses Live-Ranking sortiert Mainz, Ludwigshafen, Koblenz & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Rhineland-Palatinate — Live Temperatures",
        label: "Rhineland-Palatinate",
        metaTitle: "Heatwave in Rhineland-Palatinate — the hottest cities live",
        metaDesc: "Live heat ranking for Rhineland-Palatinate: the hottest cities in the wine valleys of the Rhine and Moselle and beyond, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `In the wine valleys of the Rhine and Moselle, ${d.city} is hottest in Rhineland-Palatinate right now at ${round(d.value!)} °C. The sheltered river valleys are among the warmest corners — here are the ${d.count} hottest cities, updated hourly.`
          : "Where is the heat building in Rhineland-Palatinate — the Rhine valley or the Moselle? This live ranking sorts Mainz, Ludwigshafen, Koblenz and more by temperature once readings arrive.",
      },
    },
  },
  // ── Saarland ─────────────────────────────────────────────────────────────────
  {
    slug: "storm-saarland",
    kind: "storm",
    regionSlug: "saarland",
    regionEn: "Saarland",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm im Saarland – Wind & Regen live",
        label: "Saarland",
        metaTitle: "Sturm im Saarland – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für das Saarland: die windigsten Städte im kleinsten Flächenland, entlang der Saar und an der französischen Grenze, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Im Saarland pfeift der Wind derzeit in ${d.city} am stärksten – ${round(d.value!)} km/h. Zwischen Saartal und französischer Grenze führt dieses Live-Ranking die ${d.count} windigsten Städte des Landes, stündlich sortiert.`
          : "Wie stürmisch ist es im Saarland? Dieses Live-Ranking ordnet Saarbrücken, Neunkirchen & Co. nach Windgeschwindigkeit – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Saarland — Live Wind & Rain",
        label: "Saarland",
        metaTitle: "Storms in Saarland — the windiest cities live",
        metaDesc: "Live wind ranking for Saarland: the windiest cities in Germany's smallest territorial state, along the Saar and on the French border, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `In Saarland the wind is whistling hardest right now in ${d.city} at ${round(d.value!)} km/h. Between the Saar valley and the French border, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it across Saarland? This live ranking orders Saarbrücken, Neunkirchen and more by wind speed as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-saarland",
    kind: "heat",
    regionSlug: "saarland",
    regionEn: "Saarland",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze im Saarland – Live-Temperaturen",
        label: "Saarland",
        metaTitle: "Hitze im Saarland – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für das Saarland: die heißesten Städte im Saartal und an der französischen Grenze, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am wärmsten ist es im Saarland gerade in ${d.city} mit ${round(d.value!)} °C. Im geschützten Saartal staut sich die Wärme – hier stehen die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo wird es im Saarland am heißesten? Dieses Live-Ranking sortiert Saarbrücken, Homburg & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Saarland — Live Temperatures",
        label: "Saarland",
        metaTitle: "Heatwave in Saarland — the hottest cities live",
        metaDesc: "Live heat ranking for Saarland: the hottest cities in the Saar valley and on the French border, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Saarland right now is ${d.city} at ${round(d.value!)} °C. Heat pools in the sheltered Saar valley — here are the state's ${d.count} hottest cities, updated hourly.`
          : "Where does Saarland get hottest? This live ranking sorts Saarbrücken, Homburg and more by temperature once readings arrive.",
      },
    },
  },
  // ── Sachsen ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-sachsen",
    kind: "storm",
    regionSlug: "saxony",
    regionSlugAlt: "sachsen",
    regionEn: "Saxony",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Sachsen – Wind & Regen live",
        label: "Sachsen",
        metaTitle: "Sturm in Sachsen – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Sachsen: die windigsten Städte vom Erzgebirge über das Elbtal bis ins Vogtland, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Vom Erzgebirge bis ins Elbtal liegt in Sachsen aktuell ${d.city} beim Wind vorn – ${round(d.value!)} km/h. Zwischen Vogtland und Oberlausitz führt dieses Live-Ranking die ${d.count} windigsten Städte des Freistaats, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Erzgebirgskamm, Elbtal und Oberlausitz? Dieses Live-Ranking ordnet Leipzig, Dresden, Chemnitz & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Saxony — Live Wind & Rain",
        label: "Saxony",
        metaTitle: "Storms in Saxony — the windiest cities live",
        metaDesc: "Live wind ranking for Saxony: the windiest cities from the Ore Mountains across the Elbe valley to the Vogtland, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `From the Ore Mountains to the Elbe valley, Saxony's windiest city right now is ${d.city} at ${round(d.value!)} km/h. Between the Vogtland and Upper Lusatia, this live ranking leads with the Free State's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the Ore Mountain ridge, the Elbe valley and Upper Lusatia? This live ranking orders Leipzig, Dresden, Chemnitz and more by wind once readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-sachsen",
    kind: "heat",
    regionSlug: "saxony",
    regionSlugAlt: "sachsen",
    regionEn: "Saxony",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Sachsen – Live-Temperaturen",
        label: "Sachsen",
        metaTitle: "Hitze in Sachsen – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Sachsen: die heißesten Städte im Elbtal, im Leipziger Tiefland und darüber hinaus, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Vom Elbtal bis ins Vogtland glüht in Sachsen derzeit ${d.city} am stärksten: ${round(d.value!)} °C. Im Leipziger Tiefland und im Dresdner Elbtal staut sich die Wärme – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo wird es in Sachsen am heißesten – im Elbtal oder im Leipziger Tiefland? Dieses Live-Ranking sortiert Leipzig, Dresden, Chemnitz & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Saxony — Live Temperatures",
        label: "Saxony",
        metaTitle: "Heatwave in Saxony — the hottest cities live",
        metaDesc: "Live heat ranking for Saxony: the hottest cities in the Elbe valley, the Leipzig lowlands and beyond, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `From the Elbe valley to the Vogtland, ${d.city} is hottest in Saxony right now at ${round(d.value!)} °C. Heat pools in the Leipzig lowlands and the Dresden Elbe valley — here are the ${d.count} hottest cities, updated hourly.`
          : "Where does Saxony get hottest — the Elbe valley or the Leipzig lowlands? This live ranking sorts Leipzig, Dresden, Chemnitz and more by temperature once readings arrive.",
      },
    },
  },
  // ── Sachsen-Anhalt ───────────────────────────────────────────────────────────
  {
    slug: "storm-sachsen-anhalt",
    kind: "storm",
    regionSlug: "saxony-anhalt",
    regionSlugAlt: "sachsen-anhalt",
    regionEn: "Saxony-Anhalt",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Sachsen-Anhalt – Wind & Regen live",
        label: "Sachsen-Anhalt",
        metaTitle: "Sturm in Sachsen-Anhalt – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Sachsen-Anhalt: die windigsten Städte zwischen Harz, Börde und Elbe, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Zwischen Harz und Elbe ist es in Sachsen-Anhalt gerade in ${d.city} am stürmischsten – ${round(d.value!)} km/h. Von der Magdeburger Börde bis ins Saaletal führt dieses Live-Ranking die ${d.count} windigsten Städte des Landes, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Harz, Börde und Elbe? Dieses Live-Ranking ordnet Halle, Magdeburg & Co. nach Windgeschwindigkeit – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Saxony-Anhalt — Live Wind & Rain",
        label: "Saxony-Anhalt",
        metaTitle: "Storms in Saxony-Anhalt — the windiest cities live",
        metaDesc: "Live wind ranking for Saxony-Anhalt: the windiest cities between the Harz, the Börde and the Elbe, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Between the Harz and the Elbe, Saxony-Anhalt is stormiest right now in ${d.city} at ${round(d.value!)} km/h. From the Magdeburg Börde to the Saale valley, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the Harz, the Börde and the Elbe? This live ranking orders Halle, Magdeburg and more by wind speed as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-sachsen-anhalt",
    kind: "heat",
    regionSlug: "saxony-anhalt",
    regionSlugAlt: "sachsen-anhalt",
    regionEn: "Saxony-Anhalt",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Sachsen-Anhalt – Live-Temperaturen",
        label: "Sachsen-Anhalt",
        metaTitle: "Hitze in Sachsen-Anhalt – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Sachsen-Anhalt: die heißesten Städte in der Magdeburger Börde und im Saaletal, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Magdeburger Börde und im Saaletal ist es in Sachsen-Anhalt gerade in ${d.city} am heißesten: ${round(d.value!)} °C. Im Regenschatten des Harzes staut sich die Wärme – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Sachsen-Anhalt? Dieses Live-Ranking sortiert Halle, Magdeburg, Dessau & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Saxony-Anhalt — Live Temperatures",
        label: "Saxony-Anhalt",
        metaTitle: "Heatwave in Saxony-Anhalt — the hottest cities live",
        metaDesc: "Live heat ranking for Saxony-Anhalt: the hottest cities in the Magdeburg Börde and the Saale valley, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `In the Magdeburg Börde and the Saale valley, ${d.city} is hottest in Saxony-Anhalt right now at ${round(d.value!)} °C. In the Harz's rain shadow, heat builds — here are the ${d.count} hottest cities, updated hourly.`
          : "Where is the heat pooling in Saxony-Anhalt? This live ranking sorts Halle, Magdeburg, Dessau and more by temperature once readings arrive.",
      },
    },
  },
  // ── Schleswig-Holstein ───────────────────────────────────────────────────────
  {
    slug: "storm-schleswig-holstein",
    kind: "storm",
    regionSlug: "schleswig-holstein",
    regionEn: "Schleswig-Holstein",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Schleswig-Holstein – Wind & Regen live",
        label: "Schleswig-Holstein",
        metaTitle: "Sturm in Schleswig-Holstein – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Schleswig-Holstein: die windigsten Städte zwischen Nord- und Ostsee, im windreichsten Land Deutschlands, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Zwischen Nord- und Ostsee weht es in Schleswig-Holstein aktuell in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Im windreichsten Land Deutschlands führt dieses Live-Ranking die ${d.count} windigsten Städte, stündlich sortiert.`
          : "Wie kräftig fegt der Wind zwischen den beiden Meeren? Dieses Live-Ranking ordnet Kiel, Lübeck, Flensburg & Co. nach Windgeschwindigkeit – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Schleswig-Holstein — Live Wind & Rain",
        label: "Schleswig-Holstein",
        metaTitle: "Storms in Schleswig-Holstein — the windiest cities live",
        metaDesc: "Live wind ranking for Schleswig-Holstein: the windiest cities between the North and Baltic Seas, in Germany's windiest state, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Between the North and Baltic Seas, Schleswig-Holstein blows hardest right now in ${d.city} at ${round(d.value!)} km/h. In Germany's windiest state, this live ranking leads with the ${d.count} windiest cities, sorted hourly.`
          : "How hard is the wind sweeping between the two seas? This live ranking orders Kiel, Lübeck, Flensburg and more by wind speed as soon as readings come in.",
      },
    },
  },
  {
    slug: "heatwave-schleswig-holstein",
    kind: "heat",
    regionSlug: "schleswig-holstein",
    regionEn: "Schleswig-Holstein",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Schleswig-Holstein – Live-Temperaturen",
        label: "Schleswig-Holstein",
        metaTitle: "Hitze in Schleswig-Holstein – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Schleswig-Holstein: die heißesten Städte zwischen Nord- und Ostsee, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Zwischen den beiden Meeren ist es in Schleswig-Holstein aktuell in ${d.city} am wärmsten: ${round(d.value!)} °C. Wo die Seebrise nachlässt, klettert das Thermometer – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo wird es in Schleswig-Holstein am heißesten – an der Küste oder im Binnenland? Dieses Live-Ranking sortiert Kiel, Lübeck, Flensburg & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Schleswig-Holstein — Live Temperatures",
        label: "Schleswig-Holstein",
        metaTitle: "Heatwave in Schleswig-Holstein — the hottest cities live",
        metaDesc: "Live heat ranking for Schleswig-Holstein: the hottest cities between the North and Baltic Seas, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `Between the two seas, ${d.city} is warmest in Schleswig-Holstein right now at ${round(d.value!)} °C. Where the sea breeze eases, the mercury climbs — here are the ${d.count} hottest cities, updated hourly.`
          : "Where does Schleswig-Holstein get hottest — the coast or inland? This live ranking sorts Kiel, Lübeck, Flensburg and more by temperature once readings arrive.",
      },
    },
  },
  // ── Thüringen ────────────────────────────────────────────────────────────────
  {
    slug: "storm-thueringen",
    kind: "storm",
    regionSlug: "thuringia",
    regionSlugAlt: "thueringen",
    regionEn: "Thuringia",
    inSitemap: true,
    copy: {
      de: {
        title: "Sturm in Thüringen – Wind & Regen live",
        label: "Thüringen",
        metaTitle: "Sturm in Thüringen – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Thüringen: die windigsten Städte vom Thüringer Wald bis ins Saaletal, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Im grünen Herzen Deutschlands ist ${d.city} in Thüringen zurzeit am windigsten – ${round(d.value!)} km/h. Vom Thüringer Wald bis ins Thüringer Becken führt dieses Live-Ranking die ${d.count} windigsten Städte, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Thüringer Wald und Saaletal? Dieses Live-Ranking ordnet Erfurt, Jena, Gera & Co. nach Wind – sobald wieder Messwerte vorliegen.",
      },
      en: {
        title: "Storms in Thuringia — Live Wind & Rain",
        label: "Thuringia",
        metaTitle: "Storms in Thuringia — the windiest cities live",
        metaDesc: "Live wind ranking for Thuringia: the windiest cities from the Thuringian Forest to the Saale valley, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `In the green heart of Germany, ${d.city} is the windiest in Thuringia right now at ${round(d.value!)} km/h. From the Thuringian Forest to the Thuringian Basin, this live ranking leads with the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it between the Thuringian Forest and the Saale valley? This live ranking orders Erfurt, Jena, Gera and more by wind once readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-thueringen",
    kind: "heat",
    regionSlug: "thuringia",
    regionSlugAlt: "thueringen",
    regionEn: "Thuringia",
    inSitemap: true,
    copy: {
      de: {
        title: "Hitze in Thüringen – Live-Temperaturen",
        label: "Thüringen",
        metaTitle: "Hitze in Thüringen – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Thüringen: die heißesten Städte im Thüringer Becken und im Saaletal, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Im grünen Herzen Deutschlands ist ${d.city} in Thüringen zurzeit am heißesten: ${round(d.value!)} °C. Im trockenen Thüringer Becken staut sich die Wärme – hier die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo staut sich die Hitze in Thüringen – im Becken oder im Saaletal? Dieses Live-Ranking sortiert Erfurt, Jena, Gera & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      en: {
        title: "Heatwave in Thuringia — Live Temperatures",
        label: "Thuringia",
        metaTitle: "Heatwave in Thuringia — the hottest cities live",
        metaDesc: "Live heat ranking for Thuringia: the hottest cities in the Thuringian Basin and the Saale valley, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `In the green heart of Germany, ${d.city} is hottest in Thuringia right now at ${round(d.value!)} °C. Heat pools in the dry Thuringian Basin — here are the ${d.count} hottest cities, updated hourly.`
          : "Where is the heat pooling in Thuringia — the basin or the Saale valley? This live ranking sorts Erfurt, Jena, Gera and more by temperature once readings arrive.",
      },
    },
  },
  // ══ Netherlands — largest & best-known provinces (country "NL", copy en+nl+de) ══
  // ── Noord-Holland ────────────────────────────────────────────────────────────
  {
    slug: "storm-noord-holland",
    kind: "storm",
    country: "NL",
    regionSlug: "north-holland",
    regionSlugAlt: "noord-holland",
    regionEn: "North Holland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Noord-Holland – wind & regen live",
        label: "Noord-Holland",
        metaTitle: "Storm in Noord-Holland – de winderigste steden live",
        metaDesc: "Live windranglijst voor Noord-Holland: de winderigste steden van de Noordzeekust tot het IJsselmeer, gesorteerd op windstoten en elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In Noord-Holland waait het nu het hardst in ${d.city} – ${round(d.value!)} km/h. Van de Noordzeekust tot het IJsselmeer toont deze live ranglijst de ${d.count} winderigste steden van de provincie, elk uur opnieuw gesorteerd.`
          : "Hoe stormachtig is het tussen de Noordzeekust, Amsterdam en de Kop van Noord-Holland? Deze live ranglijst rangschikt de steden op windsnelheid zodra er weer metingen zijn.",
      },
      en: {
        title: "Storms in North Holland — Live Wind & Rain",
        label: "North Holland",
        metaTitle: "Storms in North Holland — the windiest cities live",
        metaDesc: "Live wind ranking for North Holland: the windiest cities from the North Sea coast to the IJsselmeer, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Right now the windiest place in North Holland is ${d.city} at ${round(d.value!)} km/h. From the North Sea coast to the IJsselmeer, this live ranking tracks the province's ${d.count} windiest cities, re-sorted every hour.`
          : "How stormy is it between the North Sea coast, Amsterdam and the northern tip of North Holland? This live ranking orders the cities by wind speed once readings come in.",
      },
      de: {
        title: "Sturm in Noord-Holland – Wind & Regen live",
        label: "Noord-Holland",
        metaTitle: "Sturm in Noord-Holland – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Noord-Holland: die windigsten Städte von der Nordseeküste bis zum IJsselmeer, nach Böen sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Noord-Holland weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Von der Nordseeküste bis zum IJsselmeer zeigt dieses Live-Ranking die ${d.count} windigsten Städte der Provinz, stündlich neu sortiert.`
          : "Wie stürmisch ist es zwischen Nordseeküste, Amsterdam und der Kop van Noord-Holland? Dieses Live-Ranking ordnet die Städte nach Wind, sobald wieder Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-noord-holland",
    kind: "heat",
    country: "NL",
    regionSlug: "north-holland",
    regionSlugAlt: "noord-holland",
    regionEn: "North Holland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Noord-Holland – live temperaturen",
        label: "Noord-Holland",
        metaTitle: "Hitte in Noord-Holland – de heetste steden live",
        metaDesc: "Live hitteranglijst voor Noord-Holland: de heetste steden van Amsterdam tot achter de duinen, gesorteerd op temperatuur en elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in Noord-Holland nu in ${d.city} met ${round(d.value!)} °C. Van het Amsterdamse stadshart tot achter de duinen zet deze live ranglijst de ${d.count} warmste steden op een rij, elk uur bijgewerkt.`
          : "Waar loopt de hitte in Noord-Holland het hoogst op – in de stad of in het binnenland? Zodra er metingen zijn, sorteert deze live ranglijst de steden op temperatuur.",
      },
      en: {
        title: "Heatwave in North Holland — Live Temperatures",
        label: "North Holland",
        metaTitle: "Heatwave in North Holland — the hottest cities live",
        metaDesc: "Live heat ranking for North Holland: the hottest cities from Amsterdam to behind the dunes, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in North Holland right now is ${d.city} at ${round(d.value!)} °C. From the heart of Amsterdam to behind the dunes, this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does North Holland get hottest — the city or inland? Once readings arrive, this live ranking orders the cities by temperature.",
      },
      de: {
        title: "Hitze in Noord-Holland – Live-Temperaturen",
        label: "Noord-Holland",
        metaTitle: "Hitze in Noord-Holland – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Noord-Holland: die heißesten Städte von Amsterdam bis hinter die Dünen, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Noord-Holland gerade in ${d.city} mit ${round(d.value!)} °C. Vom Herzen Amsterdams bis hinter die Dünen führt dieses Live-Ranking die ${d.count} wärmsten Städte der Provinz, stündlich aktualisiert.`
          : "Wo wird es in Noord-Holland am heißesten – in der Stadt oder im Binnenland? Dieses Live-Ranking sortiert die Städte nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ── Zuid-Holland ─────────────────────────────────────────────────────────────
  {
    slug: "storm-zuid-holland",
    kind: "storm",
    country: "NL",
    regionSlug: "south-holland",
    regionSlugAlt: "zuid-holland",
    regionEn: "South Holland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Zuid-Holland – wind & regen live",
        label: "Zuid-Holland",
        metaTitle: "Storm in Zuid-Holland – de winderigste steden live",
        metaDesc: "Live windranglijst voor Zuid-Holland: de winderigste steden van de Randstad, van Rotterdam en Den Haag tot de Noordzeekust, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In Zuid-Holland staat de wind nu het strakst in ${d.city} – ${round(d.value!)} km/h. Van de kust bij Den Haag tot de haven van Rotterdam zet deze live ranglijst de ${d.count} winderigste steden van de dichtstbevolkte provincie op een rij, elk uur gesorteerd.`
          : "Hoe hard giert de wind over de Randstad en de Zuid-Hollandse kust? Deze live ranglijst rangschikt Rotterdam, Den Haag, Leiden en andere steden op windsnelheid zodra er metingen zijn.",
      },
      en: {
        title: "Storms in South Holland — Live Wind & Rain",
        label: "South Holland",
        metaTitle: "Storms in South Holland — the windiest cities live",
        metaDesc: "Live wind ranking for South Holland: the windiest cities of the Randstad, from Rotterdam and The Hague to the North Sea coast, updated hourly.",
        lead: (d) => d.city
          ? `The wind is stiffest in South Holland right now in ${d.city} at ${round(d.value!)} km/h. From the coast at The Hague to the port of Rotterdam, this live ranking leads with the ${d.count} windiest cities of the country's most populous province, sorted hourly.`
          : "How hard is the wind howling across the Randstad and the South Holland coast? This live ranking orders Rotterdam, The Hague, Leiden and more by wind speed once readings arrive.",
      },
      de: {
        title: "Sturm in Zuid-Holland – Wind & Regen live",
        label: "Zuid-Holland",
        metaTitle: "Sturm in Zuid-Holland – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Zuid-Holland: die windigsten Städte der Randstad, von Rotterdam und Den Haag bis zur Nordseeküste, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Zuid-Holland weht der Wind gerade in ${d.city} am schärfsten – ${round(d.value!)} km/h. Von der Küste bei Den Haag bis zum Hafen von Rotterdam führt dieses Live-Ranking die ${d.count} windigsten Städte der bevölkerungsreichsten Provinz, stündlich sortiert.`
          : "Wie kräftig fegt der Wind über die Randstad und die südholländische Küste? Dieses Live-Ranking ordnet Rotterdam, Den Haag, Leiden & Co. nach Wind, sobald Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-zuid-holland",
    kind: "heat",
    country: "NL",
    regionSlug: "south-holland",
    regionSlugAlt: "zuid-holland",
    regionEn: "South Holland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Zuid-Holland – live temperaturen",
        label: "Zuid-Holland",
        metaTitle: "Hitte in Zuid-Holland – de heetste steden live",
        metaDesc: "Live hitteranglijst voor Zuid-Holland: de heetste steden van de Randstad, van Rotterdam en Den Haag tot Leiden en Dordrecht, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in Zuid-Holland nu in ${d.city} met ${round(d.value!)} °C. In de stedelijke Randstad houdt het asfalt de warmte vast – deze live ranglijst toont de ${d.count} warmste steden, elk uur bijgewerkt.`
          : "Waar loopt de hitte in Zuid-Holland het hoogst op – in de stadskernen of langs de kust? Zodra er metingen zijn, sorteert deze live ranglijst de steden op temperatuur.",
      },
      en: {
        title: "Heatwave in South Holland — Live Temperatures",
        label: "South Holland",
        metaTitle: "Heatwave in South Holland — the hottest cities live",
        metaDesc: "Live heat ranking for South Holland: the hottest cities of the Randstad, from Rotterdam and The Hague to Leiden and Dordrecht, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in South Holland right now is ${d.city} at ${round(d.value!)} °C. Across the built-up Randstad the asphalt holds the heat — this live ranking shows the ${d.count} warmest cities, updated hourly.`
          : "Where does South Holland get hottest — the urban cores or along the coast? Once readings arrive, this live ranking orders the cities by temperature.",
      },
      de: {
        title: "Hitze in Zuid-Holland – Live-Temperaturen",
        label: "Zuid-Holland",
        metaTitle: "Hitze in Zuid-Holland – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Zuid-Holland: die heißesten Städte der Randstad, von Rotterdam und Den Haag bis Leiden und Dordrecht, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Zuid-Holland gerade in ${d.city} mit ${round(d.value!)} °C. In der dicht bebauten Randstad speichert der Asphalt die Wärme – dieses Live-Ranking zeigt die ${d.count} wärmsten Städte, stündlich aktualisiert.`
          : "Wo wird es in Zuid-Holland am heißesten – in den Stadtkernen oder an der Küste? Dieses Live-Ranking sortiert die Städte nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ── Utrecht ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-utrecht",
    kind: "storm",
    country: "NL",
    regionSlug: "utrecht",
    regionEn: "Utrecht",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Utrecht – wind & regen live",
        label: "Utrecht",
        metaTitle: "Storm in provincie Utrecht – de winderigste steden live",
        metaDesc: "Live windranglijst voor de provincie Utrecht: de winderigste steden in het hart van Nederland, van de stad Utrecht tot de Heuvelrug, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In de provincie Utrecht waait het nu het hardst in ${d.city} – ${round(d.value!)} km/h. In het hart van Nederland, van de Domstad tot de Utrechtse Heuvelrug, zet deze live ranglijst de ${d.count} winderigste steden op een rij, elk uur gesorteerd.`
          : "Hoe stormachtig is het in de provincie Utrecht? Deze live ranglijst rangschikt Utrecht, Amersfoort en andere steden op windsnelheid zodra er weer metingen zijn.",
      },
      en: {
        title: "Storms in Utrecht — Live Wind & Rain",
        label: "Utrecht",
        metaTitle: "Storms in Utrecht province — the windiest cities live",
        metaDesc: "Live wind ranking for Utrecht province: the windiest cities in the heart of the Netherlands, from the city of Utrecht to the Heuvelrug ridge, updated hourly.",
        lead: (d) => d.city
          ? `In Utrecht province the windiest place right now is ${d.city} at ${round(d.value!)} km/h. In the heart of the Netherlands, from the cathedral city to the Utrecht Hill Ridge, this live ranking leads with the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it across Utrecht province? This live ranking orders Utrecht, Amersfoort and more by wind speed as soon as readings come in.",
      },
      de: {
        title: "Sturm in Utrecht – Wind & Regen live",
        label: "Utrecht",
        metaTitle: "Sturm in der Provinz Utrecht – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für die Provinz Utrecht: die windigsten Städte im Herzen der Niederlande, von der Stadt Utrecht bis zum Höhenzug Heuvelrug, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In der Provinz Utrecht weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Im Herzen der Niederlande, von der Domstadt bis zur Utrechtse Heuvelrug, führt dieses Live-Ranking die ${d.count} windigsten Städte, stündlich sortiert.`
          : "Wie stürmisch ist es in der Provinz Utrecht? Dieses Live-Ranking ordnet Utrecht, Amersfoort & Co. nach Wind, sobald wieder Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-utrecht",
    kind: "heat",
    country: "NL",
    regionSlug: "utrecht",
    regionEn: "Utrecht",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Utrecht – live temperaturen",
        label: "Utrecht",
        metaTitle: "Hitte in provincie Utrecht – de heetste steden live",
        metaDesc: "Live hitteranglijst voor de provincie Utrecht: de heetste steden in het hart van Nederland, van de stad Utrecht tot Amersfoort, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in de provincie Utrecht nu in ${d.city} met ${round(d.value!)} °C. Ver van zee, in het hart van het land, kan de warmte flink oplopen – deze live ranglijst toont de ${d.count} warmste steden, elk uur bijgewerkt.`
          : "Waar loopt de hitte in de provincie Utrecht het hoogst op? Zodra er metingen zijn, sorteert deze live ranglijst Utrecht, Amersfoort en andere steden op temperatuur.",
      },
      en: {
        title: "Heatwave in Utrecht — Live Temperatures",
        label: "Utrecht",
        metaTitle: "Heatwave in Utrecht province — the hottest cities live",
        metaDesc: "Live heat ranking for Utrecht province: the hottest cities in the heart of the Netherlands, from the city of Utrecht to Amersfoort, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Utrecht province right now is ${d.city} at ${round(d.value!)} °C. Far from the sea, in the heart of the country, the heat can climb hard — this live ranking shows the ${d.count} warmest cities, updated hourly.`
          : "Where does Utrecht province get hottest? Once readings arrive, this live ranking orders Utrecht, Amersfoort and more by temperature.",
      },
      de: {
        title: "Hitze in Utrecht – Live-Temperaturen",
        label: "Utrecht",
        metaTitle: "Hitze in der Provinz Utrecht – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für die Provinz Utrecht: die heißesten Städte im Herzen der Niederlande, von der Stadt Utrecht bis Amersfoort, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in der Provinz Utrecht gerade in ${d.city} mit ${round(d.value!)} °C. Fern der See, im Herzen des Landes, kann die Wärme kräftig ansteigen – dieses Live-Ranking zeigt die ${d.count} wärmsten Städte, stündlich aktualisiert.`
          : "Wo wird es in der Provinz Utrecht am heißesten? Dieses Live-Ranking sortiert Utrecht, Amersfoort & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ── Noord-Brabant ────────────────────────────────────────────────────────────
  {
    slug: "storm-noord-brabant",
    kind: "storm",
    country: "NL",
    regionSlug: "north-brabant",
    regionSlugAlt: "noord-brabant",
    regionEn: "North Brabant",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Noord-Brabant – wind & regen live",
        label: "Noord-Brabant",
        metaTitle: "Storm in Noord-Brabant – de winderigste steden live",
        metaDesc: "Live windranglijst voor Noord-Brabant: de winderigste steden van Eindhoven en Tilburg tot Breda en Den Bosch, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In Noord-Brabant waait het nu het hardst in ${d.city} – ${round(d.value!)} km/h. Op de Brabantse zandgronden en in de Kempen zet deze live ranglijst de ${d.count} winderigste steden van de provincie op een rij, elk uur gesorteerd.`
          : "Hoe stormachtig is het in Brabant? Deze live ranglijst rangschikt Eindhoven, Tilburg, Breda en andere steden op windsnelheid zodra er metingen zijn.",
      },
      en: {
        title: "Storms in North Brabant — Live Wind & Rain",
        label: "North Brabant",
        metaTitle: "Storms in North Brabant — the windiest cities live",
        metaDesc: "Live wind ranking for North Brabant: the windiest cities from Eindhoven and Tilburg to Breda and Den Bosch, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in North Brabant right now is ${d.city} at ${round(d.value!)} km/h. Across the Brabant sandy soils and the Kempen, this live ranking leads with the province's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it across Brabant? This live ranking orders Eindhoven, Tilburg, Breda and more by wind speed once readings come in.",
      },
      de: {
        title: "Sturm in Noord-Brabant – Wind & Regen live",
        label: "Noord-Brabant",
        metaTitle: "Sturm in Noord-Brabant – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Noord-Brabant: die windigsten Städte von Eindhoven und Tilburg bis Breda und Den Bosch, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Noord-Brabant weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Über die brabantischen Sandböden und die Kempen führt dieses Live-Ranking die ${d.count} windigsten Städte der Provinz, stündlich sortiert.`
          : "Wie stürmisch ist es in Brabant? Dieses Live-Ranking ordnet Eindhoven, Tilburg, Breda & Co. nach Wind, sobald wieder Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-noord-brabant",
    kind: "heat",
    country: "NL",
    regionSlug: "north-brabant",
    regionSlugAlt: "noord-brabant",
    regionEn: "North Brabant",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Noord-Brabant – live temperaturen",
        label: "Noord-Brabant",
        metaTitle: "Hitte in Noord-Brabant – de heetste steden live",
        metaDesc: "Live hitteranglijst voor Noord-Brabant: de heetste steden op de zandgronden, van Eindhoven en Tilburg tot Den Bosch, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in Noord-Brabant nu in ${d.city} met ${round(d.value!)} °C. De droge zandgronden warmen snel op – deze live ranglijst zet de ${d.count} warmste steden op een rij, elk uur bijgewerkt.`
          : "Waar loopt de hitte in Brabant het hoogst op? Zodra er metingen zijn, sorteert deze live ranglijst Eindhoven, Tilburg, Breda en andere steden op temperatuur.",
      },
      en: {
        title: "Heatwave in North Brabant — Live Temperatures",
        label: "North Brabant",
        metaTitle: "Heatwave in North Brabant — the hottest cities live",
        metaDesc: "Live heat ranking for North Brabant: the hottest cities on the sandy soils, from Eindhoven and Tilburg to Den Bosch, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in North Brabant right now is ${d.city} at ${round(d.value!)} °C. The dry sandy soils warm up fast — this live ranking lists the ${d.count} warmest cities, updated hourly.`
          : "Where does Brabant get hottest? Once readings arrive, this live ranking orders Eindhoven, Tilburg, Breda and more by temperature.",
      },
      de: {
        title: "Hitze in Noord-Brabant – Live-Temperaturen",
        label: "Noord-Brabant",
        metaTitle: "Hitze in Noord-Brabant – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Noord-Brabant: die heißesten Städte auf den Sandböden, von Eindhoven und Tilburg bis Den Bosch, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Noord-Brabant gerade in ${d.city} mit ${round(d.value!)} °C. Die trockenen Sandböden heizen sich rasch auf – dieses Live-Ranking führt die ${d.count} wärmsten Städte, stündlich aktualisiert.`
          : "Wo wird es in Brabant am heißesten? Dieses Live-Ranking sortiert Eindhoven, Tilburg, Breda & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ── Gelderland ───────────────────────────────────────────────────────────────
  {
    slug: "storm-gelderland",
    kind: "storm",
    country: "NL",
    regionSlug: "gelderland",
    regionEn: "Gelderland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Gelderland – wind & regen live",
        label: "Gelderland",
        metaTitle: "Storm in Gelderland – de winderigste steden live",
        metaDesc: "Live windranglijst voor Gelderland: de winderigste steden van de Veluwe tot de Achterhoek, langs Rijn en Waal, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In Gelderland waait het nu het hardst in ${d.city} – ${round(d.value!)} km/h. Van de bossen van de Veluwe tot de rivieren Rijn en Waal zet deze live ranglijst de ${d.count} winderigste steden van de grootste provincie op een rij, elk uur gesorteerd.`
          : "Hoe stormachtig is het tussen de Veluwe, de Betuwe en de Achterhoek? Deze live ranglijst rangschikt Nijmegen, Arnhem, Apeldoorn en andere steden op windsnelheid zodra er metingen zijn.",
      },
      en: {
        title: "Storms in Gelderland — Live Wind & Rain",
        label: "Gelderland",
        metaTitle: "Storms in Gelderland — the windiest cities live",
        metaDesc: "Live wind ranking for Gelderland: the windiest cities from the Veluwe to the Achterhoek, along the Rhine and Waal, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Gelderland right now is ${d.city} at ${round(d.value!)} km/h. From the woods of the Veluwe to the Rhine and Waal rivers, this live ranking leads with the ${d.count} windiest cities of the largest province, sorted hourly.`
          : "How stormy is it between the Veluwe, the Betuwe and the Achterhoek? This live ranking orders Nijmegen, Arnhem, Apeldoorn and more by wind speed once readings come in.",
      },
      de: {
        title: "Sturm in Gelderland – Wind & Regen live",
        label: "Gelderland",
        metaTitle: "Sturm in Gelderland – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für Gelderland: die windigsten Städte von der Veluwe bis zum Achterhoek, entlang von Rhein und Waal, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Gelderland weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Von den Wäldern der Veluwe bis zu Rhein und Waal führt dieses Live-Ranking die ${d.count} windigsten Städte der größten Provinz, stündlich sortiert.`
          : "Wie stürmisch ist es zwischen Veluwe, Betuwe und Achterhoek? Dieses Live-Ranking ordnet Nijmegen, Arnhem, Apeldoorn & Co. nach Wind, sobald wieder Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-gelderland",
    kind: "heat",
    country: "NL",
    regionSlug: "gelderland",
    regionEn: "Gelderland",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Gelderland – live temperaturen",
        label: "Gelderland",
        metaTitle: "Hitte in Gelderland – de heetste steden live",
        metaDesc: "Live hitteranglijst voor Gelderland: de heetste steden van de Veluwe tot het rivierengebied, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in Gelderland nu in ${d.city} met ${round(d.value!)} °C. In de luwte van de Veluwe en het rivierengebied stapelt de warmte zich op – deze live ranglijst toont de ${d.count} warmste steden, elk uur bijgewerkt.`
          : "Waar loopt de hitte in Gelderland het hoogst op – op de Veluwe of in het rivierengebied? Zodra er metingen zijn, sorteert deze live ranglijst de steden op temperatuur.",
      },
      en: {
        title: "Heatwave in Gelderland — Live Temperatures",
        label: "Gelderland",
        metaTitle: "Heatwave in Gelderland — the hottest cities live",
        metaDesc: "Live heat ranking for Gelderland: the hottest cities from the Veluwe to the river region, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Gelderland right now is ${d.city} at ${round(d.value!)} °C. Sheltered by the Veluwe and along the river region, the heat builds up — this live ranking shows the ${d.count} warmest cities, updated hourly.`
          : "Where does Gelderland get hottest — on the Veluwe or in the river region? Once readings arrive, this live ranking orders the cities by temperature.",
      },
      de: {
        title: "Hitze in Gelderland – Live-Temperaturen",
        label: "Gelderland",
        metaTitle: "Hitze in Gelderland – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Gelderland: die heißesten Städte von der Veluwe bis ins Flussgebiet, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Gelderland gerade in ${d.city} mit ${round(d.value!)} °C. Im Windschatten der Veluwe und im Flussgebiet staut sich die Wärme – dieses Live-Ranking zeigt die ${d.count} wärmsten Städte, stündlich aktualisiert.`
          : "Wo wird es in Gelderland am heißesten – auf der Veluwe oder im Flussgebiet? Dieses Live-Ranking sortiert die Städte nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ── Limburg ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-limburg",
    kind: "storm",
    country: "NL",
    regionSlug: "limburg",
    regionEn: "Limburg",
    inSitemap: true,
    copy: {
      nl: {
        title: "Storm in Limburg – wind & regen live",
        label: "Limburg",
        metaTitle: "Storm in Limburg – de winderigste steden live",
        metaDesc: "Live windranglijst voor Nederlands Limburg: de winderigste steden langs de Maas en in het Heuvelland, van Maastricht tot Venlo, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `In Limburg waait het nu het hardst in ${d.city} – ${round(d.value!)} km/h. Langs de Maas en in het Heuvelland zet deze live ranglijst de ${d.count} winderigste steden van de provincie op een rij, elk uur gesorteerd.`
          : "Hoe stormachtig is het in Limburg, van Maastricht tot Venlo? Deze live ranglijst rangschikt de steden op windsnelheid zodra er weer metingen zijn.",
      },
      en: {
        title: "Storms in Limburg — Live Wind & Rain",
        label: "Limburg",
        metaTitle: "Storms in Limburg — the windiest cities live",
        metaDesc: "Live wind ranking for Dutch Limburg: the windiest cities along the Meuse and across the hill country, from Maastricht to Venlo, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Limburg right now is ${d.city} at ${round(d.value!)} km/h. Along the Meuse and across the hill country, this live ranking leads with the province's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it in Limburg, from Maastricht to Venlo? This live ranking orders the cities by wind speed once readings come in.",
      },
      de: {
        title: "Sturm in Limburg – Wind & Regen live",
        label: "Limburg",
        metaTitle: "Sturm in Limburg – die windigsten Städte live",
        metaDesc: "Live-Wind-Ranking für die niederländische Provinz Limburg: die windigsten Städte entlang der Maas und im Hügelland, von Maastricht bis Venlo, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `In Limburg weht es gerade in ${d.city} am kräftigsten – ${round(d.value!)} km/h. Entlang der Maas und über das Hügelland führt dieses Live-Ranking die ${d.count} windigsten Städte der Provinz, stündlich sortiert.`
          : "Wie stürmisch ist es in Limburg, von Maastricht bis Venlo? Dieses Live-Ranking ordnet die Städte nach Wind, sobald wieder Messwerte vorliegen.",
      },
    },
  },
  {
    slug: "heatwave-limburg",
    kind: "heat",
    country: "NL",
    regionSlug: "limburg",
    regionEn: "Limburg",
    inSitemap: true,
    copy: {
      nl: {
        title: "Hitte in Limburg – live temperaturen",
        label: "Limburg",
        metaTitle: "Hitte in Limburg – de heetste steden live",
        metaDesc: "Live hitteranglijst voor Nederlands Limburg: de heetste steden in het zuiden, van Maastricht tot Venlo, vaak het warmst van het land, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `Het heetst is het in Limburg nu in ${d.city} met ${round(d.value!)} °C. Het diepe zuiden is vaak de warmste hoek van Nederland – deze live ranglijst zet de ${d.count} heetste steden op een rij, elk uur bijgewerkt.`
          : "Waar loopt de hitte in Limburg het hoogst op – in het Maasdal of in het Heuvelland? Zodra er metingen zijn, sorteert deze live ranglijst de steden op temperatuur.",
      },
      en: {
        title: "Heatwave in Limburg — Live Temperatures",
        label: "Limburg",
        metaTitle: "Heatwave in Limburg — the hottest cities live",
        metaDesc: "Live heat ranking for Dutch Limburg: the hottest cities in the south, from Maastricht to Venlo, often the warmest in the country, updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Limburg right now is ${d.city} at ${round(d.value!)} °C. The deep south is often the warmest corner of the Netherlands — this live ranking lists the ${d.count} hottest cities, updated hourly.`
          : "Where does Limburg get hottest — the Meuse valley or the hill country? Once readings arrive, this live ranking orders the cities by temperature.",
      },
      de: {
        title: "Hitze in Limburg – Live-Temperaturen",
        label: "Limburg",
        metaTitle: "Hitze in Limburg – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für die niederländische Provinz Limburg: die heißesten Städte im Süden, von Maastricht bis Venlo, oft die wärmsten des Landes, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Limburg gerade in ${d.city} mit ${round(d.value!)} °C. Der tiefe Süden ist oft die wärmste Ecke der Niederlande – dieses Live-Ranking führt die ${d.count} heißesten Städte, stündlich aktualisiert.`
          : "Wo wird es in Limburg am heißesten – im Maastal oder im Hügelland? Dieses Live-Ranking sortiert die Städte nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ United States — largest states (country "US", English) ═════════════════════
  // ── California ───────────────────────────────────────────────────────────────
  {
    slug: "storm-california", kind: "storm", country: "US", regionSlug: "california", regionEn: "California", inSitemap: true,
    copy: {
      en: {
        title: "Storms in California — Live Wind & Rain",
        label: "California",
        metaTitle: "Storms in California — the windiest cities live",
        metaDesc: "Live wind ranking for California: the windiest cities from the Pacific coast through the Central Valley to the Sierra Nevada, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Right now the windiest city in California is ${d.city} at ${round(d.value!)} km/h. From the Pacific coast through the Central Valley to the Sierra Nevada, this live ranking tracks the state's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it from the Bay Area to the Southern California deserts? This live ranking orders Los Angeles, San Diego, San Francisco and more by wind once readings come in.",
      },
    },
  },
  {
    slug: "heatwave-california", kind: "heat", country: "US", regionSlug: "california", regionEn: "California", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in California — Live Temperatures",
        label: "California",
        metaTitle: "Heatwave in California — the hottest cities live",
        metaDesc: "Live heat ranking for California: the hottest cities from the Central Valley to the inland deserts, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in California right now is ${d.city} at ${round(d.value!)} °C. From the Central Valley to the inland deserts, this live ranking lists the state's ${d.count} warmest cities, updated hourly.`
          : "Where does California bake hottest — the Central Valley or the desert south-east? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Texas ────────────────────────────────────────────────────────────────────
  {
    slug: "storm-texas", kind: "storm", country: "US", regionSlug: "texas", regionEn: "Texas", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Texas — Live Wind & Rain",
        label: "Texas",
        metaTitle: "Storms in Texas — the windiest cities live",
        metaDesc: "Live wind ranking for Texas: the windiest cities from the Gulf Coast across the Hill Country to the Panhandle plains, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Texas's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Gulf Coast across the Hill Country to the Panhandle plains, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it from the Gulf Coast to the High Plains? This live ranking orders Houston, San Antonio, Dallas and more by wind speed once readings come in.",
      },
    },
  },
  {
    slug: "heatwave-texas", kind: "heat", country: "US", regionSlug: "texas", regionEn: "Texas", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Texas — Live Temperatures",
        label: "Texas",
        metaTitle: "Heatwave in Texas — the hottest cities live",
        metaDesc: "Live heat ranking for Texas: the hottest cities from South Texas to the Panhandle, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Texas right now is ${d.city} at ${round(d.value!)} °C. From South Texas to the Panhandle, this live ranking shows the state's ${d.count} hottest cities, refreshed hourly.`
          : "Where is Texas hottest — the Rio Grande or the Hill Country? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Florida ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-florida", kind: "storm", country: "US", regionSlug: "florida", regionEn: "Florida", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Florida — Live Wind & Rain",
        label: "Florida",
        metaTitle: "Storms in Florida — the windiest cities live",
        metaDesc: "Live wind ranking for Florida: the windiest cities along the Atlantic and Gulf coasts of the Sunshine State, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Florida's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Atlantic beaches to the Gulf Coast, this live ranking tracks the Sunshine State's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it along Florida's coasts, from Miami to Tampa? This live ranking orders the cities by wind as soon as readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-florida", kind: "heat", country: "US", regionSlug: "florida", regionEn: "Florida", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Florida — Live Temperatures",
        label: "Florida",
        metaTitle: "Heatwave in Florida — the hottest cities live",
        metaDesc: "Live heat ranking for Florida: the hottest cities across the humid peninsula from the Panhandle to the Keys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Florida right now is ${d.city} at ${round(d.value!)} °C. Across the humid peninsula from the Panhandle to the Keys, this live ranking lists the state's ${d.count} warmest cities, updated hourly.`
          : "Where is the Sunshine State hottest right now? Once readings arrive, this live ranking sorts Miami, Tampa, Orlando and more by temperature.",
      },
    },
  },
  // ── New York ─────────────────────────────────────────────────────────────────
  {
    slug: "storm-new-york", kind: "storm", country: "US", regionSlug: "new-york", regionEn: "New York", inSitemap: true,
    copy: {
      en: {
        title: "Storms in New York State — Live Wind & Rain",
        label: "New York",
        metaTitle: "Storms in New York State — the windiest cities live",
        metaDesc: "Live wind ranking for New York State: the windiest cities from New York City up the Hudson Valley to the Adirondacks and the Great Lakes, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in New York State right now is ${d.city} at ${round(d.value!)} km/h. From New York City up the Hudson Valley to the Adirondacks and the Great Lakes, this live ranking leads with the ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it from the five boroughs to Buffalo? This live ranking orders the state's cities by wind once readings come in.",
      },
    },
  },
  {
    slug: "heatwave-new-york", kind: "heat", country: "US", regionSlug: "new-york", regionEn: "New York", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in New York State — Live Temperatures",
        label: "New York",
        metaTitle: "Heatwave in New York State — the hottest cities live",
        metaDesc: "Live heat ranking for New York State: the hottest cities from the city's concrete canyons to the upstate valleys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in New York State right now is ${d.city} at ${round(d.value!)} °C. From the city's concrete canyons to the upstate valleys, this live ranking shows the ${d.count} warmest cities, updated hourly.`
          : "Where does New York State get hottest — the city or upstate? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Pennsylvania ─────────────────────────────────────────────────────────────
  {
    slug: "storm-pennsylvania", kind: "storm", country: "US", regionSlug: "pennsylvania", regionEn: "Pennsylvania", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Pennsylvania — Live Wind & Rain",
        label: "Pennsylvania",
        metaTitle: "Storms in Pennsylvania — the windiest cities live",
        metaDesc: "Live wind ranking for Pennsylvania: the windiest cities from Philadelphia across the Appalachians to Pittsburgh, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Pennsylvania's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From Philadelphia across the Appalachians to Pittsburgh, this live ranking tracks the state's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it between Philadelphia, the Poconos and Pittsburgh? This live ranking orders the cities by wind as soon as readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-pennsylvania", kind: "heat", country: "US", regionSlug: "pennsylvania", regionEn: "Pennsylvania", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Pennsylvania — Live Temperatures",
        label: "Pennsylvania",
        metaTitle: "Heatwave in Pennsylvania — the hottest cities live",
        metaDesc: "Live heat ranking for Pennsylvania: the hottest cities from the south-east lowlands to the Allegheny plateau, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Pennsylvania right now is ${d.city} at ${round(d.value!)} °C. From the south-east lowlands to the Allegheny plateau, this live ranking lists the state's ${d.count} warmest cities, updated hourly.`
          : "Where is Pennsylvania hottest — Philadelphia or the western valleys? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Illinois ─────────────────────────────────────────────────────────────────
  {
    slug: "storm-illinois", kind: "storm", country: "US", regionSlug: "illinois", regionEn: "Illinois", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Illinois — Live Wind & Rain",
        label: "Illinois",
        metaTitle: "Storms in Illinois — the windiest cities live",
        metaDesc: "Live wind ranking for Illinois: the windiest cities from the Chicago lakefront across the prairie to the Mississippi, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Illinois's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Chicago lakefront across the prairie to the Mississippi, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it across the Prairie State, from Chicago southward? This live ranking orders the cities by wind once readings come in.",
      },
    },
  },
  {
    slug: "heatwave-illinois", kind: "heat", country: "US", regionSlug: "illinois", regionEn: "Illinois", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Illinois — Live Temperatures",
        label: "Illinois",
        metaTitle: "Heatwave in Illinois — the hottest cities live",
        metaDesc: "Live heat ranking for Illinois: the hottest cities from the Chicago area down the prairie to the south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Illinois right now is ${d.city} at ${round(d.value!)} °C. From the Chicago area down the prairie to the south, this live ranking shows the state's ${d.count} warmest cities, updated hourly.`
          : "Where does Illinois get hottest — the lakefront or downstate? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Ohio ─────────────────────────────────────────────────────────────────────
  {
    slug: "storm-ohio", kind: "storm", country: "US", regionSlug: "ohio", regionEn: "Ohio", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Ohio — Live Wind & Rain",
        label: "Ohio",
        metaTitle: "Storms in Ohio — the windiest cities live",
        metaDesc: "Live wind ranking for Ohio: the windiest cities from the Lake Erie shore down to the Ohio River, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Ohio's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Lake Erie shore down to the Ohio River, this live ranking tracks the state's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it between Cleveland, Columbus and Cincinnati? This live ranking orders the cities by wind as soon as readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-ohio", kind: "heat", country: "US", regionSlug: "ohio", regionEn: "Ohio", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ohio — Live Temperatures",
        label: "Ohio",
        metaTitle: "Heatwave in Ohio — the hottest cities live",
        metaDesc: "Live heat ranking for Ohio: the hottest cities from the lakeshore to the river valleys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Ohio right now is ${d.city} at ${round(d.value!)} °C. From the lakeshore to the river valleys, this live ranking lists the state's ${d.count} warmest cities, updated hourly.`
          : "Where is Ohio hottest right now? Once readings arrive, this live ranking sorts Columbus, Cleveland, Cincinnati and more by temperature.",
      },
    },
  },
  // ── Georgia ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-georgia", kind: "storm", country: "US", regionSlug: "georgia", regionEn: "Georgia", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Georgia — Live Wind & Rain",
        label: "Georgia",
        metaTitle: "Storms in Georgia (US) — the windiest cities live",
        metaDesc: "Live wind ranking for the US state of Georgia: the windiest cities from the Atlantic coast to the Appalachian foothills, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Georgia's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Atlantic coast to the Appalachian foothills, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it from Atlanta to the Georgia coast? This live ranking orders the cities by wind once readings come in.",
      },
    },
  },
  {
    slug: "heatwave-georgia", kind: "heat", country: "US", regionSlug: "georgia", regionEn: "Georgia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Georgia — Live Temperatures",
        label: "Georgia",
        metaTitle: "Heatwave in Georgia (US) — the hottest cities live",
        metaDesc: "Live heat ranking for the US state of Georgia: the hottest cities across the humid Piedmont and the coastal plain, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Georgia right now is ${d.city} at ${round(d.value!)} °C. Across the humid Piedmont and the coastal plain, this live ranking shows the state's ${d.count} warmest cities, updated hourly.`
          : "Where does Georgia bake hottest — the Piedmont or the coastal plain? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── North Carolina ───────────────────────────────────────────────────────────
  {
    slug: "storm-north-carolina", kind: "storm", country: "US", regionSlug: "north-carolina", regionEn: "North Carolina", inSitemap: true,
    copy: {
      en: {
        title: "Storms in North Carolina — Live Wind & Rain",
        label: "North Carolina",
        metaTitle: "Storms in North Carolina — the windiest cities live",
        metaDesc: "Live wind ranking for North Carolina: the windiest cities from the Outer Banks across the Piedmont to the Blue Ridge, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `North Carolina's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Outer Banks across the Piedmont to the Blue Ridge, this live ranking tracks the state's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it from the coast to the mountains? This live ranking orders Charlotte, Raleigh, Greensboro and more by wind as soon as readings arrive.",
      },
    },
  },
  {
    slug: "heatwave-north-carolina", kind: "heat", country: "US", regionSlug: "north-carolina", regionEn: "North Carolina", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in North Carolina — Live Temperatures",
        label: "North Carolina",
        metaTitle: "Heatwave in North Carolina — the hottest cities live",
        metaDesc: "Live heat ranking for North Carolina: the hottest cities from the coastal plain up to the Appalachian foothills, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in North Carolina right now is ${d.city} at ${round(d.value!)} °C. From the coastal plain up to the Appalachian foothills, this live ranking lists the state's ${d.count} warmest cities, updated hourly.`
          : "Where is North Carolina hottest — the coastal plain or the Piedmont? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
    },
  },
  // ── Michigan ─────────────────────────────────────────────────────────────────
  {
    slug: "storm-michigan", kind: "storm", country: "US", regionSlug: "michigan", regionEn: "Michigan", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Michigan — Live Wind & Rain",
        label: "Michigan",
        metaTitle: "Storms in Michigan — the windiest cities live",
        metaDesc: "Live wind ranking for Michigan: the windiest cities ringed by the Great Lakes across both peninsulas, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Michigan's windiest city right now is ${d.city} at ${round(d.value!)} km/h. Ringed by the Great Lakes across both peninsulas, this live ranking leads with the state's ${d.count} windiest cities, sorted hourly.`
          : "How stormy is it from Detroit to the Upper Peninsula? This live ranking orders the cities by wind once the lake-effect readings come in.",
      },
    },
  },
  {
    slug: "heatwave-michigan", kind: "heat", country: "US", regionSlug: "michigan", regionEn: "Michigan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Michigan — Live Temperatures",
        label: "Michigan",
        metaTitle: "Heatwave in Michigan — the hottest cities live",
        metaDesc: "Live heat ranking for Michigan: the hottest cities from the southern metros to the Great Lakes shores, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Michigan right now is ${d.city} at ${round(d.value!)} °C. From the southern cities to the Great Lakes shores, this live ranking shows the state's ${d.count} warmest cities, updated hourly.`
          : "Where does Michigan get hottest right now? Once readings arrive, this live ranking sorts Detroit, Grand Rapids and more by temperature.",
      },
    },
  },
  // ══ Canada — largest provinces (country "CA", English + French) ═════════════════
  // ── Ontario ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-ontario", kind: "storm", country: "CA", regionSlug: "ontario", regionEn: "Ontario", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Ontario — Live Wind & Rain",
        label: "Ontario",
        metaTitle: "Storms in Ontario — the windiest cities live",
        metaDesc: "Live wind ranking for Ontario: the windiest cities from the Great Lakes shores to the northern reaches, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `The windiest city in Ontario right now is ${d.city} at ${round(d.value!)} km/h. From the Great Lakes shores to the northern reaches, this live ranking tracks the province's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it from Toronto to Ottawa and beyond? This live ranking orders Ontario's cities by wind once readings come in.",
      },
      fr: {
        title: "Tempêtes en Ontario — vent et pluie en direct",
        label: "Ontario",
        metaTitle: "Tempêtes en Ontario — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour l'Ontario\u00a0: les villes les plus venteuses, des rives des Grands Lacs jusqu'au Grand Nord, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Ontario, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. Des rives des Grands Lacs jusqu'au Grand Nord, ce classement en direct présente les ${d.count} villes les plus venteuses de la province, remis à jour chaque heure.`
          : "Quelle est la force du vent de Toronto à Ottawa ? Ce classement en direct trie les villes de l'Ontario selon le vent dès que les relevés arrivent.",
      },
    },
  },
  {
    slug: "heatwave-ontario", kind: "heat", country: "CA", regionSlug: "ontario", regionEn: "Ontario", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ontario — Live Temperatures",
        label: "Ontario",
        metaTitle: "Heatwave in Ontario — the hottest cities live",
        metaDesc: "Live heat ranking for Ontario: the hottest cities from the Great Lakes lowlands to the interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Ontario right now is ${d.city} at ${round(d.value!)} °C. From the humid Great Lakes lowlands to the interior, this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does Ontario get hottest — the Great Lakes corridor or the interior? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
      fr: {
        title: "Canicule en Ontario — températures en direct",
        label: "Ontario",
        metaTitle: "Canicule en Ontario — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour l'Ontario\u00a0: les villes les plus chaudes, des basses terres des Grands Lacs jusqu'à l'intérieur, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Ontario, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Des basses terres humides des Grands Lacs jusqu'à l'intérieur, ce classement en direct présente les ${d.count} villes les plus chaudes de la province, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Ontario — le corridor des Grands Lacs ou l'intérieur ? Ce classement en direct trie les villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ── Québec ───────────────────────────────────────────────────────────────────
  {
    slug: "storm-quebec", kind: "storm", country: "CA", regionSlug: "quebec", regionEn: "Quebec", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Quebec — Live Wind & Rain",
        label: "Quebec",
        metaTitle: "Storms in Quebec — the windiest cities live",
        metaDesc: "Live wind ranking for Quebec: the windiest cities from the St. Lawrence to the vast north, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `The windiest city in Quebec right now is ${d.city} at ${round(d.value!)} km/h. From the St. Lawrence valley to the vast north, this live ranking tracks the province's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it from Montreal to Quebec City? This live ranking orders the province's cities by wind once readings come in.",
      },
      fr: {
        title: "Tempêtes au Québec — vent et pluie en direct",
        label: "Québec",
        metaTitle: "Tempêtes au Québec — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour le Québec\u00a0: les villes les plus venteuses, du Saint-Laurent jusqu'aux vastes étendues du Nord, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Québec, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. Du Saint-Laurent jusqu'aux vastes étendues du Nord, ce classement en direct présente les ${d.count} villes les plus venteuses de la province, mis à jour chaque heure.`
          : "Quelle est la force du vent de Montréal à Québec ? Ce classement en direct trie les villes de la province selon le vent dès que les relevés arrivent.",
      },
    },
  },
  {
    slug: "heatwave-quebec", kind: "heat", country: "CA", regionSlug: "quebec", regionEn: "Quebec", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Quebec — Live Temperatures",
        label: "Quebec",
        metaTitle: "Heatwave in Quebec — the hottest cities live",
        metaDesc: "Live heat ranking for Quebec: the hottest cities along the St. Lawrence and across the south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Quebec right now is ${d.city} at ${round(d.value!)} °C. Along the St. Lawrence and across the populated south, this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does Quebec get hottest — Montreal or the St. Lawrence valley? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
      fr: {
        title: "Canicule au Québec — températures en direct",
        label: "Québec",
        metaTitle: "Canicule au Québec — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour le Québec\u00a0: les villes les plus chaudes, le long du Saint-Laurent et dans le sud habité, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Québec, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Le long du Saint-Laurent et dans le sud habité, ce classement en direct présente les ${d.count} villes les plus chaudes de la province, mis à jour chaque heure.`
          : "Où fait-il le plus chaud au Québec — Montréal ou la vallée du Saint-Laurent ? Ce classement en direct trie les villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ── British Columbia ─────────────────────────────────────────────────────────
  {
    slug: "storm-british-columbia", kind: "storm", country: "CA", regionSlug: "british-columbia", regionEn: "British Columbia", inSitemap: true,
    copy: {
      en: {
        title: "Storms in British Columbia — Live Wind & Rain",
        label: "British Columbia",
        metaTitle: "Storms in British Columbia — the windiest cities live",
        metaDesc: "Live wind ranking for British Columbia: the windiest cities from the Pacific coast across the Coast Mountains to the interior, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `The windiest city in British Columbia right now is ${d.city} at ${round(d.value!)} km/h. From the Pacific coast across the Coast Mountains to the interior, this live ranking tracks the province's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it from Vancouver to the Okanagan interior? This live ranking orders the province's cities by wind once readings come in.",
      },
      fr: {
        title: "Tempêtes en Colombie-Britannique — vent et pluie en direct",
        label: "Colombie-Britannique",
        metaTitle: "Tempêtes en Colombie-Britannique — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour la Colombie-Britannique\u00a0: les villes les plus venteuses, de la côte du Pacifique à l'intérieur en passant par la chaîne Côtière, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Colombie-Britannique, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. De la côte du Pacifique à l'intérieur, en passant par la chaîne Côtière, ce classement en direct présente les ${d.count} villes les plus venteuses de la province, mis à jour chaque heure.`
          : "Quelle est la force du vent de Vancouver jusqu'à l'intérieur de l'Okanagan ? Ce classement en direct trie les villes selon le vent dès que les relevés arrivent.",
      },
    },
  },
  {
    slug: "heatwave-british-columbia", kind: "heat", country: "CA", regionSlug: "british-columbia", regionEn: "British Columbia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in British Columbia — Live Temperatures",
        label: "British Columbia",
        metaTitle: "Heatwave in British Columbia — the hottest cities live",
        metaDesc: "Live heat ranking for British Columbia: the hottest cities from the coast to the Okanagan and the southern interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in British Columbia right now is ${d.city} at ${round(d.value!)} °C. Away from the cool coast, the Okanagan and southern interior heat up fast — this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does British Columbia get hottest — the coast or the Okanagan interior? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
      fr: {
        title: "Canicule en Colombie-Britannique — températures en direct",
        label: "Colombie-Britannique",
        metaTitle: "Canicule en Colombie-Britannique — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour la Colombie-Britannique\u00a0: les villes les plus chaudes, de la côte à l'Okanagan et à l'intérieur sud, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Colombie-Britannique, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Loin de la côte fraîche, l'Okanagan et l'intérieur sud se réchauffent vite — ce classement en direct présente les ${d.count} villes les plus chaudes de la province, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Colombie-Britannique — la côte ou l'intérieur de l'Okanagan ? Ce classement en direct trie les villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ── Alberta ──────────────────────────────────────────────────────────────────
  {
    slug: "storm-alberta", kind: "storm", country: "CA", regionSlug: "alberta", regionEn: "Alberta", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Alberta — Live Wind & Rain",
        label: "Alberta",
        metaTitle: "Storms in Alberta — the windiest cities live",
        metaDesc: "Live wind ranking for Alberta: the windiest cities from the Rocky Mountain foothills across the prairies, where chinook winds can roar, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Alberta's windiest city right now is ${d.city} at ${round(d.value!)} km/h. From the Rocky Mountain foothills — where chinook winds can roar — across the open prairies, this live ranking leads with the province's ${d.count} windiest cities, sorted hourly.`
          : "How windy is it from Calgary's foothills to the prairies? This live ranking orders the province's cities by wind once readings come in.",
      },
      fr: {
        title: "Tempêtes en Alberta — vent et pluie en direct",
        label: "Alberta",
        metaTitle: "Tempêtes en Alberta — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour l'Alberta\u00a0: les villes les plus venteuses, des contreforts des Rocheuses aux Prairies balayées par les vents chinook, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Alberta, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. Des contreforts des Rocheuses — où soufflent les vents chinook — jusqu'aux vastes Prairies, ce classement en direct présente les ${d.count} villes les plus venteuses de la province, mis à jour chaque heure.`
          : "Quelle est la force du vent des contreforts de Calgary jusqu'aux Prairies ? Ce classement en direct trie les villes selon le vent dès que les relevés arrivent.",
      },
    },
  },
  {
    slug: "heatwave-alberta", kind: "heat", country: "CA", regionSlug: "alberta", regionEn: "Alberta", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Alberta — Live Temperatures",
        label: "Alberta",
        metaTitle: "Heatwave in Alberta — the hottest cities live",
        metaDesc: "Live heat ranking for Alberta: the hottest cities across the sunny prairies and the southern grasslands, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Alberta right now is ${d.city} at ${round(d.value!)} °C. Across the sunny prairies and the southern grasslands, this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does Alberta get hottest — the southern grasslands or the prairie cities? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
      fr: {
        title: "Canicule en Alberta — températures en direct",
        label: "Alberta",
        metaTitle: "Canicule en Alberta — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour l'Alberta\u00a0: les villes les plus chaudes des Prairies ensoleillées et des prairies du sud, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Alberta, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Dans les Prairies ensoleillées et les prairies du sud, ce classement en direct présente les ${d.count} villes les plus chaudes de la province, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Alberta — les prairies du sud ou les villes des Prairies ? Ce classement en direct trie les villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ── Manitoba ─────────────────────────────────────────────────────────────────
  {
    slug: "storm-manitoba", kind: "storm", country: "CA", regionSlug: "manitoba", regionEn: "Manitoba", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Manitoba — Live Wind & Rain",
        label: "Manitoba",
        metaTitle: "Storms in Manitoba — the windiest cities live",
        metaDesc: "Live wind ranking for Manitoba: the windiest cities across the wide-open prairies under big skies, sorted by gusts and updated hourly.",
        lead: (d) => d.city
          ? `Manitoba's windiest city right now is ${d.city} at ${round(d.value!)} km/h. Across the wide-open prairies under big skies, this live ranking tracks the province's ${d.count} windiest cities, re-sorted every hour.`
          : "How windy is it across the Manitoba prairies, from Winnipeg outward? This live ranking orders the cities by wind once readings come in.",
      },
      fr: {
        title: "Tempêtes au Manitoba — vent et pluie en direct",
        label: "Manitoba",
        metaTitle: "Tempêtes au Manitoba — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour le Manitoba\u00a0: les villes les plus venteuses des vastes Prairies sous un grand ciel, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Manitoba, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. Sur les vastes Prairies, sous un ciel immense, ce classement en direct présente les ${d.count} villes les plus venteuses de la province, mis à jour chaque heure.`
          : "Quelle est la force du vent sur les Prairies du Manitoba, depuis Winnipeg ? Ce classement en direct trie les villes selon le vent dès que les relevés arrivent.",
      },
    },
  },
  {
    slug: "heatwave-manitoba", kind: "heat", country: "CA", regionSlug: "manitoba", regionEn: "Manitoba", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Manitoba — Live Temperatures",
        label: "Manitoba",
        metaTitle: "Heatwave in Manitoba — the hottest cities live",
        metaDesc: "Live heat ranking for Manitoba: the hottest cities across the southern prairies, where summer heat can spike, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Manitoba right now is ${d.city} at ${round(d.value!)} °C. Across the southern prairies, where summer heat can spike hard, this live ranking lists the province's ${d.count} warmest cities, updated hourly.`
          : "Where does Manitoba get hottest across the southern prairies? Once readings arrive, this live ranking sorts the cities by temperature.",
      },
      fr: {
        title: "Canicule au Manitoba — températures en direct",
        label: "Manitoba",
        metaTitle: "Canicule au Manitoba — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour le Manitoba\u00a0: les villes les plus chaudes des Prairies du sud, où la chaleur estivale peut grimper, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Manitoba, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Sur les Prairies du sud, où la chaleur estivale peut grimper fort, ce classement en direct présente les ${d.count} villes les plus chaudes de la province, mis à jour chaque heure.`
          : "Où fait-il le plus chaud au Manitoba, sur les Prairies du sud ? Ce classement en direct trie les villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ Tunisia — whole-country heat ranking (country "TN", en+ar+fr+de) ════════════
  {
    slug: "heatwave-tunisia", kind: "heat", country: "TN", wholeCountry: true, regionSlug: "tunisia", regionEn: "Tunisia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Tunisia — Live Temperatures",
        label: "Tunisia",
        metaTitle: "Heatwave in Tunisia — the hottest cities live",
        metaDesc: "Live heat ranking for Tunisia: the hottest cities from the Mediterranean coast to the Saharan south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Tunisia right now is ${d.city} at ${round(d.value!)} °C. From the Mediterranean coast to the edge of the Sahara, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Tunisia hottest right now — the coast or the Saharan south? Once readings arrive, this live ranking sorts Tunis, Sfax, Sousse and more by temperature.",
      },
      ar: {
        title: "موجة حر في تونس — درجات الحرارة المباشرة",
        label: "تونس",
        metaTitle: "موجة حر في تونس — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في تونس: أحرّ المدن من الساحل المتوسطي حتى الجنوب الصحراوي، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في تونس الآن هي ${d.city} عند ${round(d.value!)} °C. من الساحل المتوسطي إلى أطراف الصحراء، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في تونس الآن — على الساحل أم في الجنوب الصحراوي؟ يرتّب هذا التصنيف المباشر تونس وصفاقس وسوسة وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
      fr: {
        title: "Canicule en Tunisie — températures en direct",
        label: "Tunisie",
        metaTitle: "Canicule en Tunisie — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour la Tunisie\u00a0: les villes les plus chaudes, du littoral méditerranéen jusqu'au sud saharien, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Tunisie, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Du littoral méditerranéen jusqu'aux portes du Sahara, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Tunisie — sur le littoral ou dans le sud saharien ? Ce classement en direct trie Tunis, Sfax, Sousse et d'autres villes selon la température dès que les relevés arrivent.",
      },
      de: {
        title: "Hitze in Tunesien – Live-Temperaturen",
        label: "Tunesien",
        metaTitle: "Hitze in Tunesien – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Tunesien: die heißesten Städte von der Mittelmeerküste bis in den saharischen Süden, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Tunesien gerade in ${d.city} mit ${round(d.value!)} °C. Von der Mittelmeerküste bis an den Rand der Sahara führt dieses Live-Ranking die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo wird es in Tunesien am heißesten – an der Küste oder im saharischen Süden? Dieses Live-Ranking sortiert Tunis, Sfax, Sousse & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ Qatar — whole-country heat ranking (country "QA", en+ar) ═════════════════════
  {
    slug: "heatwave-qatar", kind: "heat", country: "QA", wholeCountry: true, regionSlug: "qatar", regionEn: "Qatar", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Qatar — Live Temperatures",
        label: "Qatar",
        metaTitle: "Heatwave in Qatar — the hottest cities live",
        metaDesc: "Live heat ranking for Qatar: the hottest cities on the Gulf peninsula, from Doha to the desert interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Qatar right now is ${d.city} at ${round(d.value!)} °C. From Doha on the Gulf coast to the desert interior, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Qatar hottest right now — the humid Gulf coast or the desert interior? Once readings arrive, this live ranking sorts Doha, Al Rayyan, Al Wakrah and more by temperature.",
      },
      ar: {
        title: "موجة حر في قطر — درجات الحرارة المباشرة",
        label: "قطر",
        metaTitle: "موجة حر في قطر — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في قطر: أحرّ المدن على شبه الجزيرة الخليجية، من الدوحة إلى الداخل الصحراوي، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في قطر الآن هي ${d.city} عند ${round(d.value!)} °C. من الدوحة على ساحل الخليج إلى الداخل الصحراوي، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في قطر الآن — على ساحل الخليج الرطب أم في الداخل الصحراوي؟ يرتّب هذا التصنيف المباشر الدوحة والريّان والوكرة وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Kuwait — whole-country heat ranking (country "KW", en+ar) ════════════════════
  {
    slug: "heatwave-kuwait", kind: "heat", country: "KW", wholeCountry: true, regionSlug: "kuwait", regionEn: "Kuwait", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Kuwait — Live Temperatures",
        label: "Kuwait",
        metaTitle: "Heatwave in Kuwait — the hottest cities live",
        metaDesc: "Live heat ranking for Kuwait: the hottest cities at the head of the Gulf, among the hottest places on Earth, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Kuwait right now is ${d.city} at ${round(d.value!)} °C. At the head of the Gulf — where summer readings rank among the highest on Earth — this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "How fierce is Kuwait's heat right now? Once readings arrive, this live ranking sorts Kuwait City, Al Ahmadi, Hawalli and more by temperature.",
      },
      ar: {
        title: "موجة حر في الكويت — درجات الحرارة المباشرة",
        label: "الكويت",
        metaTitle: "موجة حر في الكويت — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في الكويت: أحرّ المدن في رأس الخليج، من بين أشدّ البقاع حرارةً على الأرض، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في الكويت الآن هي ${d.city} عند ${round(d.value!)} °C. في رأس الخليج، حيث تُعدّ قراءات الصيف من الأعلى على الأرض، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "كم تبلغ شدّة الحرّ في الكويت الآن؟ يرتّب هذا التصنيف المباشر مدينة الكويت والأحمدي وحولي وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Saudi Arabia — whole-country heat ranking (country "SA", en+ar) ══════════════
  {
    slug: "heatwave-saudi-arabia", kind: "heat", country: "SA", wholeCountry: true, regionSlug: "saudi-arabia", regionEn: "Saudi Arabia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Saudi Arabia — Live Temperatures",
        label: "Saudi Arabia",
        metaTitle: "Heatwave in Saudi Arabia — the hottest cities live",
        metaDesc: "Live heat ranking for Saudi Arabia: the hottest cities from the Red Sea coast across the Arabian desert to Riyadh, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Saudi Arabia right now is ${d.city} at ${round(d.value!)} °C. From the Red Sea coast across the Arabian desert to Riyadh, this live ranking lists the kingdom's ${d.count} hottest cities, updated hourly.`
          : "Where is Saudi Arabia hottest right now — the Red Sea coast or the desert interior? Once readings arrive, this live ranking sorts Riyadh, Jeddah, Mecca and more by temperature.",
      },
      ar: {
        title: "موجة حر في السعودية — درجات الحرارة المباشرة",
        label: "السعودية",
        metaTitle: "موجة حر في السعودية — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في السعودية: أحرّ المدن من ساحل البحر الأحمر عبر الصحراء العربية حتى الرياض، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في السعودية الآن هي ${d.city} عند ${round(d.value!)} °C. من ساحل البحر الأحمر عبر الصحراء العربية حتى الرياض، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في المملكة، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في السعودية الآن — على ساحل البحر الأحمر أم في الداخل الصحراوي؟ يرتّب هذا التصنيف المباشر الرياض وجدة ومكة وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Bahrain — whole-country heat ranking (country "BH", en+ar) ═══════════════════
  {
    slug: "heatwave-bahrain", kind: "heat", country: "BH", wholeCountry: true, regionSlug: "bahrain", regionEn: "Bahrain", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Bahrain — Live Temperatures",
        label: "Bahrain",
        metaTitle: "Heatwave in Bahrain — the hottest towns live",
        metaDesc: "Live heat ranking for Bahrain: the hottest towns across the Gulf island, from Manama to the south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Bahrain right now is ${d.city} at ${round(d.value!)} °C. Across the low Gulf island — where humidity makes the heat bite harder — this live ranking lists the country's ${d.count} hottest towns, updated hourly.`
          : "How intense is Bahrain's heat right now? Once readings arrive, this live ranking sorts Manama, Riffa, Muharraq and more by temperature.",
      },
      ar: {
        title: "موجة حر في البحرين — درجات الحرارة المباشرة",
        label: "البحرين",
        metaTitle: "موجة حر في البحرين — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في البحرين: أحرّ المدن في الجزيرة الخليجية، من المنامة إلى الجنوب، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في البحرين الآن هي ${d.city} عند ${round(d.value!)} °C. في الجزيرة الخليجية المنخفضة، حيث تزيد الرطوبة من وطأة الحرّ، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "كم تبلغ شدّة الحرّ في البحرين الآن؟ يرتّب هذا التصنيف المباشر المنامة والرفاع والمحرّق وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Morocco — whole-country heat ranking (country "MA", en+ar+fr) ════════════════
  {
    slug: "heatwave-morocco", kind: "heat", country: "MA", wholeCountry: true, regionSlug: "morocco", regionEn: "Morocco", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Morocco — Live Temperatures",
        label: "Morocco",
        metaTitle: "Heatwave in Morocco — the hottest cities live",
        metaDesc: "Live heat ranking for Morocco: the hottest cities from the Atlantic coast across the Atlas to the Saharan south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Morocco right now is ${d.city} at ${round(d.value!)} °C. From the Atlantic coast across the Atlas ranges to the Saharan south, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Morocco hottest right now — the Atlantic coast or the pre-Saharan plains? Once readings arrive, this live ranking sorts Marrakesh, Casablanca, Fès and more by temperature.",
      },
      ar: {
        title: "موجة حر في المغرب — درجات الحرارة المباشرة",
        label: "المغرب",
        metaTitle: "موجة حر في المغرب — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في المغرب: أحرّ المدن من ساحل المحيط الأطلسي عبر الأطلس حتى الجنوب الصحراوي، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في المغرب الآن هي ${d.city} عند ${round(d.value!)} °C. من ساحل الأطلسي عبر سلاسل الأطلس حتى الجنوب الصحراوي، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في المغرب الآن — على الساحل الأطلسي أم في السهول شبه الصحراوية؟ يرتّب هذا التصنيف المباشر مراكش والدار البيضاء وفاس وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
      fr: {
        title: "Canicule au Maroc — températures en direct",
        label: "Maroc",
        metaTitle: "Canicule au Maroc — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour le Maroc\u00a0: les villes les plus chaudes, du littoral atlantique jusqu'au sud saharien en passant par l'Atlas, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Maroc, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Du littoral atlantique aux chaînes de l'Atlas jusqu'au sud saharien, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud au Maroc — sur le littoral atlantique ou dans les plaines présahariennes ? Ce classement en direct trie Marrakech, Casablanca, Fès et d'autres villes selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ Morocco — whole-country DROUGHT ranking (country "MA") ═══════════════════════════════════════════════════════════
  {
    slug: "dry-spell-morocco", kind: "drought", country: "MA", wholeCountry: true, regionSlug: "morocco", regionEn: "Morocco", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Morocco — Live Ranking",
        label: "Morocco",
        metaTitle: "Dry spell in Morocco — the longest run without rain",
        metaDesc: "Live dry-spell ranking for Morocco: where it has gone longest without rain, from the Atlantic plains across the Atlas to the pre-Saharan south, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Morocco is running at ${d.city}, ${round(d.value!)} days since the last real rain. The country takes its rain in one winter window off the Atlantic, and what falls on the High Atlas as snow decides months later how much the Oum Er-Rbia and the Sebou carry down to the plains. ${d.count} cities ranked by days since rain.`
          : "A run of dry winters pulled Al Massira, the second-largest reservoir in the country, down to a few per cent of its capacity, and the cereal harvest fell with it. This ranking follows the current run city by city, counting days since the last millimetre, as soon as readings land.",
      },
    },
  },
  // ══ Egypt — whole-country heat ranking (country "EG", en+ar) ═════════════════════
  {
    slug: "heatwave-egypt", kind: "heat", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Egypt — Live Temperatures",
        label: "Egypt",
        metaTitle: "Heatwave in Egypt — the hottest cities live",
        metaDesc: "Live heat ranking for Egypt: the hottest cities along the Nile and across the desert, from Cairo to Aswan, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Egypt right now is ${d.city} at ${round(d.value!)} °C. Along the Nile and across the surrounding desert, from Cairo down to Aswan, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Egypt hottest right now — the Nile Delta or the southern desert? Once readings arrive, this live ranking sorts Cairo, Giza, Luxor, Aswan and more by temperature.",
      },
      ar: {
        title: "موجة حر في مصر — درجات الحرارة المباشرة",
        label: "مصر",
        metaTitle: "موجة حر في مصر — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في مصر: أحرّ المدن على ضفاف النيل وعبر الصحراء، من القاهرة إلى أسوان، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في مصر الآن هي ${d.city} عند ${round(d.value!)} °C. على ضفاف النيل وعبر الصحراء المحيطة، من القاهرة حتى أسوان، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في مصر الآن — في دلتا النيل أم في الصحراء الجنوبية؟ يرتّب هذا التصنيف المباشر القاهرة والجيزة والأقصر وأسوان وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Italy — whole-country heat ranking (country "IT", en+it) ═════════════════════
  {
    slug: "heatwave-italy", kind: "heat", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Italy — Live Temperatures",
        label: "Italy",
        metaTitle: "Heatwave in Italy — the hottest cities live",
        metaDesc: "Live heat ranking for Italy: the hottest cities from the Po valley down to Sicily and Sardinia, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Italy right now is ${d.city} at ${round(d.value!)} °C. From the sultry Po valley down to Sicily and Sardinia, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Italy hottest right now — the Po valley or the southern islands? Once readings arrive, this live ranking sorts Rome, Milan, Naples, Palermo and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Italia — temperature in diretta",
        label: "Italia",
        metaTitle: "Ondata di caldo in Italia — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per l'Italia: le città più calde dalla Pianura Padana fino a Sicilia e Sardegna, ordinate per temperatura e aggiornate ogni ora.",
        lead: (d) => d.city
          ? `In Italia la città più calda in questo momento è ${d.city} con ${round(d.value!)} °C. Dalla Pianura Padana afosa fino a Sicilia e Sardegna, questa classifica in diretta elenca le ${d.count} città più calde del Paese, aggiornata ogni ora.`
          : "Dove fa più caldo in Italia adesso — nella Pianura Padana o nelle isole del Sud? Appena arrivano i dati, questa classifica in diretta ordina Roma, Milano, Napoli, Palermo e altre per temperatura.",
      },
    },
  },
  // ══ Spain — whole-country heat ranking (country "ES", en+es) ═════════════════════
  {
    slug: "heatwave-spain", kind: "heat", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Spain — Live Temperatures",
        label: "Spain",
        metaTitle: "Heatwave in Spain — the hottest cities live",
        metaDesc: "Live heat ranking for Spain: the hottest cities from the Guadalquivir basin of Andalusia to the central meseta, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Spain right now is ${d.city} at ${round(d.value!)} °C. From the Guadalquivir basin of Andalusia — among Europe's hottest corners — to the central meseta, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Spain hottest right now — Andalusia's Guadalquivir valley or the central plateau? Once readings arrive, this live ranking sorts Seville, Córdoba, Madrid and more by temperature.",
      },
      es: {
        title: "Ola de calor en España — temperaturas en directo",
        label: "España",
        metaTitle: "Ola de calor en España — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para España: las ciudades más calurosas, del valle del Guadalquivir en Andalucía a la meseta central, ordenadas por temperatura y actualizadas cada hora.",
        lead: (d) => d.city
          ? `En España, la ciudad más calurosa en este momento es ${d.city} con ${round(d.value!)} °C. Del valle del Guadalquivir en Andalucía —uno de los rincones más cálidos de Europa— a la meseta central, esta clasificación en directo muestra las ${d.count} ciudades más calurosas del país, actualizada cada hora.`
          : "¿Dónde hace más calor en España ahora mismo, en el valle del Guadalquivir o en la meseta? En cuanto llegan los datos, esta clasificación en directo ordena Sevilla, Córdoba, Madrid y más por temperatura.",
      },
    },
  },
  // ══ Portugal — whole-country heat ranking (country "PT", en+pt) ══════════════════
  {
    slug: "heatwave-portugal", kind: "heat", country: "PT", wholeCountry: true, regionSlug: "portugal", regionEn: "Portugal", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Portugal — Live Temperatures",
        label: "Portugal",
        metaTitle: "Heatwave in Portugal — the hottest cities live",
        metaDesc: "Live heat ranking for Portugal: the hottest cities from the Alentejo plains to the Algarve and the interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Portugal right now is ${d.city} at ${round(d.value!)} °C. From the baking Alentejo plains to the Algarve and the interior, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Portugal hottest right now — the Alentejo interior or the Algarve? Once readings arrive, this live ranking sorts Lisbon, Évora, Beja, Faro and more by temperature.",
      },
      pt: {
        title: "Onda de calor em Portugal — temperaturas em direto",
        label: "Portugal",
        metaTitle: "Onda de calor em Portugal — as cidades mais quentes em direto",
        metaDesc: "Classificação do calor em direto para Portugal: as cidades mais quentes, das planícies do Alentejo ao Algarve e ao interior, ordenadas por temperatura e atualizadas de hora a hora.",
        lead: (d) => d.city
          ? `Em Portugal, a cidade mais quente neste momento é ${d.city} com ${round(d.value!)} °C. Das planícies escaldantes do Alentejo ao Algarve e ao interior, esta classificação em direto apresenta as ${d.count} cidades mais quentes do país, atualizada de hora a hora.`
          : "Onde está mais quente em Portugal agora — no interior alentejano ou no Algarve? Assim que chegam os dados, esta classificação em direto ordena Lisboa, Évora, Beja, Faro e outras por temperatura.",
      },
    },
  },
  // ══ Luxembourg — whole-country heat ranking (country "LU", en+fr+de) ═════════════
  {
    slug: "heatwave-luxembourg", kind: "heat", country: "LU", wholeCountry: true, regionSlug: "luxembourg", regionEn: "Luxembourg", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Luxembourg — Live Temperatures",
        label: "Luxembourg",
        metaTitle: "Heatwave in Luxembourg — the hottest towns live",
        metaDesc: "Live heat ranking for Luxembourg: the hottest towns from the Moselle valley to the capital and the Éislek, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Luxembourg right now is ${d.city} at ${round(d.value!)} °C. From the sheltered Moselle valley to the capital and the Éislek uplands, this live ranking lists the Grand Duchy's ${d.count} hottest towns, updated hourly.`
          : "Where is Luxembourg hottest right now — the Moselle valley or the capital? Once readings arrive, this live ranking sorts Luxembourg City, Esch-sur-Alzette, Differdange and more by temperature.",
      },
      fr: {
        title: "Canicule au Luxembourg — températures en direct",
        label: "Luxembourg",
        metaTitle: "Canicule au Luxembourg — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour le Luxembourg\u00a0: les villes les plus chaudes, de la vallée de la Moselle à la capitale et à l'Éislek, mises à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Luxembourg, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. De la vallée abritée de la Moselle à la capitale et à l'Éislek, ce classement en direct présente les ${d.count} villes les plus chaudes du Grand-Duché, mis à jour chaque heure.`
          : "Où fait-il le plus chaud au Luxembourg — dans la vallée de la Moselle ou dans la capitale ? Ce classement en direct trie Luxembourg, Esch-sur-Alzette, Differdange et d'autres selon la température dès que les relevés arrivent.",
      },
      de: {
        title: "Hitze in Luxemburg – Live-Temperaturen",
        label: "Luxemburg",
        metaTitle: "Hitze in Luxemburg – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für Luxemburg: die heißesten Städte vom Moseltal über die Hauptstadt bis ins Éislek, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in Luxemburg gerade in ${d.city} mit ${round(d.value!)} °C. Vom geschützten Moseltal über die Hauptstadt bis ins Éislek führt dieses Live-Ranking die ${d.count} heißesten Städte des Großherzogtums, stündlich aktualisiert.`
          : "Wo wird es in Luxemburg am heißesten – im Moseltal oder in der Hauptstadt? Dieses Live-Ranking sortiert Luxemburg-Stadt, Esch-sur-Alzette, Differdingen & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ United Arab Emirates — whole-country heat ranking (country "AE", en+ar) ══════
  {
    slug: "heatwave-uae", kind: "heat", country: "AE", wholeCountry: true, regionSlug: "united-arab-emirates", regionEn: "United Arab Emirates", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the UAE — Live Temperatures",
        label: "United Arab Emirates",
        metaTitle: "Heatwave in the UAE — the hottest cities live",
        metaDesc: "Live heat ranking for the United Arab Emirates: the hottest cities from the Gulf coast to the desert interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in the UAE right now is ${d.city} at ${round(d.value!)} °C. From the humid Gulf coast to the desert interior, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is the UAE hottest right now — the humid coast or the desert interior? Once readings arrive, this live ranking sorts Dubai, Abu Dhabi, Sharjah, Al Ain and more by temperature.",
      },
      ar: {
        title: "موجة حر في الإمارات — درجات الحرارة المباشرة",
        label: "الإمارات",
        metaTitle: "موجة حر في الإمارات — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في الإمارات العربية المتحدة: أحرّ المدن من ساحل الخليج إلى الداخل الصحراوي، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في الإمارات الآن هي ${d.city} عند ${round(d.value!)} °C. من ساحل الخليج الرطب إلى الداخل الصحراوي، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في الإمارات الآن — على الساحل الرطب أم في الداخل الصحراوي؟ يرتّب هذا التصنيف المباشر دبي وأبوظبي والشارقة والعين وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Oman — whole-country heat ranking (country "OM", en+ar) ══════════════════════
  {
    slug: "heatwave-oman", kind: "heat", country: "OM", wholeCountry: true, regionSlug: "oman", regionEn: "Oman", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Oman — Live Temperatures",
        label: "Oman",
        metaTitle: "Heatwave in Oman — the hottest cities live",
        metaDesc: "Live heat ranking for Oman: the hottest cities from the Batinah coast to the interior desert and the Hajar mountains, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Oman right now is ${d.city} at ${round(d.value!)} °C. From the Batinah coast to the interior desert and the Hajar mountains, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Oman hottest right now — the coast or the interior desert? Once readings arrive, this live ranking sorts Muscat, Seeb, Salalah, Sohar and more by temperature.",
      },
      ar: {
        title: "موجة حر في عُمان — درجات الحرارة المباشرة",
        label: "عُمان",
        metaTitle: "موجة حر في عُمان — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في سلطنة عُمان: أحرّ المدن من ساحل الباطنة إلى الداخل الصحراوي وجبال الحجر، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في عُمان الآن هي ${d.city} عند ${round(d.value!)} °C. من ساحل الباطنة إلى الداخل الصحراوي وجبال الحجر، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في عُمان الآن — على الساحل أم في الداخل الصحراوي؟ يرتّب هذا التصنيف المباشر مسقط والسيب وصلالة وصحار وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Iraq — whole-country heat ranking (country "IQ", en+ar) ══════════════════════
  {
    slug: "heatwave-iraq", kind: "heat", country: "IQ", wholeCountry: true, regionSlug: "iraq", regionEn: "Iraq", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Iraq — Live Temperatures",
        label: "Iraq",
        metaTitle: "Heatwave in Iraq — the hottest cities live",
        metaDesc: "Live heat ranking for Iraq: the hottest cities across the Mesopotamian plain, from Baghdad to Basra — among the hottest on Earth — sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Iraq right now is ${d.city} at ${round(d.value!)} °C. Across the Mesopotamian plain between the Tigris and Euphrates — where Basra ranks among Earth's hottest cities — this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Iraq hottest right now — Baghdad or the southern plains around Basra? Once readings arrive, this live ranking sorts Baghdad, Basra, Mosul and more by temperature.",
      },
      ar: {
        title: "موجة حر في العراق — درجات الحرارة المباشرة",
        label: "العراق",
        metaTitle: "موجة حر في العراق — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في العراق: أحرّ المدن في سهل ما بين النهرين، من بغداد إلى البصرة — من بين الأحرّ على الأرض — مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في العراق الآن هي ${d.city} عند ${round(d.value!)} °C. في سهل ما بين النهرين بين دجلة والفرات، حيث تُعدّ البصرة من أحرّ مدن الأرض، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في العراق الآن — في بغداد أم في السهول الجنوبية حول البصرة؟ يرتّب هذا التصنيف المباشر بغداد والبصرة والموصل وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
    },
  },
  // ══ Algeria — whole-country heat ranking (country "DZ", en+ar+fr) ════════════════
  {
    slug: "heatwave-algeria", kind: "heat", country: "DZ", wholeCountry: true, regionSlug: "algeria", regionEn: "Algeria", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Algeria — Live Temperatures",
        label: "Algeria",
        metaTitle: "Heatwave in Algeria — the hottest cities live",
        metaDesc: "Live heat ranking for Algeria: the hottest cities from the Mediterranean coast across the high plateaus to the Saharan south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Algeria right now is ${d.city} at ${round(d.value!)} °C. From the Mediterranean coast across the high plateaus to the Saharan south, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Algeria hottest right now — the coast or the Saharan south? Once readings arrive, this live ranking sorts Algiers, Oran, Constantine, Ouargla and more by temperature.",
      },
      ar: {
        title: "موجة حر في الجزائر — درجات الحرارة المباشرة",
        label: "الجزائر",
        metaTitle: "موجة حر في الجزائر — أحرّ المدن مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة في الجزائر: أحرّ المدن من الساحل المتوسطي عبر الهضاب العليا إلى الجنوب الصحراوي، مرتَّبة حسب درجة الحرارة وتُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أحرّ مدينة في الجزائر الآن هي ${d.city} عند ${round(d.value!)} °C. من الساحل المتوسطي عبر الهضاب العليا إلى الجنوب الصحراوي، يعرض هذا التصنيف المباشر أحرّ ${d.count} مدينة في البلاد، ويُحدَّث كل ساعة.`
          : "أين تشتدّ الحرارة في الجزائر الآن — على الساحل أم في الجنوب الصحراوي؟ يرتّب هذا التصنيف المباشر الجزائر ووهران وقسنطينة وورقلة وغيرها حسب درجة الحرارة فور توفّر القياسات.",
      },
      fr: {
        title: "Canicule en Algérie — températures en direct",
        label: "Algérie",
        metaTitle: "Canicule en Algérie — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour l'Algérie\u00a0: les villes les plus chaudes, du littoral méditerranéen jusqu'au sud saharien, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Algérie, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Du littoral méditerranéen aux hauts plateaux jusqu'au sud saharien, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Algérie — sur le littoral ou dans le sud saharien ? Ce classement en direct trie Alger, Oran, Constantine, Ouargla et d'autres selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ France — whole-country heat ranking (country "FR", en+fr) ════════════════════
  {
    slug: "heatwave-france", kind: "heat", country: "FR", wholeCountry: true, regionSlug: "france", regionEn: "France", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in France — Live Temperatures",
        label: "France",
        metaTitle: "Heatwave in France — the hottest cities live",
        metaDesc: "Live heat ranking for France: the hottest cities from the Rhône valley to the Mediterranean south and the south-west, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in France right now is ${d.city} at ${round(d.value!)} °C. From the Rhône valley to the Mediterranean south and the south-western plains, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is France hottest right now — the Rhône valley or the Mediterranean south? Once readings arrive, this live ranking sorts Paris, Marseille, Lyon, Toulouse and more by temperature.",
      },
      fr: {
        title: "Canicule en France — températures en direct",
        label: "France",
        metaTitle: "Canicule en France — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour la France\u00a0: les villes les plus chaudes, de la vallée du Rhône au sud méditerranéen et au Sud-Ouest, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En France, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. De la vallée du Rhône au sud méditerranéen et aux plaines du Sud-Ouest, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en France — dans la vallée du Rhône ou dans le sud méditerranéen ? Ce classement en direct trie Paris, Marseille, Lyon, Toulouse et d'autres selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ Greece — whole-country heat ranking (country "GR", en+el) ════════════════════
  {
    slug: "heatwave-greece", kind: "heat", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Greece — Live Temperatures",
        label: "Greece",
        metaTitle: "Heatwave in Greece — the hottest cities live",
        metaDesc: "Live heat ranking for Greece: the hottest cities from the Thessaly plain to the Aegean islands and Crete, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Greece right now is ${d.city} at ${round(d.value!)} °C. From the inland Thessaly plain to the Aegean islands and Crete, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Greece hottest right now — the inland plains or the Aegean islands? Once readings arrive, this live ranking sorts Athens, Thessaloniki, Larissa and more by temperature.",
      },
      el: {
        title: "Καύσωνας στην Ελλάδα — θερμοκρασίες σε πραγματικό χρόνο",
        label: "Ελλάδα",
        metaTitle: "Καύσωνας στην Ελλάδα — οι πιο ζεστές πόλεις τώρα",
        metaDesc: "Ζωντανή κατάταξη ζέστης για την Ελλάδα: οι πιο ζεστές πόλεις από τον θεσσαλικό κάμπο ως τα νησιά του Αιγαίου και την Κρήτη, ταξινομημένες κατά θερμοκρασία και ενημερωμένες κάθε ώρα.",
        lead: (d) => d.city
          ? `Τη μεγαλύτερη ζέστη στην Ελλάδα έχει αυτή τη στιγμή η πόλη ${d.city}, με ${round(d.value!)} °C. Από τον θεσσαλικό κάμπο ως τα νησιά του Αιγαίου και την Κρήτη, αυτή η ζωντανή κατάταξη παρουσιάζει τις ${d.count} πιο ζεστές πόλεις της χώρας, ενημερωμένη κάθε ώρα.`
          : "Πού έχει τη μεγαλύτερη ζέστη στην Ελλάδα τώρα — στους κάμπους της ενδοχώρας ή στα νησιά του Αιγαίου; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Θεσσαλονίκη, Λάρισα και άλλες κατά θερμοκρασία.",
      },
    },
  },
  // ══ Croatia — whole-country heat ranking (country "HR", en+hr) ═══════════════════
  {
    slug: "heatwave-croatia", kind: "heat", country: "HR", wholeCountry: true, regionSlug: "croatia", regionEn: "Croatia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Croatia — Live Temperatures",
        label: "Croatia",
        metaTitle: "Heatwave in Croatia — the hottest cities live",
        metaDesc: "Live heat ranking for Croatia: the hottest cities from the Pannonian plain of Slavonia to the Dalmatian coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Croatia right now is ${d.city} at ${round(d.value!)} °C. From the Pannonian plain of Slavonia to the Dalmatian coast, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Croatia hottest right now — inland Slavonia or the Dalmatian coast? Once readings arrive, this live ranking sorts Zagreb, Split, Osijek and more by temperature.",
      },
      hr: {
        title: "Toplinski val u Hrvatskoj – temperature uživo",
        label: "Hrvatska",
        metaTitle: "Toplinski val u Hrvatskoj – najtopliji gradovi uživo",
        metaDesc: "Poredak vrućine uživo za Hrvatsku: najtopliji gradovi od panonske Slavonije do dalmatinske obale, poredani po temperaturi i osvježavani svaki sat.",
        lead: (d) => d.city
          ? `Najtopliji grad u Hrvatskoj trenutačno je ${d.city} s ${round(d.value!)} °C. Od panonske Slavonije do dalmatinske obale, ovaj poredak uživo prikazuje ${d.count} najtoplijih gradova u zemlji, osvježavan svaki sat.`
          : "Gdje je u Hrvatskoj sada najtoplije – u kontinentalnoj Slavoniji ili na dalmatinskoj obali? Čim stignu podaci, ovaj poredak uživo slaže Zagreb, Split, Osijek i druge po temperaturi.",
      },
    },
  },
  // ══ Switzerland — whole-country heat ranking (country "CH", en+de+fr+it) ═════════
  {
    slug: "heatwave-switzerland", kind: "heat", country: "CH", wholeCountry: true, regionSlug: "switzerland", regionEn: "Switzerland", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Switzerland — Live Temperatures",
        label: "Switzerland",
        metaTitle: "Heatwave in Switzerland — the hottest cities live",
        metaDesc: "Live heat ranking for Switzerland: the hottest cities from Ticino south of the Alps to the Rhône and Rhine valleys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Switzerland right now is ${d.city} at ${round(d.value!)} °C. From sun-baked Ticino south of the Alps to the Rhône and Rhine valleys, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Switzerland hottest right now — Ticino south of the Alps or the Rhône valley? Once readings arrive, this live ranking sorts Geneva, Zurich, Basel, Lugano and more by temperature.",
      },
      de: {
        title: "Hitze in der Schweiz – Live-Temperaturen",
        label: "Schweiz",
        metaTitle: "Hitze in der Schweiz – die heißesten Städte live",
        metaDesc: "Live-Hitze-Ranking für die Schweiz: die heißesten Städte vom Tessin südlich der Alpen bis ins Rhone- und Rheintal, nach Temperatur sortiert und stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am heißesten ist es in der Schweiz gerade in ${d.city} mit ${round(d.value!)} °C. Vom sonnenverwöhnten Tessin südlich der Alpen bis ins Rhone- und Rheintal führt dieses Live-Ranking die ${d.count} heißesten Städte des Landes, stündlich aktualisiert.`
          : "Wo wird es in der Schweiz am heißesten – im Tessin südlich der Alpen oder im Rhonetal? Dieses Live-Ranking sortiert Genf, Zürich, Basel, Lugano & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
      fr: {
        title: "Canicule en Suisse — températures en direct",
        label: "Suisse",
        metaTitle: "Canicule en Suisse — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour la Suisse\u00a0: les villes les plus chaudes, du Tessin au sud des Alpes aux vallées du Rhône et du Rhin, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En Suisse, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Du Tessin ensoleillé au sud des Alpes aux vallées du Rhône et du Rhin, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud en Suisse — au Tessin au sud des Alpes ou dans la vallée du Rhône ? Ce classement en direct trie Genève, Zurich, Bâle, Lugano et d'autres selon la température dès que les relevés arrivent.",
      },
      it: {
        title: "Ondata di caldo in Svizzera — temperature in diretta",
        label: "Svizzera",
        metaTitle: "Ondata di caldo in Svizzera — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Svizzera: le città più calde dal Ticino a sud delle Alpi alle valli del Rodano e del Reno, ordinate per temperatura e aggiornate ogni ora.",
        lead: (d) => d.city
          ? `In Svizzera la città più calda in questo momento è ${d.city} con ${round(d.value!)} °C. Dal soleggiato Ticino a sud delle Alpi alle valli del Rodano e del Reno, questa classifica in diretta elenca le ${d.count} città più calde del Paese, aggiornata ogni ora.`
          : "Dove fa più caldo in Svizzera adesso — in Ticino a sud delle Alpi o nella valle del Rodano? Appena arrivano i dati, questa classifica in diretta ordina Ginevra, Zurigo, Basilea, Lugano e altre per temperatura.",
      },
    },
  },
  // ══ Liechtenstein — whole-country heat ranking (country "LI", en+de; micro-state, not sitemapped) ═
  {
    slug: "heatwave-liechtenstein", kind: "heat", country: "LI", wholeCountry: true, regionSlug: "liechtenstein", regionEn: "Liechtenstein", inSitemap: false,
    copy: {
      en: {
        title: "Heatwave in Liechtenstein — Live Temperatures",
        label: "Liechtenstein",
        metaTitle: "Heatwave in Liechtenstein — Live Temperatures",
        metaDesc: "Live heat overview for Liechtenstein: how warm it gets in the Alpine Rhine valley, from Vaduz to Schaan, updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Liechtenstein right now is ${d.city} at ${round(d.value!)} °C. In the sheltered Alpine Rhine valley, this live ranking tracks the principality's ${d.count} warmest towns, updated hourly.`
          : "How warm does the Alpine Rhine valley get in Liechtenstein? Once readings arrive, this live ranking sorts Vaduz, Schaan, Triesen and more by temperature.",
      },
      de: {
        title: "Hitze in Liechtenstein – Live-Temperaturen",
        label: "Liechtenstein",
        metaTitle: "Hitze in Liechtenstein – Live-Temperaturen",
        metaDesc: "Live-Hitze-Überblick für Liechtenstein: wie warm es im alpinen Rheintal zwischen Vaduz und Schaan wird, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am wärmsten ist es in Liechtenstein gerade in ${d.city} mit ${round(d.value!)} °C. Im geschützten alpinen Rheintal hält dieses Live-Ranking die ${d.count} wärmsten Orte des Fürstentums fest, stündlich aktualisiert.`
          : "Wie warm wird es im alpinen Rheintal in Liechtenstein? Dieses Live-Ranking sortiert Vaduz, Schaan, Triesen & Co. nach Temperatur, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ Canada — whole-country heat ranking (country "CA", en+fr) ════════════════════
  {
    slug: "heatwave-canada", kind: "heat", country: "CA", wholeCountry: true, regionSlug: "canada", regionEn: "Canada", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Canada — Live Temperatures",
        label: "Canada",
        metaTitle: "Heatwave in Canada — the hottest cities live",
        metaDesc: "Live heat ranking for Canada: the hottest cities from the southern Prairies to Ontario and the BC interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Canada right now is ${d.city} at ${round(d.value!)} °C. From the southern Prairies through Ontario to the Okanagan valley of British Columbia, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Canada hottest right now — the Prairies or the BC interior? Once readings arrive, this live ranking sorts Toronto, Montreal, Winnipeg, Kelowna and more by temperature.",
      },
      fr: {
        title: "Canicule au Canada — températures en direct",
        label: "Canada",
        metaTitle: "Canicule au Canada — les villes les plus chaudes en direct",
        metaDesc: "Classement de la chaleur en direct pour le Canada\u00a0: les villes les plus chaudes, des Prairies du sud à l'Ontario et à l'intérieur de la Colombie-Britannique, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Canada, la ville la plus chaude est actuellement ${d.city} avec ${round(d.value!)} °C. Des Prairies du sud à l'Ontario et à la vallée de l'Okanagan, ce classement en direct présente les ${d.count} villes les plus chaudes du pays, mis à jour chaque heure.`
          : "Où fait-il le plus chaud au Canada — dans les Prairies ou l'intérieur de la Colombie-Britannique\u00a0? Ce classement en direct trie Toronto, Montréal, Winnipeg, Kelowna et d'autres selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ Australia — whole-country heat ranking (country "AU", en) ════════════════════
  {
    slug: "heatwave-australia", kind: "heat", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Australia — Live Temperatures",
        label: "Australia",
        metaTitle: "Heatwave in Australia — the hottest cities live",
        metaDesc: "Live heat ranking for Australia: the hottest cities and towns from the Outback interior to the coastal capitals, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Australia right now is ${d.city} at ${round(d.value!)} °C. From the arid Outback interior to the coastal capitals, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Australia hottest right now — the Outback or the coast? Once readings arrive, this live ranking sorts Sydney, Melbourne, Perth, Adelaide and more by temperature.",
      },
    },
  },
  // ══ South Africa — whole-country heat ranking (country "ZA", en) ═════════════════
  {
    slug: "heatwave-south-africa", kind: "heat", country: "ZA", wholeCountry: true, regionSlug: "south-africa", regionEn: "South Africa", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in South Africa — Live Temperatures",
        label: "South Africa",
        metaTitle: "Heatwave in South Africa — the hottest cities live",
        metaDesc: "Live heat ranking for South Africa: the hottest cities from the Northern Cape and Limpopo lowveld to the Highveld, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in South Africa right now is ${d.city} at ${round(d.value!)} °C. From the Northern Cape and the Limpopo lowveld to the Highveld plateau, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is South Africa hottest right now — the Northern Cape or the Limpopo lowveld? Once readings arrive, this live ranking sorts Johannesburg, Pretoria, Durban, Polokwane and more by temperature.",
      },
    },
  },
  // ══ Namibia — whole-country heat ranking (country "NA", en) ══════════════════════
  {
    slug: "heatwave-namibia", kind: "heat", country: "NA", wholeCountry: true, regionSlug: "namibia", regionEn: "Namibia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Namibia — Live Temperatures",
        label: "Namibia",
        metaTitle: "Heatwave in Namibia — the hottest towns live",
        metaDesc: "Live heat ranking for Namibia: the hottest towns from the Namib Desert coast to the Kalahari interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Namibia right now is ${d.city} at ${round(d.value!)} °C. Between the Namib Desert on the Atlantic and the Kalahari interior, this live ranking lists the country's ${d.count} hottest towns, updated hourly.`
          : "Where is Namibia hottest right now — the desert coast or the Kalahari interior? Once readings arrive, this live ranking sorts Windhoek, Walvis Bay, Oshakati and more by temperature.",
      },
    },
  },
  // ══ Botswana — whole-country heat ranking (country "BW", en) ═════════════════════
  {
    slug: "heatwave-botswana", kind: "heat", country: "BW", wholeCountry: true, regionSlug: "botswana", regionEn: "Botswana", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Botswana — Live Temperatures",
        label: "Botswana",
        metaTitle: "Heatwave in Botswana — the hottest towns live",
        metaDesc: "Live heat ranking for Botswana: the hottest towns across the Kalahari and the Okavango fringe, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Botswana right now is ${d.city} at ${round(d.value!)} °C. Across the Kalahari sands and along the Okavango fringe, this live ranking lists the country's ${d.count} hottest towns, updated hourly.`
          : "Where is Botswana hottest right now — the Kalahari or the north? Once readings arrive, this live ranking sorts Gaborone, Francistown, Maun and more by temperature.",
      },
    },
  },
  // ══ Zimbabwe — whole-country heat ranking (country "ZW", en) ═════════════════════
  {
    slug: "heatwave-zimbabwe", kind: "heat", country: "ZW", wholeCountry: true, regionSlug: "zimbabwe", regionEn: "Zimbabwe", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Zimbabwe — Live Temperatures",
        label: "Zimbabwe",
        metaTitle: "Heatwave in Zimbabwe — the hottest cities live",
        metaDesc: "Live heat ranking for Zimbabwe: the hottest cities from the Zambezi valley lowveld to the Highveld, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Zimbabwe right now is ${d.city} at ${round(d.value!)} °C. From the Zambezi valley and the southern lowveld up to the Highveld, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Zimbabwe hottest right now — the Zambezi lowveld or the Highveld? Once readings arrive, this live ranking sorts Harare, Bulawayo, Mutare and more by temperature.",
      },
    },
  },
  // ══ Brazil — whole-country heat ranking (country "BR", en+pt) ════════════════════
  {
    slug: "heatwave-brazil", kind: "heat", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Brazil — Live Temperatures",
        label: "Brazil",
        metaTitle: "Heatwave in Brazil — the hottest cities live",
        metaDesc: "Live heat ranking for Brazil: the hottest cities from the north-eastern sertão to the Central-West, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Brazil right now is ${d.city} at ${round(d.value!)} °C. From the semi-arid north-eastern sertão to the Central-West plateau, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Brazil hottest right now — the north-eastern sertão or the Central-West? Once readings arrive, this live ranking sorts São Paulo, Rio de Janeiro, Cuiabá, Teresina and more by temperature.",
      },
      pt: {
        title: "Onda de calor no Brasil — temperaturas ao vivo",
        label: "Brasil",
        metaTitle: "Onda de calor no Brasil — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para o Brasil: as cidades mais quentes, do sertão nordestino ao Centro-Oeste, ordenadas por temperatura e atualizadas a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente do Brasil neste momento é ${d.city}, com ${round(d.value!)} °C. Do sertão semiárido do Nordeste ao planalto do Centro-Oeste, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do país, atualizado a cada hora.`
          : "Onde está mais quente no Brasil agora — no sertão nordestino ou no Centro-Oeste? Assim que chegam os dados, este ranking ao vivo ordena São Paulo, Rio de Janeiro, Cuiabá, Teresina e outras por temperatura.",
      },
    },
  },
  // ══ Argentina — whole-country heat ranking (country "AR", en+es) ════════════════
  {
    slug: "heatwave-argentina", kind: "heat", country: "AR", wholeCountry: true, regionSlug: "argentina", regionEn: "Argentina", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Argentina — Live Temperatures",
        label: "Argentina",
        metaTitle: "Heatwave in Argentina — the hottest cities live",
        metaDesc: "Live heat ranking for Argentina: the hottest cities from the northern Chaco to the Pampas, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Argentina right now is ${d.city} at ${round(d.value!)} °C. From the northern Chaco plains to the Pampas and Cuyo, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Argentina hottest right now — the northern Chaco or the Pampas? Once readings arrive, this live ranking sorts Buenos Aires, Córdoba, Rosario, Santiago del Estero and more by temperature.",
      },
      es: {
        title: "Ola de calor en Argentina — temperaturas en directo",
        label: "Argentina",
        metaTitle: "Ola de calor en Argentina — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para Argentina: las ciudades más calurosas, del Chaco norteño a la Pampa, ordenadas por temperatura y actualizadas cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de Argentina en este momento es ${d.city}, con ${round(d.value!)} °C. Desde las llanuras del Chaco al norte hasta la Pampa y Cuyo, esta clasificación en directo muestra las ${d.count} ciudades más calurosas del país, actualizada cada hora.`
          : "¿Dónde hace más calor en Argentina ahora mismo, en el Chaco norteño o en la Pampa? En cuanto llegan los datos, esta clasificación en directo ordena Buenos Aires, Córdoba, Rosario, Santiago del Estero y más por temperatura.",
      },
    },
  },
  // ══ Peru — whole-country heat ranking (country "PE", en+es) ══════════════════════
  {
    slug: "heatwave-peru", kind: "heat", country: "PE", wholeCountry: true, regionSlug: "peru", regionEn: "Peru", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Peru — Live Temperatures",
        label: "Peru",
        metaTitle: "Heatwave in Peru — the hottest cities live",
        metaDesc: "Live heat ranking for Peru: the hottest cities from the northern desert coast to the Amazon selva, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Peru right now is ${d.city} at ${round(d.value!)} °C. From the northern desert coast to the Amazon selva, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Peru hottest right now — the northern coast or the Amazon? Once readings arrive, this live ranking sorts Lima, Piura, Trujillo, Iquitos and more by temperature.",
      },
      es: {
        title: "Ola de calor en Perú — temperaturas en directo",
        label: "Perú",
        metaTitle: "Ola de calor en Perú — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para Perú: las ciudades más calurosas, de la costa desértica del norte a la selva amazónica, ordenadas por temperatura y actualizadas cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa del Perú en este momento es ${d.city}, con ${round(d.value!)} °C. De la costa desértica del norte a la selva amazónica, esta clasificación en directo muestra las ${d.count} ciudades más calurosas del país, actualizada cada hora.`
          : "¿Dónde hace más calor en el Perú ahora mismo, en la costa norte o en la Amazonía? En cuanto llegan los datos, esta clasificación en directo ordena Lima, Piura, Trujillo, Iquitos y más por temperatura.",
      },
    },
  },
  // ══ Mexico — whole-country heat ranking (country "MX", en+es) ════════════════════
  {
    slug: "heatwave-mexico", kind: "heat", country: "MX", wholeCountry: true, regionSlug: "mexico", regionEn: "Mexico", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Mexico — Live Temperatures",
        label: "Mexico",
        metaTitle: "Heatwave in Mexico — the hottest cities live",
        metaDesc: "Live heat ranking for Mexico: the hottest cities from the northern Sonoran desert to the Balsas depression, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Mexico right now is ${d.city} at ${round(d.value!)} °C. From the northern Sonoran desert to the Balsas depression, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Mexico hottest right now — the northern deserts or the Pacific lowlands? Once readings arrive, this live ranking sorts Mexico City, Guadalajara, Monterrey, Mexicali and more by temperature.",
      },
      es: {
        title: "Ola de calor en México — temperaturas en directo",
        label: "México",
        metaTitle: "Ola de calor en México — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para México: las ciudades más calurosas, del desierto de Sonora a la depresión del Balsas, ordenadas por temperatura y actualizadas cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de México en este momento es ${d.city}, con ${round(d.value!)} °C. Del desierto de Sonora en el norte a la depresión del Balsas, esta clasificación en directo muestra las ${d.count} ciudades más calurosas del país, actualizada cada hora.`
          : "¿Dónde hace más calor en México ahora mismo, en los desiertos del norte o en las tierras bajas del Pacífico? En cuanto llegan los datos, esta clasificación en directo ordena Ciudad de México, Guadalajara, Monterrey, Mexicali y más por temperatura.",
      },
    },
  },
  // ══ United Kingdom — whole-country heat ranking (country "GB", en) ═══════════════
  {
    slug: "heatwave-uk", kind: "heat", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the UK — Live Temperatures",
        label: "United Kingdom",
        metaTitle: "Heatwave in the UK — the hottest cities live",
        metaDesc: "Live heat ranking for the United Kingdom: the hottest cities from the South East of England northwards, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in the UK right now is ${d.city} at ${round(d.value!)} °C. From the South East of England — where British heat peaks — northwards across the country, this live ranking lists the ${d.count} hottest cities, updated hourly.`
          : "Where is the UK hottest right now — the South East or the Midlands? Once readings arrive, this live ranking sorts London, Birmingham, Manchester, Cardiff and more by temperature.",
      },
    },
  },
  // ══ Ireland — whole-country heat ranking (country "IE", en) ══════════════════════
  {
    slug: "heatwave-ireland", kind: "heat", country: "IE", wholeCountry: true, regionSlug: "ireland", regionEn: "Ireland", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ireland — Live Temperatures",
        label: "Ireland",
        metaTitle: "Heatwave in Ireland — the warmest cities live",
        metaDesc: "Live heat ranking for Ireland: the warmest cities and towns from the sheltered midlands to the south-east, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Ireland right now is ${d.city} at ${round(d.value!)} °C. From the sheltered midlands to the sunnier south-east, this live ranking lists the country's ${d.count} warmest cities, updated hourly.`
          : "Where is Ireland warmest right now — the midlands or the south-east? Once readings arrive, this live ranking sorts Dublin, Cork, Limerick, Kilkenny and more by temperature.",
      },
    },
  },
  // ══ Scotland — REGIONAL heat ranking within the UK (country "GB", region scotland) ═
  {
    slug: "heatwave-scotland", kind: "heat", country: "GB", regionSlug: "scotland", regionEn: "Scotland", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Scotland — Live Temperatures",
        label: "Scotland",
        metaTitle: "Heatwave in Scotland — the warmest cities live",
        metaDesc: "Live heat ranking for Scotland: the warmest cities and towns from the Central Belt to the Borders, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Scotland right now is ${d.city} at ${round(d.value!)} °C. From the Central Belt to the sheltered Borders and the Moray coast, this live ranking lists Scotland's ${d.count} warmest cities, updated hourly.`
          : "Where is Scotland warmest right now — the Central Belt or the Borders? Once readings arrive, this live ranking sorts Glasgow, Edinburgh, Aberdeen, Dundee and more by temperature.",
      },
    },
  },
  // ══ Denmark — whole-country heat ranking (country "DK", en+da) ═══════════════════
  {
    slug: "heatwave-denmark", kind: "heat", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Denmark — Live Temperatures",
        label: "Denmark",
        metaTitle: "Heatwave in Denmark — the warmest cities live",
        metaDesc: "Live heat ranking for Denmark: the warmest cities from the Jutland peninsula to Zealand, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The warmest place in Denmark right now is ${d.city} at ${round(d.value!)} °C. From the Jutland peninsula across Funen to Zealand, this live ranking lists the country's ${d.count} warmest cities, updated hourly.`
          : "Where is Denmark warmest right now — Jutland or Zealand? Once readings arrive, this live ranking sorts Copenhagen, Aarhus, Odense, Aalborg and more by temperature.",
      },
      da: {
        title: "Hedebølge i Danmark – live-temperaturer",
        label: "Danmark",
        metaTitle: "Hedebølge i Danmark – de varmeste byer live",
        metaDesc: "Live-varmerangliste for Danmark: de varmeste byer fra Jylland over Fyn til Sjælland, sorteret efter temperatur og opdateret hver time.",
        lead: (d) => d.city
          ? `Det varmeste sted i Danmark lige nu er ${d.city} med ${round(d.value!)} °C. Fra den jyske halvø over Fyn til Sjælland viser denne live-rangliste landets ${d.count} varmeste byer, opdateret hver time.`
          : "Hvor er det varmest i Danmark lige nu – i Jylland eller på Sjælland? Når målingerne er inde, sorterer denne live-rangliste København, Aarhus, Odense, Aalborg og flere efter temperatur.",
      },
    },
  },
  // ══ Japan — whole-country heat ranking (country "JP", en+ja) ═════════════════════
  {
    slug: "heatwave-japan", kind: "heat", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Japan — Live Temperatures",
        label: "Japan",
        metaTitle: "Heatwave in Japan — the hottest cities live",
        metaDesc: "Live heat ranking for Japan: the hottest cities from the inland basins of Honshu to the Kanto plain, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Japan right now is ${d.city} at ${round(d.value!)} °C. From the sweltering inland basins of Honshu to the Kanto plain, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Japan hottest right now — the inland basins or the Kanto plain? Once readings arrive, this live ranking sorts Tokyo, Osaka, Nagoya, Kumagaya and more by temperature.",
      },
      ja: {
        title: "日本の熱波——リアルタイム気温",
        label: "日本",
        metaTitle: "日本の熱波：最も暑い都市をライブで",
        metaDesc: "日本のリアルタイム暑さランキング。本州の内陸盆地から関東平野まで、最も暑い都市を気温順に、毎時更新でお届けします。",
        lead: (d) => d.city
          ? `現在日本で最も暑いのは${d.city}の${round(d.value!)} °Cです。うだるような本州の内陸盆地から関東平野まで、この${d.count}都市のリアルタイム暑さランキングを毎時更新でお届けします。`
          : "いま日本で最も暑いのは内陸の盆地か、それとも関東平野か——気温データが届き次第、東京・大阪・名古屋・熊谷などを暑さ順に並べるライブランキングです。",
      },
    },
  },
  // ══ Russia — whole-country heat ranking (country "RU", en+ru) ════════════════════
  {
    slug: "heatwave-russia", kind: "heat", country: "RU", wholeCountry: true, regionSlug: "russia", regionEn: "Russia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Russia — Live Temperatures",
        label: "Russia",
        metaTitle: "Heatwave in Russia — the hottest cities live",
        metaDesc: "Live heat ranking for Russia: the hottest cities from the southern steppe of the Volga and Don to the interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Russia right now is ${d.city} at ${round(d.value!)} °C. From the southern steppe along the Volga and Don to the continental interior, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Russia hottest right now — the southern steppe or the interior? Once readings arrive, this live ranking sorts Moscow, Volgograd, Rostov-on-Don, Astrakhan and more by temperature.",
      },
      ru: {
        title: "Аномальная жара в России — температура в реальном времени",
        label: "Россия",
        metaTitle: "Аномальная жара в России — самые жаркие города в реальном времени",
        metaDesc: "Живой рейтинг жары по России: самые жаркие города от южных степей Поволжья и Дона до континентальной глубинки, обновляется каждый час.",
        lead: (d) => d.city
          ? `Самый жаркий город России прямо сейчас — ${d.city}, там ${round(d.value!)} °C. От южных степей вдоль Волги и Дона до континентальной глубинки этот живой рейтинг показывает ${d.count} самых жарких городов страны и обновляется каждый час.`
          : "Где в России сейчас жарче всего — в южных степях или во внутренних районах? Как только поступят данные, этот живой рейтинг отсортирует Москву, Волгоград, Ростов-на-Дону, Астрахань и другие города по температуре.",
      },
    },
  },
  // ══ Türkiye — whole-country heat ranking (country "TR", en+tr) ═══════════════════
  {
    slug: "heatwave-turkey", kind: "heat", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Türkiye — Live Temperatures",
        label: "Türkiye",
        metaTitle: "Heatwave in Türkiye — the hottest cities live",
        metaDesc: "Live heat ranking for Türkiye: the hottest cities from the south-eastern Anatolia basin to the Aegean, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Türkiye right now is ${d.city} at ${round(d.value!)} °C. From the south-eastern Anatolia basin to the Aegean and Mediterranean coasts, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Türkiye hottest right now — the south-east or the Aegean? Once readings arrive, this live ranking sorts Istanbul, Ankara, Izmir, Şanlıurfa and more by temperature.",
      },
      tr: {
        title: "Türkiye'de Sıcak Hava Dalgası – Canlı Sıcaklıklar",
        label: "Türkiye",
        metaTitle: "Türkiye'de Sıcak Hava Dalgası – en sıcak şehirler canlı",
        metaDesc: "Türkiye için canlı sıcaklık sıralaması: Güneydoğu Anadolu'dan Ege kıyılarına en sıcak şehirler, sıcaklığa göre sıralanır ve saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda en sıcak yer ${round(d.value!)} °C ile ${d.city}. Güneydoğu Anadolu ovalarından Ege ve Akdeniz kıyılarına uzanan bu canlı sıralama, ülkenin en sıcak ${d.count} şehrini saatlik güncellemeyle listeler.`
          : "Türkiye'de şu an en sıcak neresi – Güneydoğu mu, Ege mi? Ölçümler geldikçe bu canlı sıralama İstanbul, Ankara, İzmir, Şanlıurfa ve daha fazlasını sıcaklığa göre sıralar.",
      },
    },
  },
  // ══ Malta — whole-country heat ranking (country "MT", en) ════════════════════════
  {
    slug: "heatwave-malta", kind: "heat", country: "MT", wholeCountry: true, regionSlug: "malta", regionEn: "Malta", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Malta — Live Temperatures",
        label: "Malta",
        metaTitle: "Heatwave in Malta — the hottest towns live",
        metaDesc: "Live heat ranking for Malta: the hottest towns across the islands when the sirocco blows in, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Malta right now is ${d.city} at ${round(d.value!)} °C. Across the sun-baked islands — especially when the sirocco blows up from Africa — this live ranking lists the country's ${d.count} hottest towns, updated hourly.`
          : "How hot is Malta right now, with the sirocco off the sea? Once readings arrive, this live ranking sorts Valletta, Birkirkara, Mosta, Sliema and more by temperature.",
      },
    },
  },
  // ══ India — whole-country heat ranking (country "IN", en) ════════════════════════
  {
    slug: "heatwave-india", kind: "heat", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in India — Live Temperatures",
        label: "India",
        metaTitle: "Heatwave in India — the hottest cities live",
        metaDesc: "Live heat ranking for India: the hottest cities from the arid north-west of Rajasthan across the Indo-Gangetic plains, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in India right now is ${d.city} at ${round(d.value!)} °C. From the arid north-west of Rajasthan across the Indo-Gangetic plains, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is India hottest right now — the Rajasthan desert or the central plains? Once readings arrive, this live ranking sorts Delhi, Jaipur, Nagpur, Hyderabad and more by temperature.",
      },
    },
  },
  // ══ China — whole-country heat ranking (country "CN", en+zh) ═════════════════════
  {
    slug: "heatwave-china", kind: "heat", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in China — Live Temperatures",
        label: "China",
        metaTitle: "Heatwave in China — the hottest cities live",
        metaDesc: "Live heat ranking for China: the hottest cities from the Yangtze basin 'furnace cities' to the Turpan depression, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in China right now is ${d.city} at ${round(d.value!)} °C. From the Yangtze basin 'furnace cities' to the Turpan depression in Xinjiang, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is China hottest right now — the Yangtze basin or the Xinjiang desert? Once readings arrive, this live ranking sorts Chongqing, Wuhan, Xi'an, Turpan and more by temperature.",
      },
      zh: {
        title: "中国热浪——实时气温",
        label: "中国",
        metaTitle: "中国热浪：最热城市实时排行",
        metaDesc: "中国实时高温排行：从长江流域的“火炉”城市到新疆吐鲁番盆地，按气温排序，每小时更新。",
        lead: (d) => d.city
          ? `目前中国最热的地方是${d.city}，气温达 ${round(d.value!)} °C。从长江流域的“火炉”城市到新疆吐鲁番盆地，这份实时榜单列出全国最热的 ${d.count} 座城市，每小时更新。`
          : "此刻中国哪里最热——长江流域还是新疆沙漠？数据到位后，这份实时榜单按气温排列重庆、武汉、西安、吐鲁番等城市。",
      },
    },
  },
  // ══ United States — whole-country heat ranking (country "US", en) ════════════════
  {
    slug: "heatwave-usa", kind: "heat", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the USA — Live Temperatures",
        label: "United States",
        metaTitle: "Heatwave in the USA — the hottest cities live",
        metaDesc: "Live heat ranking for the United States: the hottest cities from the Desert Southwest to the southern Plains, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in the USA right now is ${d.city} at ${round(d.value!)} °C. From the Desert Southwest and Death Valley to the southern Plains, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is the USA hottest right now — the Desert Southwest or the southern Plains? Once readings arrive, this live ranking sorts Phoenix, Las Vegas, Dallas, Sacramento and more by temperature.",
      },
    },
  },
  // ══ India — whole-country AIR-QUALITY ranking (country "IN", kind aqi, en) ═══════
  {
    slug: "air-quality-india", kind: "aqi", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in India — Live AQI Ranking",
        label: "India",
        metaTitle: "Air quality in India — the most polluted cities live",
        metaDesc: "Live air-quality ranking for India: the cities with the worst air right now by US AQI, from the Indo-Gangetic Plain outward, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in India is in ${d.city}, at a US AQI of ${round(d.value!)}. Across the Indo-Gangetic Plain and the major metros, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is India's air worst right now — Delhi and the northern plains or elsewhere? Once readings arrive, this live ranking sorts Delhi, Mumbai, Kolkata, Kanpur and more by US AQI.",
      },
    },
  },
  // ══ China — whole-country AIR-QUALITY ranking (country "CN", kind aqi, en+zh) ════
  {
    slug: "air-quality-china", kind: "aqi", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in China — Live AQI Ranking",
        label: "China",
        metaTitle: "Air quality in China — the most polluted cities live",
        metaDesc: "Live air-quality ranking for China: the cities with the worst air right now by US AQI, from the North China Plain outward, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in China is in ${d.city}, at a US AQI of ${round(d.value!)}. From the North China Plain to the industrial heartland, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is China's air worst right now — the North China Plain or the industrial east? Once readings arrive, this live ranking sorts Beijing, Shanghai, Chengdu, Shijiazhuang and more by US AQI.",
      },
      zh: {
        title: "中国空气质量——实时AQI排行",
        label: "中国",
        metaTitle: "中国空气质量：污染最严重的城市实时排行",
        metaDesc: "中国实时空气质量排行：按美国AQI衡量当前空气最差的城市，从华北平原向外，每小时更新。",
        lead: (d) => d.city
          ? `目前中国空气最差的城市是${d.city}，美国AQI为 ${round(d.value!)}。从华北平原到工业腹地，这份实时榜单列出全国污染最严重的 ${d.count} 座城市，每小时更新。`
          : "此刻中国哪里空气最差——华北平原还是东部工业区？数据到位后，这份实时榜单按美国AQI排列北京、上海、成都、石家庄等城市。",
      },
    },
  },
  // ══ United States — whole-country AIR-QUALITY ranking (country "US", kind aqi, en) ═
  {
    slug: "air-quality-usa", kind: "aqi", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in the USA — Live AQI Ranking",
        label: "United States",
        metaTitle: "Air quality in the USA — the most polluted cities live",
        metaDesc: "Live air-quality ranking for the United States: the cities with the worst air right now by US AQI — summer smog and wildfire smoke alike — updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in the USA is in ${d.city}, at a US AQI of ${round(d.value!)}. Whether summer smog or drifting wildfire smoke, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is US air worst right now — California smog or wildfire smoke in the interior? Once readings arrive, this live ranking sorts Los Angeles, Fresno, Phoenix, New York and more by US AQI.",
      },
    },
  },
  // ══ Canada — whole-country COLD-SNAP ranking (country "CA", kind cold, en+fr) ════
  {
    slug: "cold-snap-canada", kind: "cold", country: "CA", wholeCountry: true, regionSlug: "canada", regionEn: "Canada", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Canada — Live Temperatures",
        label: "Canada",
        metaTitle: "Cold snap in Canada — the coldest cities live",
        metaDesc: "Live cold ranking for Canada: the coldest cities from the Prairies to the northern territories, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Canada right now is ${d.city} at ${round(d.value!)} °C. From the wind-swept Prairies to the northern territories, this live ranking lists the country's ${d.count} coldest cities, updated hourly.`
          : "Where is Canada coldest right now — the Prairies or the far north? Once readings arrive, this live ranking sorts Winnipeg, Edmonton, Regina, Yellowknife and more by temperature.",
      },
      fr: {
        title: "Vague de froid au Canada — températures en direct",
        label: "Canada",
        metaTitle: "Vague de froid au Canada — les villes les plus froides en direct",
        metaDesc: "Classement du froid en direct pour le Canada\u00a0: les villes les plus froides, des Prairies aux territoires du Nord, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `Au Canada, la ville la plus froide est actuellement ${d.city} avec ${round(d.value!)} °C. Des Prairies balayées par le vent aux territoires du Nord, ce classement en direct présente les ${d.count} villes les plus froides du pays, mis à jour chaque heure.`
          : "Où fait-il le plus froid au Canada — dans les Prairies ou le Grand Nord\u00a0? Ce classement en direct trie Winnipeg, Edmonton, Regina, Yellowknife et d'autres selon la température dès que les relevés arrivent.",
      },
    },
  },
  // ══ Russia — whole-country COLD-SNAP ranking (country "RU", kind cold, en+ru) ════
  {
    slug: "cold-snap-russia", kind: "cold", country: "RU", wholeCountry: true, regionSlug: "russia", regionEn: "Russia", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Russia — Live Temperatures",
        label: "Russia",
        metaTitle: "Cold snap in Russia — the coldest cities live",
        metaDesc: "Live cold ranking for Russia: the coldest cities from Siberia to the Urals, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Russia right now is ${d.city} at ${round(d.value!)} °C. From the Siberian interior to the Urals and the European plain, this live ranking lists the country's ${d.count} coldest cities, updated hourly.`
          : "Where is Russia coldest right now — Siberia or the Urals? Once readings arrive, this live ranking sorts Yakutsk, Norilsk, Novosibirsk, Omsk and more by temperature.",
      },
      ru: {
        title: "Похолодание в России — температура в реальном времени",
        label: "Россия",
        metaTitle: "Похолодание в России — самые холодные города в реальном времени",
        metaDesc: "Живой рейтинг холода по России: самые холодные города от Сибири до Урала, обновляется каждый час.",
        lead: (d) => d.city
          ? `Самый холодный город России прямо сейчас — ${d.city}, там ${round(d.value!)} °C. От сибирской глубинки до Урала и Русской равнины этот живой рейтинг показывает ${d.count} самых холодных городов страны и обновляется каждый час.`
          : "Где в России сейчас холоднее всего — в Сибири или на Урале? Как только поступят данные, этот живой рейтинг отсортирует Якутск, Норильск, Новосибирск, Омск и другие города по температуре.",
      },
    },
  },
  // ══ Sweden — whole-country COLD-SNAP ranking (country "SE", kind cold, en+sv) ════
  {
    slug: "cold-snap-sweden", kind: "cold", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Sweden — Live Temperatures",
        label: "Sweden",
        metaTitle: "Cold snap in Sweden — the coldest towns live",
        metaDesc: "Live cold ranking for Sweden: the coldest towns from the Norrland interior to the south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Sweden right now is ${d.city} at ${round(d.value!)} °C. From the interior of Norrland down to the south, this live ranking lists the country's ${d.count} coldest towns, updated hourly.`
          : "Where is Sweden coldest right now — the Norrland interior or the north? Once readings arrive, this live ranking sorts Kiruna, Östersund, Umeå, Stockholm and more by temperature.",
      },
      sv: {
        title: "Köldknäpp i Sverige – temperaturer i realtid",
        label: "Sverige",
        metaTitle: "Köldknäpp i Sverige – de kallaste orterna live",
        metaDesc: "Live-köldrangordning för Sverige: de kallaste orterna från Norrlands inland till södra Sverige, sorterade efter temperatur och uppdaterade varje timme.",
        lead: (d) => d.city
          ? `Den kallaste platsen i Sverige just nu är ${d.city} med ${round(d.value!)} °C. Från Norrlands inland ner till södra Sverige listar den här liverankningen landets ${d.count} kallaste orter, uppdaterad varje timme.`
          : "Var är det kallast i Sverige just nu – i Norrlands inland eller i norr? När mätvärdena kommer in sorterar den här liverankningen Kiruna, Östersund, Umeå, Stockholm och fler efter temperatur.",
      },
    },
  },
  // ══ Norway — whole-country COLD-SNAP ranking (country "NO", kind cold, en+nb) ════
  {
    slug: "cold-snap-norway", kind: "cold", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Norway — Live Temperatures",
        label: "Norway",
        metaTitle: "Cold snap in Norway — the coldest towns live",
        metaDesc: "Live cold ranking for Norway: the coldest towns from the Finnmark plateau and inland valleys to the coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Norway right now is ${d.city} at ${round(d.value!)} °C. From the Finnmark plateau and the inland valleys to the milder coast, this live ranking lists the country's ${d.count} coldest towns, updated hourly.`
          : "Where is Norway coldest right now — the Finnmark plateau or the interior valleys? Once readings arrive, this live ranking sorts Karasjok, Røros, Lillehammer, Oslo and more by temperature.",
      },
      nb: {
        title: "Kuldebølge i Norge – sanntidstemperaturer",
        label: "Norge",
        metaTitle: "Kuldebølge i Norge – de kaldeste stedene i sanntid",
        metaDesc: "Kulderangering i sanntid for Norge: de kaldeste stedene fra Finnmarksvidda og innlandsdalene til kysten, oppdatert hver time.",
        lead: (d) => d.city
          ? `Det kaldeste stedet i Norge akkurat nå er ${d.city} med ${round(d.value!)} °C. Fra Finnmarksvidda og innlandsdalene til den mildere kysten viser denne sanntidsrangeringen landets ${d.count} kaldeste steder, oppdatert hver time.`
          : "Hvor er det kaldest i Norge akkurat nå – på Finnmarksvidda eller i innlandsdalene? Når målingene er inne, sorterer denne sanntidsrangeringen Karasjok, Røros, Lillehammer, Oslo og flere etter temperatur.",
      },
    },
  },
  // ══ Finland — whole-country COLD-SNAP ranking (country "FI", kind cold, en+fi) ══
  {
    slug: "cold-snap-finland", kind: "cold", country: "FI", wholeCountry: true, regionSlug: "finland", regionEn: "Finland", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Finland — Live Temperatures",
        label: "Finland",
        metaTitle: "Cold snap in Finland — the coldest towns live",
        metaDesc: "Live cold ranking for Finland: the coldest towns from Lapland to the south, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Finland right now is ${d.city} at ${round(d.value!)} °C. From the fells of Lapland down to the southern coast, this live ranking lists the country's ${d.count} coldest towns, updated hourly.`
          : "Where is Finland coldest right now — Lapland or the interior? Once readings arrive, this live ranking sorts Sodankylä, Kuusamo, Rovaniemi, Helsinki and more by temperature.",
      },
      fi: {
        title: "Pakkasaalto Suomessa – lämpötilat reaaliajassa",
        label: "Suomi",
        metaTitle: "Pakkasaalto Suomessa – kylmimmät paikkakunnat reaaliajassa",
        metaDesc: "Reaaliaikainen pakkaslistaus Suomelle: kylmimmät paikkakunnat Lapista etelään. Lista päivittyy tunneittain.",
        lead: (d) => d.city
          ? `Suomen kylmin paikka juuri nyt on ${d.city}, jossa on ${round(d.value!)} °C. Lapin tuntureilta etelärannikolle tämä reaaliaikainen listaus luettelee maan ${d.count} kylmintä paikkakuntaa. Lista päivittyy tunneittain.`
          : "Missä Suomessa on kylmintä juuri nyt – Lapissa vai sisämaassa? Kun mittaukset saapuvat, tämä reaaliaikainen listaus järjestää Sodankylän, Kuusamon, Rovaniemen, Helsingin ja muut lämpötilan mukaan.",
      },
    },
  },
  // ══ United States — whole-country COLD-SNAP ranking (country "US", kind cold, en) ═
  {
    slug: "cold-snap-usa", kind: "cold", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in the USA — Live Temperatures",
        label: "United States",
        metaTitle: "Cold snap in the USA — the coldest cities live",
        metaDesc: "Live cold ranking for the United States: the coldest cities from the Upper Midwest and Northern Plains to the Rockies, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in the USA right now is ${d.city} at ${round(d.value!)} °C. From the Upper Midwest and Northern Plains to the high Rockies, this live ranking lists the country's ${d.count} coldest cities, updated hourly.`
          : "Where is the USA coldest right now — the Upper Midwest or the Rockies? Once readings arrive, this live ranking sorts Minneapolis, Fargo, Bismarck, International Falls and more by temperature.",
      },
    },
  },
  // ══ Kazakhstan — whole-country COLD-SNAP ranking (country "KZ", kind cold, en+ru) ═
  {
    slug: "cold-snap-kazakhstan", kind: "cold", country: "KZ", wholeCountry: true, regionSlug: "kazakhstan", regionEn: "Kazakhstan", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Kazakhstan — Live Temperatures",
        label: "Kazakhstan",
        metaTitle: "Cold snap in Kazakhstan — the coldest cities live",
        metaDesc: "Live cold ranking for Kazakhstan: the coldest cities across the northern steppe, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Kazakhstan right now is ${d.city} at ${round(d.value!)} °C. Across the wind-swept northern steppe, this live ranking lists the country's ${d.count} coldest cities, updated hourly.`
          : "Where is Kazakhstan coldest right now — the northern steppe or the east? Once readings arrive, this live ranking sorts Astana, Kostanay, Pavlodar, Petropavl and more by temperature.",
      },
      ru: {
        title: "Похолодание в Казахстане — температура в реальном времени",
        label: "Казахстан",
        metaTitle: "Похолодание в Казахстане — самые холодные города в реальном времени",
        metaDesc: "Живой рейтинг холода по Казахстану: самые холодные города северных степей, обновляется каждый час.",
        lead: (d) => d.city
          ? `Самый холодный город Казахстана прямо сейчас — ${d.city}, там ${round(d.value!)} °C. Этот живой рейтинг охватывает продуваемые ветрами северные степи, показывает ${d.count} самых холодных городов страны и обновляется каждый час.`
          : "Где в Казахстане сейчас холоднее всего — в северных степях или на востоке? Как только поступят данные, этот живой рейтинг отсортирует Астану, Костанай, Павлодар, Петропавловск и другие города по температуре.",
      },
    },
  },
  // ══ United Kingdom — whole-country STORM ranking (country "GB", kind storm, en) ══
  {
    slug: "storm-uk", kind: "storm", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Storms in the UK — Live Wind & Rain",
        label: "United Kingdom",
        metaTitle: "Storms in the UK — the windiest cities live",
        metaDesc: "Live wind ranking for the United Kingdom: the windiest cities as Atlantic depressions sweep through, from the exposed west coast inland, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in the UK right now is ${d.city} at ${round(d.value!)} km/h. As Atlantic depressions sweep in from the west, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is the UK right now — the exposed west coast or inland? Once readings arrive, this live ranking sorts Glasgow, Belfast, Plymouth, Aberdeen and more by wind speed.",
      },
    },
  },
  // ══ Ireland — whole-country STORM ranking (country "IE", kind storm, en) ═════════
  {
    slug: "storm-ireland", kind: "storm", country: "IE", wholeCountry: true, regionSlug: "ireland", regionEn: "Ireland", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Ireland — Live Wind & Rain",
        label: "Ireland",
        metaTitle: "Storms in Ireland — the windiest cities live",
        metaDesc: "Live wind ranking for Ireland: the windiest cities and towns as Atlantic fronts roll in off the western seaboard, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Ireland right now is ${d.city} at ${round(d.value!)} km/h. As Atlantic fronts roll in off the western seaboard, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Ireland right now — the Atlantic west or the east? Once readings arrive, this live ranking sorts Galway, Cork, Limerick, Dublin and more by wind speed.",
      },
    },
  },
  // ══ France — whole-country STORM ranking (country "FR", kind storm, en+fr) ═══════
  {
    slug: "storm-france", kind: "storm", country: "FR", wholeCountry: true, regionSlug: "france", regionEn: "France", inSitemap: true,
    copy: {
      en: {
        title: "Storms in France — Live Wind & Rain",
        label: "France",
        metaTitle: "Storms in France — the windiest cities live",
        metaDesc: "Live wind ranking for France: the windiest cities from the Atlantic coast to the Mistral corridor of the Rhône, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in France right now is ${d.city} at ${round(d.value!)} km/h. From the Atlantic coast to the Mistral corridor of the Rhône valley, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is France right now — the Atlantic coast or the Mistral of the south? Once readings arrive, this live ranking sorts Brest, Marseille, Nantes, Lille and more by wind speed.",
      },
      fr: {
        title: "Tempêtes en France — vent et pluie en direct",
        label: "France",
        metaTitle: "Tempêtes en France — les villes les plus venteuses en direct",
        metaDesc: "Classement du vent en direct pour la France\u00a0: les villes les plus venteuses, du littoral atlantique au couloir du Mistral dans la vallée du Rhône, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `En France, la ville la plus venteuse est actuellement ${d.city} avec ${round(d.value!)} km/h. Du littoral atlantique au couloir du Mistral dans la vallée du Rhône, ce classement en direct présente les ${d.count} villes les plus venteuses du pays, mis à jour chaque heure.`
          : "Quelle tempête en France en ce moment — sur le littoral atlantique ou avec le Mistral du sud\u00a0? Ce classement en direct trie Brest, Marseille, Nantes, Lille et d'autres selon la vitesse du vent dès que les relevés arrivent.",
      },
    },
  },
  // ══ Netherlands — whole-country STORM ranking (country "NL", kind storm, en+nl) ══
  {
    slug: "storm-netherlands", kind: "storm", country: "NL", wholeCountry: true, regionSlug: "netherlands", regionEn: "Netherlands", inSitemap: true,
    copy: {
      en: {
        title: "Storms in the Netherlands — Live Wind & Rain",
        label: "Netherlands",
        metaTitle: "Storms in the Netherlands — the windiest cities live",
        metaDesc: "Live wind ranking for the Netherlands: the windiest cities as North Sea gales push across the flat, exposed low country, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in the Netherlands right now is ${d.city} at ${round(d.value!)} km/h. As North Sea gales push across the flat, exposed low country, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is the Netherlands right now — the coast or inland? Once readings arrive, this live ranking sorts Rotterdam, The Hague, Amsterdam, Groningen and more by wind speed.",
      },
      nl: {
        title: "Stormen in Nederland – live wind & regen",
        label: "Nederland",
        metaTitle: "Stormen in Nederland – de winderigste steden live",
        metaDesc: "Live-windranglijst voor Nederland: de winderigste steden als Noordzeestormen over het vlakke, open land trekken, elk uur bijgewerkt.",
        lead: (d) => d.city
          ? `De winderigste plek in Nederland is op dit moment ${d.city} met ${round(d.value!)} km/h. Terwijl Noordzeestormen over het vlakke, open land trekken, toont deze live-ranglijst de ${d.count} winderigste steden van het land, elk uur bijgewerkt.`
          : "Hoe stormachtig is Nederland nu – aan de kust of in het binnenland? Zodra de metingen binnen zijn, sorteert deze live-ranglijst Rotterdam, Den Haag, Amsterdam, Groningen en andere steden op windsnelheid.",
      },
    },
  },
  // ══ Iceland — whole-country STORM ranking (country "IS", kind storm, en+is) ══════
  {
    slug: "storm-iceland", kind: "storm", country: "IS", wholeCountry: true, regionSlug: "iceland", regionEn: "Iceland", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Iceland — Live Wind & Rain",
        label: "Iceland",
        metaTitle: "Storms in Iceland — the windiest towns live",
        metaDesc: "Live wind ranking for Iceland: the windiest towns as deep North Atlantic lows batter the coasts and highlands, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Iceland right now is ${d.city} at ${round(d.value!)} km/h. As deep North Atlantic lows batter the coasts and highlands, this live ranking lists the country's ${d.count} windiest towns, updated hourly.`
          : "How stormy is Iceland right now — the exposed south coast or the highlands? Once readings arrive, this live ranking sorts Reykjavík, Akureyri, Vík, Höfn and more by wind speed.",
      },
      is: {
        title: "Óveður á Íslandi – vindur og regn í rauntíma",
        label: "Ísland",
        metaTitle: "Óveður á Íslandi – hvassviðrasömustu staðirnir í rauntíma",
        metaDesc: "Rauntíma vindröðun fyrir Ísland: hvassviðrasömustu staðirnir þegar djúpar lægðir ganga yfir strendur og hálendi, uppfært á klukkustundar fresti.",
        lead: (d) => d.city
          ? `Hvassasti staðurinn á Íslandi núna er ${d.city} með ${round(d.value!)} km/klst. Þegar djúpar norður-atlantshafslægðir ganga yfir strendur og hálendi sýnir þessi rauntímaröðun ${d.count} hvassviðrasömustu staði landsins, uppfært á klukkustundar fresti.`
          : "Hversu hvasst er á Íslandi núna – á suðurströndinni eða á hálendinu? Þegar mælingar berast raðar þessi rauntímaröðun Reykjavík, Akureyri, Vík, Höfn og fleirum eftir vindhraða.",
      },
    },
  },
  // ══ Norway — whole-country STORM ranking (country "NO", kind storm, en+nb) ═══════
  {
    slug: "storm-norway", kind: "storm", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Norway — Live Wind & Rain",
        label: "Norway",
        metaTitle: "Storms in Norway — the windiest towns live",
        metaDesc: "Live wind ranking for Norway: the windiest towns as Atlantic storms slam into the western coast and mountains, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Norway right now is ${d.city} at ${round(d.value!)} km/h. As Atlantic storms slam into the western coast and mountains, this live ranking lists the country's ${d.count} windiest towns, updated hourly.`
          : "How stormy is Norway right now — the western coast or the mountains? Once readings arrive, this live ranking sorts Bergen, Ålesund, Bodø, Stavanger and more by wind speed.",
      },
      nb: {
        title: "Uvær i Norge – vind og regn i sanntid",
        label: "Norge",
        metaTitle: "Uvær i Norge – de mest vindfulle stedene i sanntid",
        metaDesc: "Vindrangering i sanntid for Norge: de mest vindfulle stedene når atlantiske stormer treffer vestkysten og fjellene, oppdatert hver time.",
        lead: (d) => d.city
          ? `Det mest vindfulle stedet i Norge akkurat nå er ${d.city} med ${round(d.value!)} km/t. Når atlantiske stormer treffer vestkysten og fjellene, viser denne sanntidsrangeringen landets ${d.count} mest vindfulle steder, oppdatert hver time.`
          : "Hvor er det mest uvær i Norge akkurat nå – på vestkysten eller i fjellet? Når målingene er inne, sorterer denne sanntidsrangeringen Bergen, Ålesund, Bodø, Stavanger og flere etter vindstyrke.",
      },
    },
  },
  // ══ India — whole-country HEAVY-RAIN ranking (country "IN", kind rain, en) ═══════
  {
    slug: "heavy-rain-india", kind: "rain", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in India — Live Tracker",
        label: "India",
        metaTitle: "Heavy rain in India — where it's pouring hardest live",
        metaDesc: "Live rain ranking for India: where the monsoon is pouring hardest right now, from the Western Ghats to the north-east, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in India right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. From the Western Ghats to the monsoon-soaked north-east, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is India's rain heaviest right now — the Western Ghats or the north-east? Once readings arrive, this live ranking sorts Mumbai, Kochi, Guwahati, Kolkata and more by rainfall.",
      },
    },
  },
  // ══ Indonesia — whole-country HEAVY-RAIN ranking (country "ID", kind rain, en) ═══
  {
    slug: "heavy-rain-indonesia", kind: "rain", country: "ID", wholeCountry: true, regionSlug: "indonesia", regionEn: "Indonesia", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Indonesia — Live Tracker",
        label: "Indonesia",
        metaTitle: "Heavy rain in Indonesia — where it's pouring hardest live",
        metaDesc: "Live rain ranking for Indonesia: where tropical downpours are heaviest right now across Java, Sumatra and beyond, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Indonesia right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. Across Java, Sumatra and the archipelago's tropical belt, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is Indonesia's rain heaviest right now — Java or Sumatra? Once readings arrive, this live ranking sorts Jakarta, Bandung, Medan, Surabaya and more by rainfall.",
      },
    },
  },
  // ══ Philippines — whole-country HEAVY-RAIN ranking (country "PH", kind rain, en) ═
  {
    slug: "heavy-rain-philippines", kind: "rain", country: "PH", wholeCountry: true, regionSlug: "philippines", regionEn: "Philippines", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in the Philippines — Live Tracker",
        label: "Philippines",
        metaTitle: "Heavy rain in the Philippines — where it's pouring hardest live",
        metaDesc: "Live rain ranking for the Philippines: where monsoon and typhoon rains are heaviest right now across the islands, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in the Philippines right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. As the habagat monsoon and passing typhoons soak the islands, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is the Philippines' rain heaviest right now — Luzon or the Visayas? Once readings arrive, this live ranking sorts Manila, Baguio, Cebu, Davao and more by rainfall.",
      },
    },
  },
  // ══ Japan — whole-country HEAVY-RAIN ranking (country "JP", kind rain, en+ja) ════
  {
    slug: "heavy-rain-japan", kind: "rain", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Japan — Live Tracker",
        label: "Japan",
        metaTitle: "Heavy rain in Japan — where it's pouring hardest live",
        metaDesc: "Live rain ranking for Japan: where the baiu front and typhoon rains are heaviest right now, from Kyushu northwards, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Japan right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. As the baiu rain front and passing typhoons soak the archipelago, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is Japan's rain heaviest right now — Kyushu or the Pacific coast? Once readings arrive, this live ranking sorts Tokyo, Osaka, Fukuoka, Kagoshima and more by rainfall.",
      },
      ja: {
        title: "日本の大雨——リアルタイム監視",
        label: "日本",
        metaTitle: "日本の大雨：今どこで最も激しく降っているか",
        metaDesc: "日本のリアルタイム降雨ランキング。梅雨前線や台風で今どこが最も激しく降っているか、九州から北へ、毎時更新。",
        lead: (d) => d.city
          ? `現在日本で最も雨が激しいのは${d.city}で、直近の予測で ${round(d.value!)} mm です。梅雨前線や通過する台風が列島を濡らすなか、この実時間ランキングは全国 ${d.count} の最も雨の多い都市を毎時更新でお届けします。`
          : "いま日本で雨が最も激しいのは九州か、それとも太平洋岸か——観測データが届き次第、東京・大阪・福岡・鹿児島などを降水量順に並べます。",
      },
    },
  },
  // ══ United Kingdom — whole-country HEAVY-RAIN ranking (country "GB", kind rain, en) ═
  {
    slug: "heavy-rain-uk", kind: "rain", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in the UK — Live Tracker",
        label: "United Kingdom",
        metaTitle: "Heavy rain in the UK — where it's pouring hardest live",
        metaDesc: "Live rain ranking for the United Kingdom: where Atlantic fronts are dumping the most rain right now, from the western hills eastward, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in the UK right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. As Atlantic fronts pile into the western hills, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is the UK's rain heaviest right now — the western hills or the south? Once readings arrive, this live ranking sorts Cardiff, Manchester, Glasgow, Belfast and more by rainfall.",
      },
    },
  },
  // ══ Brazil — whole-country HEAVY-RAIN ranking (country "BR", kind rain, en+pt) ═══
  {
    slug: "heavy-rain-brazil", kind: "rain", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Brazil — Live Tracker",
        label: "Brazil",
        metaTitle: "Heavy rain in Brazil — where it's pouring hardest live",
        metaDesc: "Live rain ranking for Brazil: where tropical downpours are heaviest right now, from the Amazon to the southern coast, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Brazil right now is in ${d.city}, at ${round(d.value!)} mm in the nowcast window. From the Amazon basin to the rain-soaked southern coast, this live ranking lists the country's ${d.count} wettest cities, updated hourly.`
          : "Where is Brazil's rain heaviest right now — the Amazon or the southern coast? Once readings arrive, this live ranking sorts Belém, Manaus, Rio de Janeiro, Blumenau and more by rainfall.",
      },
      pt: {
        title: "Chuva forte no Brasil — monitor ao vivo",
        label: "Brasil",
        metaTitle: "Chuva forte no Brasil — onde chove com mais força agora",
        metaDesc: "Ranking da chuva ao vivo para o Brasil: onde os temporais estão mais fortes agora, da Amazónia ao litoral sul, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A chuva mais forte do Brasil neste momento é em ${d.city}, com ${round(d.value!)} mm na janela de previsão imediata. Da bacia amazónica ao litoral sul encharcado, este ranking ao vivo apresenta as ${d.count} cidades mais chuvosas do país, atualizado a cada hora.`
          : "Onde chove mais forte no Brasil agora — na Amazónia ou no litoral sul? Assim que chegam os dados, este ranking ao vivo ordena Belém, Manaus, Rio de Janeiro, Blumenau e outras por precipitação.",
      },
    },
  },
  // ══ Japan — whole-country FRESH-SNOW ranking (country "JP", kind snow, en+ja) ════
  {
    slug: "snow-japan", kind: "snow", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Japan — Live Ranking",
        label: "Japan",
        metaTitle: "Fresh snow in Japan — the snowiest cities live",
        metaDesc: "Live snow ranking for Japan: where the most fresh snow is falling right now, from Hokkaido to the Sea of Japan coast, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Japan right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From Hokkaido's powder to the Sea of Japan snow belt, this live ranking lists the country's ${d.count} snowiest cities, updated hourly.`
          : "Where is Japan getting the most snow right now — Hokkaido or the Sea of Japan coast? Once readings arrive, this live ranking sorts Sapporo, Aomori, Niigata, Nagano and more by fresh snow.",
      },
      ja: {
        title: "日本の新雪——ライブランキング",
        label: "日本",
        metaTitle: "日本の新雪：最も雪の多い都市をライブで",
        metaDesc: "日本のリアルタイム降雪ランキング。北海道から日本海側まで、今どこで新雪が最も多いか、毎時更新。",
        lead: (d) => d.city
          ? `現在日本で新雪が最も多いのは${d.city}で、今後1週間で ${round(d.value!)} cm の見込みです。北海道のパウダースノーから日本海側の豪雪地帯まで、この実時間ランキングは全国 ${d.count} の最も雪の多い都市を毎時更新でお届けします。`
          : "いま日本で雪が最も多いのは北海道か、それとも日本海側か——データが届き次第、札幌・青森・新潟・長野などを新雪量順に並べます。",
      },
    },
  },
  // ══ Norway — whole-country FRESH-SNOW ranking (country "NO", kind snow, en+nb) ═══
  {
    slug: "snow-norway", kind: "snow", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Norway — Live Ranking",
        label: "Norway",
        metaTitle: "Fresh snow in Norway — the snowiest towns live",
        metaDesc: "Live snow ranking for Norway: where the most fresh snow is falling right now, from the western mountains to the far north, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Norway right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the western mountains to the far north, this live ranking lists the country's ${d.count} snowiest towns, updated hourly.`
          : "Where is Norway getting the most snow right now — the mountains or the north? Once readings arrive, this live ranking sorts Tromsø, Lillehammer, Bodø, Røros and more by fresh snow.",
      },
      nb: {
        title: "Nysnø i Norge – sanntidsrangering",
        label: "Norge",
        metaTitle: "Nysnø i Norge – de mest snørike stedene i sanntid",
        metaDesc: "Snørangering i sanntid for Norge: hvor det faller mest nysnø akkurat nå, fra fjellet til Nord-Norge, oppdatert hver time.",
        lead: (d) => d.city
          ? `Mest nysnø i Norge akkurat nå får ${d.city}, med ${round(d.value!)} cm ventet den kommende uken. Fra vestlandsfjellene til Nord-Norge viser denne sanntidsrangeringen landets ${d.count} mest snørike steder, oppdatert hver time.`
          : "Hvor kommer det mest snø i Norge akkurat nå – i fjellet eller i nord? Når målingene er inne, sorterer denne sanntidsrangeringen Tromsø, Lillehammer, Bodø, Røros og flere etter nysnø.",
      },
    },
  },
  // ══ Sweden — whole-country FRESH-SNOW ranking (country "SE", kind snow, en+sv) ═══
  {
    slug: "snow-sweden", kind: "snow", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Sweden — Live Ranking",
        label: "Sweden",
        metaTitle: "Fresh snow in Sweden — the snowiest towns live",
        metaDesc: "Live snow ranking for Sweden: where the most fresh snow is falling right now, from the Norrland fells to the south, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Sweden right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the Norrland fells southward, this live ranking lists the country's ${d.count} snowiest towns, updated hourly.`
          : "Where is Sweden getting the most snow right now — the Norrland fells or the south? Once readings arrive, this live ranking sorts Kiruna, Östersund, Åre, Umeå and more by fresh snow.",
      },
      sv: {
        title: "Nysnö i Sverige – liverankning",
        label: "Sverige",
        metaTitle: "Nysnö i Sverige – de mest snörika orterna live",
        metaDesc: "Live-snörankning för Sverige: var det faller mest nysnö just nu, från Norrlandsfjällen till södra Sverige, uppdaterad varje timme.",
        lead: (d) => d.city
          ? `Mest nysnö i Sverige väntas just nu i ${d.city}, med ${round(d.value!)} cm under den kommande veckan. Från Norrlandsfjällen och söderut listar den här liverankningen landets ${d.count} mest snörika orter, uppdaterad varje timme.`
          : "Var faller det mest snö i Sverige just nu – i Norrlandsfjällen eller i söder? När mätvärdena kommer in sorterar den här liverankningen Kiruna, Östersund, Åre, Umeå och fler efter nysnö.",
      },
    },
  },
  // ══ Finland — whole-country FRESH-SNOW ranking (country "FI", kind snow, en+fi) ══
  {
    slug: "snow-finland", kind: "snow", country: "FI", wholeCountry: true, regionSlug: "finland", regionEn: "Finland", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Finland — Live Ranking",
        label: "Finland",
        metaTitle: "Fresh snow in Finland — the snowiest towns live",
        metaDesc: "Live snow ranking for Finland: where the most fresh snow is falling right now, from Lapland southward, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Finland right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the fells of Lapland southward, this live ranking lists the country's ${d.count} snowiest towns, updated hourly.`
          : "Where is Finland getting the most snow right now — Lapland or the south? Once readings arrive, this live ranking sorts Levi, Kuusamo, Rovaniemi, Kajaani and more by fresh snow.",
      },
      fi: {
        title: "Uutta lunta Suomessa – reaaliaikainen listaus",
        label: "Suomi",
        metaTitle: "Uutta lunta Suomessa – lumisimmat paikkakunnat reaaliajassa",
        metaDesc: "Reaaliaikainen lumilistaus Suomelle: missä sataa eniten uutta lunta juuri nyt, Lapista etelään. Lista päivittyy tunneittain.",
        lead: (d) => d.city
          ? `Eniten uutta lunta Suomessa juuri nyt on paikkakunnalla ${d.city}, jonne on tulossa ${round(d.value!)} cm seuraavan viikon aikana. Lapin tuntureilta etelään tämä reaaliaikainen listaus luettelee maan ${d.count} lumisinta paikkakuntaa. Lista päivittyy tunneittain.`
          : "Missä Suomessa sataa eniten lunta juuri nyt – Lapissa vai etelässä? Kun mittaukset saapuvat, tämä listaus järjestää Levin, Kuusamon, Rovaniemen, Kajaanin ja muut uuden lumen mukaan.",
      },
    },
  },
  // ══ Canada — whole-country FRESH-SNOW ranking (country "CA", kind snow, en+fr) ══
  {
    slug: "snow-canada", kind: "snow", country: "CA", wholeCountry: true, regionSlug: "canada", regionEn: "Canada", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Canada — Live Ranking",
        label: "Canada",
        metaTitle: "Fresh snow in Canada — the snowiest cities live",
        metaDesc: "Live snow ranking for Canada: where the most fresh snow is falling right now, from the Rockies to the Quebec snowbelt, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Canada right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the British Columbia Rockies to the Quebec snowbelt, this live ranking lists the country's ${d.count} snowiest cities, updated hourly.`
          : "Where is Canada getting the most snow right now — the Rockies or the Quebec snowbelt? Once readings arrive, this live ranking sorts Quebec City, St. John's, Sudbury, Whistler and more by fresh snow.",
      },
      fr: {
        title: "Neige fraîche au Canada — classement en direct",
        label: "Canada",
        metaTitle: "Neige fraîche au Canada — les villes les plus enneigées en direct",
        metaDesc: "Classement de la neige en direct pour le Canada\u00a0: là où il tombe le plus de neige fraîche en ce moment, des Rocheuses à la ceinture de neige du Québec, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `C'est à ${d.city} qu'il tombe actuellement le plus de neige fraîche au Canada, avec ${round(d.value!)} cm attendus au cours de la semaine à venir. Des Rocheuses de Colombie-Britannique à la ceinture de neige du Québec, ce classement en direct présente les ${d.count} villes les plus enneigées du pays, mis à jour chaque heure.`
          : "Où tombe-t-il le plus de neige au Canada en ce moment — dans les Rocheuses ou la ceinture de neige du Québec\u00a0? Ce classement en direct trie Québec, St. John's, Sudbury, Whistler et d'autres selon la neige fraîche dès que les relevés arrivent.",
      },
    },
  },
  // ══ Switzerland — whole-country FRESH-SNOW ranking (country "CH", kind snow, en+de) ═
  {
    slug: "snow-switzerland", kind: "snow", country: "CH", wholeCountry: true, regionSlug: "switzerland", regionEn: "Switzerland", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Switzerland — Live Ranking",
        label: "Switzerland",
        metaTitle: "Fresh snow in Switzerland — the snowiest places live",
        metaDesc: "Live snow ranking for Switzerland: where the most fresh snow is falling right now across the Alps, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Switzerland right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. Across the Swiss Alps from Valais to Graubünden, this live ranking lists the country's ${d.count} snowiest places, updated hourly.`
          : "Where is Switzerland getting the most snow right now — Valais or Graubünden? Once readings arrive, this live ranking sorts Davos, Zermatt, St. Moritz, Andermatt and more by fresh snow.",
      },
      de: {
        title: "Neuschnee in der Schweiz – Live-Rangliste",
        label: "Schweiz",
        metaTitle: "Neuschnee in der Schweiz – die schneereichsten Orte live",
        metaDesc: "Live-Schnee-Ranking für die Schweiz: wo gerade am meisten Neuschnee in den Alpen fällt, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Den meisten Neuschnee gibt es in der Schweiz gerade in ${d.city} mit ${round(d.value!)} cm in der kommenden Woche. Über die Schweizer Alpen vom Wallis bis Graubünden führt dieses Live-Ranking die ${d.count} schneereichsten Orte des Landes, stündlich aktualisiert.`
          : "Wo fällt in der Schweiz gerade am meisten Schnee – im Wallis oder in Graubünden? Dieses Live-Ranking sortiert Davos, Zermatt, St. Moritz, Andermatt & Co. nach Neuschnee, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ Austria — whole-country FRESH-SNOW ranking (country "AT", kind snow, en+de) ══
  {
    slug: "snow-austria", kind: "snow", country: "AT", wholeCountry: true, regionSlug: "austria", regionEn: "Austria", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Austria — Live Ranking",
        label: "Austria",
        metaTitle: "Fresh snow in Austria — the snowiest places live",
        metaDesc: "Live snow ranking for Austria: where the most fresh snow is falling right now across Tyrol and the Alps, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Austria right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the Arlberg and Tyrol to the Tauern, this live ranking lists the country's ${d.count} snowiest places, updated hourly.`
          : "Where is Austria getting the most snow right now — the Arlberg or the Tauern? Once readings arrive, this live ranking sorts Innsbruck, St. Anton, Sölden, Lienz and more by fresh snow.",
      },
      de: {
        title: "Neuschnee in Österreich – Live-Rangliste",
        label: "Österreich",
        metaTitle: "Neuschnee in Österreich – die schneereichsten Orte live",
        metaDesc: "Live-Schnee-Ranking für Österreich: wo gerade am meisten Neuschnee in Tirol und den Alpen fällt, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Den meisten Neuschnee gibt es in Österreich gerade in ${d.city} mit ${round(d.value!)} cm in der kommenden Woche. Vom Arlberg über Tirol bis zu den Tauern führt dieses Live-Ranking die ${d.count} schneereichsten Orte des Landes, stündlich aktualisiert.`
          : "Wo fällt in Österreich gerade am meisten Schnee – am Arlberg oder in den Tauern? Dieses Live-Ranking sortiert Innsbruck, St. Anton, Sölden, Lienz & Co. nach Neuschnee, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ Pakistan — whole-country AIR-QUALITY ranking (country "PK", kind aqi, en) ════
  {
    slug: "air-quality-pakistan", kind: "aqi", country: "PK", wholeCountry: true, regionSlug: "pakistan", regionEn: "Pakistan", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Pakistan — Live AQI Ranking",
        label: "Pakistan",
        metaTitle: "Air quality in Pakistan — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Pakistan: the cities with the worst air right now by US AQI, from the Punjab smog belt outward, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Pakistan is in ${d.city}, at a US AQI of ${round(d.value!)}. Across the Punjab smog belt and the major cities, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Pakistan's air worst right now — Lahore and Punjab or elsewhere? Once readings arrive, this live ranking sorts Lahore, Karachi, Faisalabad, Peshawar and more by US AQI.",
      },
    },
  },
  // ══ Thailand — whole-country AIR-QUALITY ranking (country "TH", kind aqi, en) ════
  {
    slug: "air-quality-thailand", kind: "aqi", country: "TH", wholeCountry: true, regionSlug: "thailand", regionEn: "Thailand", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Thailand — Live AQI Ranking",
        label: "Thailand",
        metaTitle: "Air quality in Thailand — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Thailand: the cities with the worst air right now by US AQI, from Bangkok to the northern burning season, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Thailand is in ${d.city}, at a US AQI of ${round(d.value!)}. From Bangkok's traffic haze to the northern crop-burning season, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Thailand's air worst right now — Bangkok or the smoky north? Once readings arrive, this live ranking sorts Bangkok, Chiang Mai, Nonthaburi, Chiang Rai and more by US AQI.",
      },
    },
  },
  // ══ Iran — whole-country AIR-QUALITY ranking (country "IR", kind aqi, en+fa) ═════
  {
    slug: "air-quality-iran", kind: "aqi", country: "IR", wholeCountry: true, regionSlug: "iran", regionEn: "Iran", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Iran — Live AQI Ranking",
        label: "Iran",
        metaTitle: "Air quality in Iran — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Iran: the cities with the worst air right now by US AQI, from the Tehran basin outward, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Iran is in ${d.city}, at a US AQI of ${round(d.value!)}. From the Tehran basin to the industrial cities, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Iran's air worst right now — the Tehran basin or elsewhere? Once readings arrive, this live ranking sorts Tehran, Ahvaz, Isfahan, Karaj and more by US AQI.",
      },
      fa: {
        title: "کیفیت هوا در ایران — رتبه‌بندی زنده AQI",
        label: "ایران",
        metaTitle: "کیفیت هوا در ایران — آلوده‌ترین شهرها به‌صورت زنده",
        metaDesc: "رتبه‌بندی زنده کیفیت هوا برای ایران: شهرهایی که هم‌اکنون بدترین هوا را بر اساس شاخص AQI آمریکا دارند، از تهران به بیرون، به‌روزرسانی ساعت‌به‌ساعت.",
        lead: (d) => d.city
          ? `در حال حاضر بدترین هوای ایران در ${d.city} با شاخص AQI آمریکا برابر ${round(d.value!)} است. از حوضه تهران تا شهرهای صنعتی، این جدول زنده ${d.count} شهر آلوده‌ی کشور را برمی‌شمارد و هر ساعت به‌روز می‌شود.`
          : "هم‌اکنون بدترین هوای ایران کجاست — حوضه تهران یا جای دیگر؟ به‌محض دریافت داده‌ها، این جدول زنده تهران، اهواز، اصفهان، کرج و شهرهای دیگر را بر اساس شاخص AQI آمریکا مرتب می‌کند.",
      },
    },
  },
  // ══ Indonesia — whole-country AIR-QUALITY ranking (country "ID", kind aqi, en) ═══
  {
    slug: "air-quality-indonesia", kind: "aqi", country: "ID", wholeCountry: true, regionSlug: "indonesia", regionEn: "Indonesia", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Indonesia — Live AQI Ranking",
        label: "Indonesia",
        metaTitle: "Air quality in Indonesia — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Indonesia: the cities with the worst air right now by US AQI, from Jakarta to the haze of the fire season, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Indonesia is in ${d.city}, at a US AQI of ${round(d.value!)}. From Jakarta's traffic smog to the peat-fire haze over Sumatra and Kalimantan, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Indonesia's air worst right now — Jakarta or the fire-season haze? Once readings arrive, this live ranking sorts Jakarta, Bandung, Palembang, Pekanbaru and more by US AQI.",
      },
    },
  },
  // ══ Australia — whole-country UV ranking (country "AU", kind uv, en) ═════════════
  {
    slug: "uv-index-australia", kind: "uv", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Australian Sun — Live UV Index Ranking",
        label: "Australia",
        metaTitle: "UV index in Australia — where the sun burns hardest live",
        metaDesc: "Live UV ranking for Australia: why the southern summer sun reads higher than Europe's, and which cities stand under the strongest beam at this moment.",
        lead: (d) => d.city
          ? `Australia's fiercest ultraviolet is over ${d.city} at the moment, UV ${round(d.value!)}. Three things stack up here: the southern summer falls in the weeks when Earth is closest to the sun, the ozone column over this hemisphere is thinner than the one over Europe, and air coming off the interior carries almost no industrial haze to scatter the beam. The ${d.count} strongest readings are re-sorted every hour.`
          : "Australia measures its sun in minutes to burn rather than in hours of sunshine. As soon as readings land, Darwin, Cairns, Brisbane, Perth, Alice Springs and the rest are ordered here by UV index, the harshest first.",
      },
    },
  },
  // ══ New Zealand — whole-country UV ranking (country "NZ", kind uv, en) ═══════════
  {
    slug: "uv-index-new-zealand", kind: "uv", country: "NZ", wholeCountry: true, regionSlug: "new-zealand", regionEn: "New Zealand", inSitemap: true,
    copy: {
      en: {
        title: "New Zealand's Clean-Air Sun — Live UV Index",
        label: "New Zealand",
        metaTitle: "UV index in New Zealand — the strongest sun, city by city",
        metaDesc: "Live UV ranking for New Zealand: clean Southern Ocean air, a thinner ozone column and alpine altitude, ranked city by city and re-checked hourly.",
        lead: (d) => d.city
          ? `${d.city} carries New Zealand's strongest ultraviolet right now, at UV ${round(d.value!)}. Summer peaks here run well above what the same latitude reads in Europe, and the reason is what is missing: the Southern Ocean delivers air with almost no aerosol in it, the ozone layer overhead is thinner, and in the Southern Alps altitude and snow send a second dose back up from below. The ${d.count} highest readings are listed here and re-sorted hourly.`
          : "Clean air is why the sun bites so hard here — there is little dust or haze between the Tasman and the Pacific to blunt it. Once readings arrive, Auckland, Napier, Nelson, Christchurch, Queenstown and more are ranked by UV index, strongest first.",
      },
    },
  },
  // ══ France — whole-country POLLEN ranking (country "FR", kind pollen, en+fr) ═════
  {
    slug: "pollen-france", kind: "pollen", country: "FR", wholeCountry: true, regionSlug: "france", regionEn: "France", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in France — Live Allergy Ranking",
        label: "France",
        metaTitle: "Pollen in France — cypress, birch and Rhône ragweed live",
        metaDesc: "Live pollen ranking for France: three overlapping allergy seasons — Provençal cypress, northern birch and the ragweed of the Rhône corridor — recounted hourly.",
        lead: (d) => d.city
          ? `${d.city} carries the heaviest pollen load in France at the moment, ${round(d.value!)} grains/m³. France is really three allergy seasons in one country: cypress fills the air in Provence as early as February, birch takes the north and the east through April, and from August the ragweed that colonised the Rhône corridor around Lyon and Valence produces one of the worst late-summer counts in western Europe. All ${d.count} cities are recounted every hour.`
          : "Cypress in Provence, birch in the north, ragweed down the Rhône — the French pollen calendar rarely leaves a quiet month. As soon as counts come in, Lyon, Valence, Paris, Bordeaux, Toulouse, Marseille and more are sorted here from the heaviest load down.",
      },
    },
  },
  // ══ United Kingdom — whole-country POLLEN ranking (country "GB", kind pollen, en) ═
  {
    slug: "pollen-uk", kind: "pollen", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in the UK — Live Allergy Ranking",
        label: "United Kingdom",
        metaTitle: "Pollen in the UK — where the count is highest live",
        metaDesc: "Live pollen ranking for the United Kingdom: where the hay-fever load is highest right now, updated hourly.",
        lead: (d) => d.city
          ? `The highest pollen load in the UK right now is in ${d.city}, at ${round(d.value!)} grains/m³. As grass pollen peaks across the country, this live ranking lists the ${d.count} cities with the worst hay-fever load, updated hourly.`
          : "Where is the UK's pollen worst right now — the south or the Midlands? Once readings arrive, this live ranking sorts London, Birmingham, Bristol, Nottingham and more by pollen count.",
      },
    },
  },
  // ══ Japan — whole-country MUGGINESS ranking (country "JP", kind mugginess, en+ja) ═
  {
    slug: "mugginess-japan", kind: "mugginess", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in Japan — Live Dew Point Ranking",
        label: "Japan",
        metaTitle: "Mugginess in Japan — where the air feels heaviest",
        metaDesc: "Live dew point ranking for Japan: where the air is most oppressive right now, from the tsuyu rains to the late-summer nights the sea keeps warm, updated hourly.",
        lead: (d) => d.city
          ? `Nowhere in Japan feels heavier than ${d.city} right now, with a dew point of ${round(d.value!)} °C. The country is muggy because it is surrounded: the Pacific high drives saturated air north over the Kuroshio, and even the Sea of Japan coast, where the föhn dries the air on its way across the mountains, has the warm Tsushima Current closing the nights back in. ${d.count} cities, re-sorted every hour.`
          : "Mushiatsui is a separate word from atsui for a reason: what makes a Japanese August hard to sleep through is the dew point rather than the thermometer, and the sea holds it high long after the tsuyu rains have ended. Once readings come in, this live ranking places Tokyo, Osaka, Nagoya, Fukuoka and more in order of how oppressive the air feels.",
      },
    },
  },
  // ══ United States — whole-country MUGGINESS ranking (country "US", kind mugginess, en) ═
  {
    slug: "mugginess-usa", kind: "mugginess", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in the USA — Live Humidity Ranking",
        label: "United States",
        metaTitle: "Mugginess in the USA — where the air is most oppressive live",
        metaDesc: "Live mugginess ranking for the United States: where the air feels most oppressive right now, by dew point, from the Gulf Coast outward, updated hourly.",
        lead: (d) => d.city
          ? `The muggiest place in the USA right now is ${d.city}, with a dew point of ${round(d.value!)} °C. From the Gulf Coast to the humid Midwest, this live ranking lists the ${d.count} cities where the air is most oppressive, updated hourly.`
          : "Where is the USA muggiest right now — the Gulf Coast or the Midwest? Once readings arrive, this live ranking sorts Houston, New Orleans, Miami, Chicago and more by dew point.",
      },
    },
  },
  // ══ Spain — whole-country TROPICAL-NIGHTS ranking (country "ES", kind warmNight, en+es) ═
  {
    slug: "tropical-nights-spain", kind: "warmNight", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Tropical nights in Spain — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Spain: where the overnight low stays highest right now, from the Mediterranean coast outward, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Spain right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Along the Mediterranean coast and the southern cities, this live ranking lists the ${d.count} places with the hottest nights, updated hourly.`
          : "Where are Spain's nights warmest right now — the Mediterranean coast or Andalusia? Once readings arrive, this live ranking sorts Barcelona, Valencia, Málaga, Palma and more by overnight low.",
      },
      es: {
        title: "Noches tropicales en España — clasificación en directo",
        label: "España",
        metaTitle: "Noches tropicales en España — dónde son más cálidas ahora",
        metaDesc: "Clasificación de noches tropicales en directo para España: dónde la mínima nocturna se mantiene más alta ahora, del litoral mediterráneo hacia el interior, actualizada cada hora.",
        lead: (d) => d.city
          ? `La noche más cálida de España en este momento es en ${d.city}, donde la mínima no baja de ${round(d.value!)} °C. En el litoral mediterráneo y las ciudades del sur, esta clasificación en directo muestra los ${d.count} lugares con las noches más cálidas, actualizada cada hora.`
          : "¿Dónde son más cálidas las noches en España ahora mismo, en el litoral mediterráneo o en Andalucía? En cuanto llegan los datos, esta clasificación en directo ordena Barcelona, Valencia, Málaga, Palma y más por la mínima nocturna.",
      },
    },
  },
  // ══ Italy — whole-country TROPICAL-NIGHTS ranking (country "IT", kind warmNight, en+it) ═
  {
    slug: "tropical-nights-italy", kind: "warmNight", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Italy — Live Ranking",
        label: "Italy",
        metaTitle: "Tropical nights in Italy — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Italy: where the overnight low stays highest right now, from the coasts and the Po valley, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Italy right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Along the coasts and across the muggy Po valley, this live ranking lists the ${d.count} places with the hottest nights, updated hourly.`
          : "Where are Italy's nights warmest right now — the coasts or the Po valley? Once readings arrive, this live ranking sorts Rome, Naples, Palermo, Milan and more by overnight low.",
      },
      it: {
        title: "Notti tropicali in Italia — classifica in diretta",
        label: "Italia",
        metaTitle: "Notti tropicali in Italia — dove le notti restano più calde in diretta",
        metaDesc: "Classifica delle notti tropicali in diretta per l'Italia: dove la minima notturna resta più alta adesso, dalle coste alla Pianura Padana, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `La notte più calda in Italia in questo momento è a ${d.city}, dove la minima non scende sotto i ${round(d.value!)} °C. Lungo le coste e nell'afosa Pianura Padana, questa classifica in diretta elenca i ${d.count} luoghi con le notti più calde, aggiornata ogni ora.`
          : "Dove le notti sono più calde in Italia adesso — sulle coste o nella Pianura Padana? Appena arrivano i dati, questa classifica in diretta ordina Roma, Napoli, Palermo, Milano e altri per minima notturna.",
      },
    },
  },
  // ══ Spain — whole-country SEA-TEMPERATURE ranking (country "ES", kind sea, en+es) ═
  {
    slug: "sea-temperature-spain", kind: "sea", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Sea temperature in Spain — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Spain: where the bathing water is warmest right now, from the Mediterranean to the Canaries, updated hourly.",
        lead: (d) => d.city
          ? `The warmest bathing water in Spain right now is at ${d.city}, at ${round(d.value!)} °C. From the Mediterranean coast to the Canary Islands, this live ranking lists the ${d.count} coastal spots with the warmest sea, updated hourly.`
          : "Where is Spain's sea warmest right now — the Mediterranean or the Canaries? Once readings arrive, this live ranking sorts Málaga, Valencia, Palma, Las Palmas and more by sea temperature.",
      },
      es: {
        title: "Temperatura del mar en España — clasificación en directo",
        label: "España",
        metaTitle: "Temperatura del mar en España — el agua de baño más cálida en directo",
        metaDesc: "Clasificación de la temperatura del mar en directo para España: dónde el agua de baño está más cálida ahora, del Mediterráneo a Canarias, actualizada cada hora.",
        lead: (d) => d.city
          ? `El agua de baño más cálida de España está ahora mismo en ${d.city}, a ${round(d.value!)} °C. Del litoral mediterráneo a las islas Canarias, esta clasificación en directo muestra los ${d.count} puntos costeros con el mar más cálido, actualizada cada hora.`
          : "¿Dónde está más cálido el mar en España ahora mismo, en el Mediterráneo o en Canarias? En cuanto llegan los datos, esta clasificación en directo ordena Málaga, Valencia, Palma, Las Palmas y más por temperatura del agua.",
      },
    },
  },
  // ══ Greece — whole-country SEA-TEMPERATURE ranking (country "GR", kind sea, en+el) ═
  {
    slug: "sea-temperature-greece", kind: "sea", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Greece — Live Ranking",
        label: "Greece",
        metaTitle: "Sea temperature in Greece — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Greece: where the bathing water is warmest right now, across the Aegean and Ionian, updated hourly.",
        lead: (d) => d.city
          ? `The warmest bathing water in Greece right now is at ${d.city}, at ${round(d.value!)} °C. Across the Aegean and the Ionian islands, this live ranking lists the ${d.count} coastal spots with the warmest sea, updated hourly.`
          : "Where is Greece's sea warmest right now — the Aegean or the Ionian? Once readings arrive, this live ranking sorts Athens, Thessaloniki, Heraklion, Rhodes and more by sea temperature.",
      },
      el: {
        title: "Θερμοκρασία θάλασσας στην Ελλάδα — ζωντανή κατάταξη",
        label: "Ελλάδα",
        metaTitle: "Θερμοκρασία θάλασσας στην Ελλάδα — τα πιο ζεστά νερά τώρα",
        metaDesc: "Ζωντανή κατάταξη θερμοκρασίας θάλασσας για την Ελλάδα: πού είναι πιο ζεστά τα νερά κολύμβησης τώρα, από το Αιγαίο ως το Ιόνιο, με ωριαία ενημέρωση.",
        lead: (d) => d.city
          ? `Τα πιο ζεστά νερά κολύμβησης στην Ελλάδα αυτή τη στιγμή είναι στην περιοχή ${d.city}, στους ${round(d.value!)} °C. Από το Αιγαίο ως τα Ιόνια νησιά, αυτή η ζωντανή κατάταξη παρουσιάζει τα ${d.count} παράκτια σημεία με την πιο ζεστή θάλασσα, με ωριαία ενημέρωση.`
          : "Πού είναι πιο ζεστή η θάλασσα στην Ελλάδα τώρα — στο Αιγαίο ή στο Ιόνιο; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Θεσσαλονίκη, Ηράκλειο, Ρόδο και άλλα κατά θερμοκρασία θάλασσας.",
      },
    },
  },
  // ══ Italy — whole-country SEA-TEMPERATURE ranking (country "IT", kind sea, en+it) ═
  {
    slug: "sea-temperature-italy", kind: "sea", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Italy — Live Ranking",
        label: "Italy",
        metaTitle: "Sea temperature in Italy — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Italy: where the bathing water is warmest right now, from the Adriatic to Sicily and Sardinia, updated hourly.",
        lead: (d) => d.city
          ? `The warmest bathing water in Italy right now is at ${d.city}, at ${round(d.value!)} °C. From the Adriatic to the coasts of Sicily and Sardinia, this live ranking lists the ${d.count} coastal spots with the warmest sea, updated hourly.`
          : "Where is Italy's sea warmest right now — the Adriatic or around the islands? Once readings arrive, this live ranking sorts Naples, Palermo, Bari, Cagliari and more by sea temperature.",
      },
      it: {
        title: "Temperatura del mare in Italia — classifica in diretta",
        label: "Italia",
        metaTitle: "Temperatura del mare in Italia — le acque di balneazione più calde in diretta",
        metaDesc: "Classifica della temperatura del mare in diretta per l'Italia: dove l'acqua è più calda adesso, dall'Adriatico a Sicilia e Sardegna, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `L'acqua di balneazione più calda in Italia in questo momento è a ${d.city}, a ${round(d.value!)} °C. Dall'Adriatico alle coste di Sicilia e Sardegna, questa classifica in diretta elenca i ${d.count} tratti costieri con il mare più caldo, aggiornata ogni ora.`
          : "Dove il mare è più caldo in Italia adesso — nell'Adriatico o attorno alle isole? Appena arrivano i dati, questa classifica in diretta ordina Napoli, Palermo, Bari, Cagliari e altri per temperatura del mare.",
      },
    },
  },
  // ══ Spain — whole-country SUNSHINE-HOURS ranking (country "ES", kind sun, en+es) ═
  {
    slug: "sunshine-hours-spain", kind: "sun", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Sunshine in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Sunshine in Spain — the sunniest cities live",
        metaDesc: "Live sunshine ranking for Spain: where the sun has shone longest today, from Andalusia to the central plateau, updated hourly.",
        lead: (d) => d.city
          ? `The sunniest place in Spain today is ${d.city}, with ${round(d.value!)} h of sunshine. From Andalusia to the central plateau, this live ranking lists the ${d.count} sunniest cities today, updated hourly.`
          : "Where is Spain sunniest today — Andalusia or the south-east coast? Once readings arrive, this live ranking sorts Seville, Alicante, Murcia, Almería and more by sunshine hours.",
      },
      es: {
        title: "Horas de sol en España — clasificación en directo",
        label: "España",
        metaTitle: "Horas de sol en España — las ciudades más soleadas en directo",
        metaDesc: "Clasificación de horas de sol en directo para España: dónde ha lucido más el sol hoy, de Andalucía a la meseta, actualizada cada hora.",
        lead: (d) => d.city
          ? `El lugar más soleado de España hoy es ${d.city}, con ${round(d.value!)} h de sol. De Andalucía a la meseta central, esta clasificación en directo muestra las ${d.count} ciudades más soleadas del día, actualizada cada hora.`
          : "¿Dónde luce más el sol en España hoy, en Andalucía o en el sureste? En cuanto llegan los datos, esta clasificación en directo ordena Sevilla, Alicante, Murcia, Almería y más por horas de sol.",
      },
    },
  },
  // ══ Australia — whole-country SUNSHINE-HOURS ranking (country "AU", kind sun, en) ═
  {
    slug: "sunshine-hours-australia", kind: "sun", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Sunshine in Australia — Live Ranking",
        label: "Australia",
        metaTitle: "Sunshine in Australia — the sunniest cities live",
        metaDesc: "Live sunshine ranking for Australia: where the sun has shone longest today, from the interior to the coasts, updated hourly.",
        lead: (d) => d.city
          ? `The sunniest place in Australia today is ${d.city}, with ${round(d.value!)} h of sunshine. From the sun-drenched interior to the coasts, this live ranking lists the ${d.count} sunniest cities today, updated hourly.`
          : "Where is Australia sunniest today — the interior or the coast? Once readings arrive, this live ranking sorts Perth, Adelaide, Alice Springs, Brisbane and more by sunshine hours.",
      },
    },
  },
  // ══ Egypt — whole-country SUNSHINE-HOURS ranking (country "EG", kind sun, en+ar) ═
  {
    slug: "sunshine-hours-egypt", kind: "sun", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Sunshine in Egypt — Live Ranking",
        label: "Egypt",
        metaTitle: "Sunshine in Egypt — the sunniest cities live",
        metaDesc: "Live sunshine ranking for Egypt: where the sun has shone longest today, along the Nile and across the desert, updated hourly.",
        lead: (d) => d.city
          ? `The sunniest place in Egypt today is ${d.city}, with ${round(d.value!)} h of sunshine. Along the Nile and across the surrounding desert, this live ranking lists the ${d.count} sunniest cities today, updated hourly.`
          : "Where is Egypt sunniest today — the desert or the coast? Once readings arrive, this live ranking sorts Aswan, Luxor, Cairo, Asyut and more by sunshine hours.",
      },
      ar: {
        title: "ساعات الشمس في مصر — تصنيف مباشر",
        label: "مصر",
        metaTitle: "ساعات الشمس في مصر — أكثر المدن سطوعًا للشمس مباشرةً",
        metaDesc: "تصنيف مباشر لساعات سطوع الشمس في مصر: أين سطعت الشمس أطول اليوم، على ضفاف النيل وعبر الصحراء، ويُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أكثر مكان مشمس في مصر اليوم هو ${d.city}، بـ ${round(d.value!)} ساعة شمس. على ضفاف النيل وعبر الصحراء المحيطة، يعرض هذا التصنيف المباشر أكثر ${d.count} مدينة سطعت فيها الشمس اليوم، ويُحدَّث كل ساعة.`
          : "أين تسطع الشمس أطول في مصر اليوم — في الصحراء أم على الساحل؟ فور توفّر القياسات، يرتّب هذا التصنيف المباشر أسوان والأقصر والقاهرة وأسيوط وغيرها حسب ساعات الشمس.",
      },
    },
  },
  // ══ Australia — whole-country FIRE-WEATHER ranking (country "AU", kind fire, en) ══
  {
    slug: "fire-weather-australia", kind: "fire", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in Australia — Live Ranking",
        label: "Australia",
        metaTitle: "Fire weather in Australia — highest bushfire danger live",
        metaDesc: "Live fire-danger ranking for Australia: where bushfire weather is most dangerous right now, from the interior to the south-east, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Australia right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. As heat, wind and dryness combine, this live ranking lists the ${d.count} places with the most dangerous fire weather, updated hourly.`
          : "Where is Australia's fire danger highest right now — the south-east or the interior? Once readings arrive, this live ranking sorts Sydney, Adelaide, Canberra, Perth and more by fire-weather score.",
      },
    },
  },
  // ══ Greece — whole-country FIRE-WEATHER ranking (country "GR", kind fire, en+el) ══
  {
    slug: "fire-weather-greece", kind: "fire", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in Greece — Live Ranking",
        label: "Greece",
        metaTitle: "Fire weather in Greece — highest wildfire danger live",
        metaDesc: "Live fire-danger ranking for Greece: where wildfire weather is most dangerous right now, as heat and the meltemi dry the landscape, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Greece right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. As summer heat and the meltemi wind dry the landscape, this live ranking lists the ${d.count} places with the most dangerous fire weather, updated hourly.`
          : "Where is Greece's fire danger highest right now — Attica or the islands? Once readings arrive, this live ranking sorts Athens, Patras, Heraklion, Volos and more by fire-weather score.",
      },
      el: {
        title: "Κίνδυνος πυρκαγιάς στην Ελλάδα — ζωντανή κατάταξη",
        label: "Ελλάδα",
        metaTitle: "Κίνδυνος πυρκαγιάς στην Ελλάδα — πού είναι μεγαλύτερος τώρα",
        metaDesc: "Ζωντανή κατάταξη κινδύνου πυρκαγιάς για την Ελλάδα: πού ο καιρός ευνοεί πυρκαγιές αυτή τη στιγμή, καθώς η ζέστη και το μελτέμι ξηραίνουν το τοπίο, με ωριαία ενημέρωση.",
        lead: (d) => d.city
          ? `Ο μεγαλύτερος κίνδυνος πυρκαγιάς στην Ελλάδα αυτή τη στιγμή είναι στην περιοχή ${d.city}, με δείκτη επικινδυνότητας ${round(d.value!)}. Καθώς η ζέστη, ο άνεμος και η ξηρασία συνδυάζονται, αυτή η ζωντανή κατάταξη παρουσιάζει τα ${d.count} σημεία με τον πιο επικίνδυνο καιρό για πυρκαγιές, με ωριαία ενημέρωση.`
          : "Πού είναι μεγαλύτερος ο κίνδυνος πυρκαγιάς στην Ελλάδα τώρα — στην Αττική ή στα νησιά; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Πάτρα, Ηράκλειο, Βόλο και άλλα κατά τον δείκτη κινδύνου πυρκαγιάς.",
      },
    },
  },
  // ══ Portugal — whole-country FIRE-WEATHER ranking (country "PT", kind fire, en+pt) ═
  {
    slug: "fire-weather-portugal", kind: "fire", country: "PT", wholeCountry: true, regionSlug: "portugal", regionEn: "Portugal", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in Portugal — Live Ranking",
        label: "Portugal",
        metaTitle: "Fire weather in Portugal — highest wildfire danger live",
        metaDesc: "Live fire-danger ranking for Portugal: where wildfire weather is most dangerous right now, across the interior and the north, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Portugal right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. As heat, wind and dryness combine across the interior and the north, this live ranking lists the ${d.count} most dangerous places, updated hourly.`
          : "Where is Portugal's fire danger highest right now — the interior or the north? Once readings arrive, this live ranking sorts Lisbon, Porto, Coimbra, Vila Real and more by fire-weather score.",
      },
      pt: {
        title: "Risco de incêndio em Portugal — classificação ao vivo",
        label: "Portugal",
        metaTitle: "Risco de incêndio em Portugal — onde o perigo é maior agora",
        metaDesc: "Classificação do risco de incêndio ao vivo para Portugal: onde o tempo favorece incêndios agora, do interior ao norte, atualizada a cada hora.",
        lead: (d) => d.city
          ? `O maior risco de incêndio em Portugal neste momento é em ${d.city}, com um índice de ${round(d.value!)}. Quando o calor, o vento e a secura se juntam no interior e no norte, esta classificação ao vivo apresenta os ${d.count} locais mais perigosos, atualizada a cada hora.`
          : "Onde é maior o risco de incêndio em Portugal agora — no interior ou no norte? Assim que chegam os dados, esta classificação ao vivo ordena Lisboa, Porto, Coimbra, Vila Real e outros por índice de risco de incêndio.",
      },
    },
  },
  // ══ Spain — whole-country DRY-SPELL ranking (country "ES", kind drought, en+es) ══
  {
    slug: "dry-spell-spain", kind: "drought", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Dry spell in Spain — the longest without rain live",
        metaDesc: "Live dry-spell ranking for Spain: where it has gone longest without rain, from the south-east to the interior, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Spain right now is at ${d.city}, ${round(d.value!)} days since the last rain. From the arid south-east to the interior, this live ranking lists the ${d.count} cities that have gone longest without rain, updated hourly.`
          : "Where has Spain gone longest without rain — the south-east or the interior? Once readings arrive, this live ranking sorts Almería, Murcia, Alicante, Madrid and more by days since rain.",
      },
      es: {
        title: "Sequía en España — clasificación en directo",
        label: "España",
        metaTitle: "Sequía en España — las rachas más largas sin lluvia en directo",
        metaDesc: "Clasificación de la sequía en directo para España: dónde lleva más tiempo sin llover, del sureste al interior, actualizada cada hora.",
        lead: (d) => d.city
          ? `La racha seca más larga en España está ahora mismo en ${d.city}, con ${round(d.value!)} días desde la última lluvia. Del árido sureste al interior, esta clasificación en directo muestra las ${d.count} ciudades que llevan más tiempo sin llover, actualizada cada hora.`
          : "¿Dónde lleva España más tiempo sin llover — en el sureste o en el interior? En cuanto llegan los datos, esta clasificación en directo ordena Almería, Murcia, Alicante, Madrid y más por días sin lluvia.",
      },
    },
  },
  // ══ Australia — whole-country DRY-SPELL ranking (country "AU", kind drought, en) ══
  {
    slug: "dry-spell-australia", kind: "drought", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Australia — Live Ranking",
        label: "Australia",
        metaTitle: "Dry spell in Australia — the longest without rain live",
        metaDesc: "Live dry-spell ranking for Australia: where it has gone longest without rain, across the interior and the south, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Australia right now is at ${d.city}, ${round(d.value!)} days since the last rain. Across the parched interior and the south, this live ranking lists the ${d.count} places that have gone longest without rain, updated hourly.`
          : "Where has Australia gone longest without rain — the interior or the south? Once readings arrive, this live ranking sorts Alice Springs, Adelaide, Perth, Mildura and more by days since rain.",
      },
    },
  },
  // ══ United States — whole-country DRY-SPELL ranking (country "US", kind drought, en) ═
  {
    slug: "dry-spell-usa", kind: "drought", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in the USA — Live Ranking",
        label: "United States",
        metaTitle: "Dry spell in the USA — the longest without rain live",
        metaDesc: "Live dry-spell ranking for the United States: where it has gone longest without rain, from the Southwest outward, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in the USA right now is at ${d.city}, ${round(d.value!)} days since the last rain. From the arid Southwest to the southern Plains, this live ranking lists the ${d.count} cities that have gone longest without rain, updated hourly.`
          : "Where has the USA gone longest without rain — the Southwest or California? Once readings arrive, this live ranking sorts Phoenix, Las Vegas, Los Angeles, El Paso and more by days since rain.",
      },
    },
  },
  // ══ Canada — whole-country WIND-CHILL ranking (country "CA", kind windChill, en+fr) ═
  {
    slug: "wind-chill-canada", kind: "windChill", country: "CA", wholeCountry: true, regionSlug: "canada", regionEn: "Canada", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Canada — Live Ranking",
        label: "Canada",
        metaTitle: "Wind chill in Canada — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Canada: where it feels coldest right now once the wind is factored in, from the Prairies to the north, updated hourly.",
        lead: (d) => d.city
          ? `It feels coldest in Canada right now at ${d.city}, a wind chill of ${round(d.value!)} °C. With the wind factored in across the Prairies and the north, this live ranking lists the ${d.count} places that feel coldest, updated hourly.`
          : "Where does Canada feel coldest right now — the Prairies or the north? Once readings arrive, this live ranking sorts Winnipeg, Regina, Edmonton, Yellowknife and more by wind chill.",
      },
      fr: {
        title: "Refroidissement éolien au Canada — classement en direct",
        label: "Canada",
        metaTitle: "Refroidissement éolien au Canada — où il fait le plus froid ressenti en direct",
        metaDesc: "Classement du refroidissement éolien en direct pour le Canada\u00a0: où il fait le plus froid ressenti, vent compris, des Prairies au Grand Nord, mis à jour chaque heure.",
        lead: (d) => d.city
          ? `C'est à ${d.city} qu'il fait le plus froid ressenti au Canada en ce moment, avec un refroidissement éolien de ${round(d.value!)} °C. Vent compris, des Prairies au Grand Nord, ce classement en direct présente les ${d.count} endroits où le ressenti est le plus froid, mis à jour chaque heure.`
          : "Où fait-il le plus froid ressenti au Canada en ce moment — dans les Prairies ou le Grand Nord\u00a0? Ce classement en direct trie Winnipeg, Regina, Edmonton, Yellowknife et d'autres selon le refroidissement éolien dès que les relevés arrivent.",
      },
    },
  },
  // ══ Russia — whole-country WIND-CHILL ranking (country "RU", kind windChill, en+ru) ═
  {
    slug: "wind-chill-russia", kind: "windChill", country: "RU", wholeCountry: true, regionSlug: "russia", regionEn: "Russia", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Russia — Live Ranking",
        label: "Russia",
        metaTitle: "Wind chill in Russia — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Russia: where it feels coldest right now with the wind factored in, from Siberia to the Urals, updated hourly.",
        lead: (d) => d.city
          ? `It feels coldest in Russia right now at ${d.city}, a wind chill of ${round(d.value!)} °C. From the Siberian interior to the Urals, this live ranking lists the ${d.count} places that feel coldest, updated hourly.`
          : "Where does Russia feel coldest right now — Siberia or the Urals? Once readings arrive, this live ranking sorts Yakutsk, Novosibirsk, Omsk, Chelyabinsk and more by wind chill.",
      },
      ru: {
        title: "Ощущаемая температура в России — рейтинг в реальном времени",
        label: "Россия",
        metaTitle: "Ощущаемая температура в России — где холоднее всего по ощущению",
        metaDesc: "Живой рейтинг ощущаемой температуры (с учётом ветра) по России: где холоднее всего по ощущению, от Сибири до Урала, обновляется каждый час.",
        lead: (d) => d.city
          ? `Холоднее всего по ощущению в России сейчас в городе ${d.city} — ${round(d.value!)} °C с учётом ветра. От Сибири до Урала этот живой рейтинг показывает ${d.count} мест с самой низкой ощущаемой температурой и обновляется каждый час.`
          : "Где в России сейчас холоднее всего по ощущению — в Сибири или на Урале? Как только поступят данные, этот живой рейтинг отсортирует Якутск, Новосибирск, Омск, Челябинск и другие города по ощущаемой температуре.",
      },
    },
  },
  // ══ Finland — whole-country WIND-CHILL ranking (country "FI", kind windChill, en+fi) ═
  {
    slug: "wind-chill-finland", kind: "windChill", country: "FI", wholeCountry: true, regionSlug: "finland", regionEn: "Finland", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Finland — Live Ranking",
        label: "Finland",
        metaTitle: "Wind chill in Finland — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Finland: where it feels coldest right now with the wind factored in, from Lapland southward, updated hourly.",
        lead: (d) => d.city
          ? `It feels coldest in Finland right now at ${d.city}, a wind chill of ${round(d.value!)} °C. With the wind factored in from Lapland southward, this live ranking lists the ${d.count} places that feel coldest, updated hourly.`
          : "Where does Finland feel coldest right now — Lapland or the interior? Once readings arrive, this live ranking sorts Sodankylä, Kuusamo, Rovaniemi, Kajaani and more by wind chill.",
      },
      fi: {
        title: "Pakkasen purevuus Suomessa – reaaliaikainen listaus",
        label: "Suomi",
        metaTitle: "Pakkasen purevuus Suomessa – missä tuntuu kylmimmältä reaaliajassa",
        metaDesc: "Reaaliaikainen tuntolämpötilalistaus Suomelle: missä tuntuu kylmimmältä tuuli huomioiden, Lapista etelään. Lista päivittyy tunneittain.",
        lead: (d) => d.city
          ? `Kylmimmältä Suomessa tuntuu juuri nyt paikkakunnalla ${d.city}, jossa tuntolämpötila on ${round(d.value!)} °C. Tuuli huomioiden Lapista etelään tämä reaaliaikainen listaus luettelee ${d.count} kylmimmältä tuntuvaa paikkakuntaa. Lista päivittyy tunneittain.`
          : "Missä Suomessa tuntuu kylmimmältä juuri nyt – Lapissa vai sisämaassa? Kun mittaukset saapuvat, tämä listaus järjestää Sodankylän, Kuusamon, Rovaniemen, Kajaanin ja muut tuntolämpötilan mukaan.",
      },
    },
  },
  // ══ United Kingdom — whole-country FROST ranking (country "GB", kind frost, en) ══
  {
    slug: "frost-uk", kind: "frost", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Frost in the UK — Live Ranking",
        label: "United Kingdom",
        metaTitle: "Frost in the UK — the coldest nights live",
        metaDesc: "Live frost ranking for the United Kingdom: where the overnight low is coldest right now, from the Scottish glens southward, updated hourly.",
        lead: (d) => d.city
          ? `The hardest frost in the UK tonight is at ${d.city}, where the low reaches ${round(d.value!)} °C. From the frost-prone Scottish glens to sheltered inland hollows, this live ranking lists the ${d.count} coldest overnight spots, updated hourly.`
          : "Where is the UK's frost hardest tonight — the Scottish glens or inland England? Once readings arrive, this live ranking sorts Aviemore, Braemar, Shawbury, Benson and more by overnight low.",
      },
    },
  },
  // ══ Germany — whole-country FROST ranking (country "DE", kind frost, en+de) ══════
  {
    slug: "frost-germany", kind: "frost", country: "DE", wholeCountry: true, regionSlug: "germany", regionEn: "Germany", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Germany — Live Ranking",
        label: "Germany",
        metaTitle: "Frost in Germany — the coldest nights live",
        metaDesc: "Live frost ranking for Germany: where the overnight low is coldest right now, from the Alpine foreland to the eastern lowlands, updated hourly.",
        lead: (d) => d.city
          ? `The hardest frost in Germany tonight is at ${d.city}, where the low reaches ${round(d.value!)} °C. From the Alpine foreland to the frost hollows of the low mountains, this live ranking lists the ${d.count} coldest overnight spots, updated hourly.`
          : "Where is Germany's frost hardest tonight — the Alpine foreland or the eastern lowlands? Once readings arrive, this live ranking sorts Munich, Oberstdorf, Dresden, Cottbus and more by overnight low.",
      },
      de: {
        title: "Frost in Deutschland – Live-Rangliste",
        label: "Deutschland",
        metaTitle: "Frost in Deutschland – die kältesten Nächte live",
        metaDesc: "Live-Frost-Ranking für Deutschland: wo das nächtliche Minimum gerade am tiefsten sinkt, vom Alpenvorland bis ins ostdeutsche Tiefland, stündlich aktualisiert.",
        lead: (d) => d.city
          ? `Am stärksten friert es in Deutschland heute Nacht in ${d.city}, wo das Tief auf ${round(d.value!)} °C sinkt. Vom Alpenvorland bis in die Frostmulden der Mittelgebirge führt dieses Live-Ranking die ${d.count} kältesten Orte der Nacht, stündlich aktualisiert.`
          : "Wo friert es in Deutschland heute Nacht am stärksten – im Alpenvorland oder im Osten? Dieses Live-Ranking sortiert München, Oberstdorf, Dresden, Cottbus & Co. nach dem nächtlichen Tief, sobald Messwerte vorliegen.",
      },
    },
  },
  // ══ Ireland — whole-country FROST ranking (country "IE", kind frost, en) ═════════
  {
    slug: "frost-ireland", kind: "frost", country: "IE", wholeCountry: true, regionSlug: "ireland", regionEn: "Ireland", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Ireland — Live Ranking",
        label: "Ireland",
        metaTitle: "Frost in Ireland — the coldest nights live",
        metaDesc: "Live frost ranking for Ireland: where the overnight low is coldest right now, from the midlands to the sheltered valleys, updated hourly.",
        lead: (d) => d.city
          ? `The hardest frost in Ireland tonight is at ${d.city}, where the low reaches ${round(d.value!)} °C. From the frost-prone midlands to sheltered inland hollows, this live ranking lists the ${d.count} coldest overnight spots, updated hourly.`
          : "Where is Ireland's frost hardest tonight — the midlands or the west? Once readings arrive, this live ranking sorts Athlone, Mullingar, Birr, Kilkenny and more by overnight low.",
      },
    },
  },
  // ══ United Kingdom — whole-country FOG ranking (country "GB", kind fog, en) ══════
  {
    slug: "fog-uk", kind: "fog", country: "GB", wholeCountry: true, regionSlug: "united-kingdom", regionEn: "United Kingdom", inSitemap: true,
    copy: {
      en: {
        title: "Fog in the UK — Live Visibility Ranking",
        label: "United Kingdom",
        metaTitle: "Fog in the UK — where visibility is lowest now",
        metaDesc: "Live visibility ranking for the United Kingdom: which towns are fogged in right now, from valley radiation fog to the North Sea haar, re-sorted every hour.",
        lead: (d) => d.city
          ? `Visibility has dropped to ${Math.round(d.value! / 100) / 10} km at ${d.city}, the lowest anywhere in the UK right now. Still nights fill the Thames, Severn and Trent valleys first, while the haar rolls in off the North Sea onto the east coast whatever the season; the ${d.count} murkiest places are listed below, refreshed each hour.`
          : "Is the fog thickest in the river valleys today, or is the haar sitting on the east coast? As soon as visibility readings come in, this ranking orders London, Manchester, Bristol, York and Aberdeen from murkiest up.",
      },
    },
  },
  // ══ Germany — whole-country FOG ranking (country "DE", kind fog, en+de) ══════════
  {
    slug: "fog-germany", kind: "fog", country: "DE", wholeCountry: true, regionSlug: "germany", regionEn: "Germany", inSitemap: true,
    copy: {
      en: {
        title: "Fog in Germany — Live Visibility Ranking",
        label: "Germany",
        metaTitle: "Fog in Germany — the lowest visibility right now",
        metaDesc: "Where Germany is fogged in right now: a live visibility ranking from the Upper Rhine plain to the Danube basin, with the murkiest town held at the top.",
        lead: (d) => d.city
          ? `${d.city} has the poorest visibility in Germany this hour, down to ${Math.round(d.value! / 100) / 10} km. Cold air settles into the Upper Rhine plain and the Danube basin around Ulm and Regensburg, and once the November Hochnebel closes over the Alpine foreland it can hold all day; ${d.count} places are ranked here and rebuilt hourly.`
          : "Where does Germany lose its view first — the Rhine plain or the Danube basin below Ulm? Once visibility readings arrive, this ranking sorts Munich, Cologne, Freiburg, Regensburg and Bremen from murkiest up.",
      },
    },
  },
  // ══ Italy — whole-country FOG ranking (country "IT", kind fog, en+it) ═══════════
  {
    slug: "fog-italy", kind: "fog", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Fog in Italy — Live Visibility Ranking",
        label: "Italy",
        metaTitle: "Fog in Italy — where the Po valley is thickest",
        metaDesc: "A live visibility ranking for Italy, where the Po valley's winter fog is dense enough to close motorways: cities ordered murkiest first, refreshed each hour.",
        lead: (d) => d.city
          ? `Nowhere in Italy can see less than ${d.city} at the moment, with visibility down to ${Math.round(d.value! / 100) / 10} km. The Po valley traps damp air between the Alps and the Apennines for days at a time, from Turin through Milan and Bologna to the Veneto lagoons, and ${d.count} cities are ranked below, re-sorted every hour.`
          : "How far into the Po valley does the fog reach today — as far as Turin, or only the Veneto? When visibility readings land, this ranking places Milan, Bologna, Turin, Venice and Parma in order, murkiest first.",
      },
    },
  },
  // ══ Peru — whole-country FOG ranking (country "PE", kind fog, en+es) ════════════
  {
    slug: "fog-peru", kind: "fog", country: "PE", wholeCountry: true, regionSlug: "peru", regionEn: "Peru", inSitemap: true,
    copy: {
      en: {
        title: "Fog in Peru — Live Visibility Ranking",
        label: "Peru",
        metaTitle: "Fog in Peru — where visibility is lowest now",
        metaDesc: "Live visibility ranking for Peru: where the coastal garúa is thickest right now, from Lima to the northern desert, re-sorted every hour.",
        lead: (d) => d.city
          ? `Visibility has fallen to ${Math.round(d.value! / 100) / 10} km at ${d.city}, the lowest anywhere in Peru right now. From May to November the cold Humboldt current holds a lid of stratus over the coast — the garúa that greys Lima for months and waters the lomas hills without ever really raining — and the ${d.count} murkiest places are listed below, refreshed each hour.`
          : "Is the garúa sitting over Lima today, or has it drifted north towards Trujillo and Chiclayo? As soon as visibility readings come in, this ranking orders Lima, Callao, Trujillo, Chimbote and Ica from murkiest up.",
      },
      es: {
        title: "Niebla en Perú — Ranking de visibilidad en directo",
        label: "Perú",
        metaTitle: "Niebla en Perú — la visibilidad más baja ahora",
        metaDesc: "Dónde está Perú tomado por la niebla ahora mismo: ranking de visibilidad en directo de Lima al desierto del norte, actualizado cada hora.",
        lead: (d) => d.city
          ? `La visibilidad ha caído a ${Math.round(d.value! / 100) / 10} km en ${d.city}, la más baja de todo el Perú en este momento. De mayo a noviembre la fría corriente de Humboldt mantiene una capa de estratos sobre la costa: es la garúa que vuelve gris a Lima durante meses y riega las lomas sin llegar a llover. Aquí se clasifican los ${d.count} lugares con menos visibilidad, con actualización cada hora.`
          : "¿La garúa está hoy sobre Lima o ha subido hacia Trujillo y Chiclayo? En cuanto se reciban las medidas de visibilidad, esta clasificación ordenará Lima, Callao, Trujillo, Chimbote e Ica empezando por la de menor visibilidad.",
      },
    },
  },
  // ══ Namibia — whole-country FOG ranking (country "NA", kind fog, en) ════════════
  {
    slug: "fog-namibia", kind: "fog", country: "NA", wholeCountry: true, regionSlug: "namibia", regionEn: "Namibia", inSitemap: true,
    copy: {
      en: {
        title: "Fog in Namibia — Live Visibility Ranking",
        label: "Namibia",
        metaTitle: "Fog in Namibia — where visibility is lowest now",
        metaDesc: "Live visibility ranking for Namibia: where the Benguela fog is thickest right now, from Walvis Bay up the Skeleton Coast, re-sorted every hour.",
        lead: (d) => d.city
          ? `Visibility has fallen to ${Math.round(d.value! / 100) / 10} km at ${d.city}, the lowest anywhere in Namibia right now. The cold Benguela current chills the air over the Namib until it condenses, and the bank that forms drifts tens of kilometres inland overnight — the only water the dunes can count on, and the reason beetles here drink from their own backs — before the sun clears it; the ${d.count} murkiest places are listed below, refreshed each hour.`
          : "Is the fog holding on the coast at Walvis Bay and Swakopmund today, or has it pushed inland over the dunes? Once visibility readings arrive, this ranking orders Walvis Bay, Swakopmund, Lüderitz, Henties Bay and Windhoek from murkiest up.",
      },
    },
  },
  // ══ India — whole-country FOG ranking (country "IN", kind fog, en) ══════════════
  {
    slug: "fog-india", kind: "fog", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Fog in India — Live Visibility Ranking",
        label: "India",
        metaTitle: "Fog in India — where visibility is lowest now",
        metaDesc: "Live visibility ranking for India: which cities are fogged in right now, from the Indo-Gangetic plain to the Brahmaputra valley, re-sorted every hour.",
        lead: (d) => d.city
          ? `Visibility has fallen to ${Math.round(d.value! / 100) / 10} km at ${d.city}, the lowest anywhere in India right now. Between December and February an inversion caps the Indo-Gangetic plain and holds cold, damp air that smoke and dust turn opaque — Delhi's runways and the Northern Railway timetable go first — and the ${d.count} murkiest places are listed below, refreshed each hour.`
          : "Is the fog thickest over the Punjab plain today, or has it reached Bihar and Assam? As soon as visibility readings come in, this ranking orders Delhi, Lucknow, Kanpur, Patna and Amritsar from murkiest up.",
      },
    },
  },
  // ══ United Arab Emirates — whole-country FOG ranking (country "AE", fog, en+ar) ══
  {
    slug: "fog-uae", kind: "fog", country: "AE", wholeCountry: true, regionSlug: "united-arab-emirates", regionEn: "United Arab Emirates", inSitemap: true,
    copy: {
      en: {
        title: "Fog in the UAE — Live Visibility Ranking",
        label: "United Arab Emirates",
        metaTitle: "Fog in the UAE — where visibility is lowest now",
        metaDesc: "Live visibility ranking for the United Arab Emirates: where the dawn fog is thickest right now, from the Gulf coast to Al Ain and the interior, updated hourly.",
        lead: (d) => d.city
          ? `Visibility has dropped to ${Math.round(d.value! / 100) / 10} km at ${d.city}, the lowest anywhere in the UAE right now. Air that spends the day taking up moisture from the Gulf cools fast over the desert after midnight, and from October to March the fog it forms can close Sheikh Zayed Road and hold the Abu Dhabi and Dubai runways until the sun burns it off; the ${d.count} murkiest places are listed below, refreshed each hour.`
          : "Will the fog reach the coastal cities this morning, or hold over the interior around Al Ain? Once visibility readings arrive, this ranking orders Abu Dhabi, Dubai, Sharjah, Al Ain and Ras Al Khaimah from murkiest up.",
      },
      ar: {
        title: "الضباب في الإمارات — تصنيف مباشر لمدى الرؤية",
        label: "الإمارات",
        metaTitle: "الضباب في الإمارات — أدنى مدى رؤية في هذه اللحظة",
        metaDesc: "أين يغمر الضباب الإمارات الآن: تصنيف مباشر لمدى الرؤية من ساحل الخليج إلى العين والمناطق الداخلية، ويُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `هبط مدى الرؤية إلى ${Math.round(d.value! / 100) / 10} km عند ${d.city}، وهو الأدنى في الإمارات كلها هذه الساعة. فالهواء الذي يتشبّع نهاراً برطوبة الخليج يبرد سريعاً فوق الصحراء بعد منتصف الليل، ومن أكتوبر إلى مارس قد يغلق الضباب الناشئ عن ذلك شارع الشيخ زايد ويوقف مدارج أبوظبي ودبي حتى تبدّده الشمس؛ وفي الأسفل أشد ${d.count} موقعًا ضبابًا، وتُحدَّث القائمة كل ساعة.`
          : "هل يبلغ الضباب مدن الساحل هذا الصباح أم يبقى فوق الداخل حول العين؟ حالما تصل قراءات مدى الرؤية، يرتّب هذا التصنيف أبوظبي ودبي والشارقة والعين ورأس الخيمة من الأشد ضبابًا صعودًا.",
      },
    },
  },
  // ══ Spain — whole-country FEELS-LIKE ranking (country "ES", kind feels, en+es) ═══
  {
    slug: "feels-like-spain", kind: "feels", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Feels-like heat in Spain — where it feels hottest live",
        metaDesc: "Live feels-like ranking for Spain: where the apparent temperature is highest right now, from Andalusia to the Levante, updated hourly.",
        lead: (d) => d.city
          ? `Spain feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. Where heat and humidity combine — from Andalusia to the Levante coast — this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does Spain feel hottest right now — Andalusia or the Levante? Once readings arrive, this live ranking sorts Seville, Córdoba, Murcia, Valencia and more by apparent temperature.",
      },
      es: {
        title: "Sensación térmica en España — clasificación en directo",
        label: "España",
        metaTitle: "Sensación térmica en España — dónde se siente más calor ahora",
        metaDesc: "Clasificación de la sensación térmica en directo para España: dónde la temperatura aparente es más alta ahora, de Andalucía al Levante, actualizada cada hora.",
        lead: (d) => d.city
          ? `En España se siente más calor ahora mismo en ${d.city}, con una sensación de ${round(d.value!)} °C. Donde el calor y la humedad se combinan —de Andalucía a la costa de Levante—, esta clasificación en directo muestra los ${d.count} lugares donde más calor se siente, actualizada cada hora.`
          : "¿Dónde se siente más calor en España ahora mismo, en Andalucía o en el Levante? En cuanto llegan los datos, esta clasificación en directo ordena Sevilla, Córdoba, Murcia, Valencia y más por sensación térmica.",
      },
    },
  },
  // ══ Italy — whole-country FEELS-LIKE ranking (country "IT", kind feels, en+it) ═══
  {
    slug: "feels-like-italy", kind: "feels", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Italy — Live Ranking",
        label: "Italy",
        metaTitle: "Feels-like heat in Italy — where it feels hottest live",
        metaDesc: "Live feels-like ranking for Italy: where the apparent temperature is highest right now, from the Po valley to the south, updated hourly.",
        lead: (d) => d.city
          ? `Italy feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. Where heat and humidity stack up — from the Po valley to the south — this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does Italy feel hottest right now — the Po valley or the south? Once readings arrive, this live ranking sorts Rome, Naples, Bologna, Palermo and more by apparent temperature.",
      },
      it: {
        title: "Temperatura percepita in Italia — classifica in diretta",
        label: "Italia",
        metaTitle: "Temperatura percepita in Italia — dove si sente più caldo in diretta",
        metaDesc: "Classifica della temperatura percepita in diretta per l'Italia: dove il caldo percepito è più alto adesso, dalla Pianura Padana al Sud, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Italia si sente più caldo in questo momento a ${d.city}, con una percepita di ${round(d.value!)} °C. Dove caldo e umidità si sommano — dalla Pianura Padana al Sud — questa classifica in diretta elenca i ${d.count} luoghi dove si sente più caldo, aggiornata ogni ora.`
          : "Dove si sente più caldo in Italia adesso — nella Pianura Padana o al Sud? Appena arrivano i dati, questa classifica in diretta ordina Roma, Napoli, Bologna, Palermo e altri per temperatura percepita.",
      },
    },
  },
  // ══ Greece — whole-country FEELS-LIKE ranking (country "GR", kind feels, en+el) ══
  {
    slug: "feels-like-greece", kind: "feels", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Greece — Live Ranking",
        label: "Greece",
        metaTitle: "Feels-like heat in Greece — where it feels hottest live",
        metaDesc: "Live feels-like ranking for Greece: where the apparent temperature is highest right now, from the inland plains to the islands, updated hourly.",
        lead: (d) => d.city
          ? `Greece feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. Where heat and humidity combine, this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does Greece feel hottest right now — the inland plains or the islands? Once readings arrive, this live ranking sorts Athens, Thessaloniki, Larissa, Heraklion and more by apparent temperature.",
      },
      el: {
        title: "Αίσθηση θερμοκρασίας στην Ελλάδα — ζωντανή κατάταξη",
        label: "Ελλάδα",
        metaTitle: "Αίσθηση θερμοκρασίας στην Ελλάδα — πού «καίει» πιο πολύ τώρα",
        metaDesc: "Ζωντανή κατάταξη αίσθησης θερμοκρασίας για την Ελλάδα: πού η αισθητή θερμοκρασία είναι υψηλότερη τώρα, από την ενδοχώρα ως τα νησιά, με ωριαία ενημέρωση.",
        lead: (d) => d.city
          ? `Στην Ελλάδα «καίει» πιο πολύ αυτή τη στιγμή στην περιοχή ${d.city}, με αισθητή θερμοκρασία ${round(d.value!)} °C. Εκεί που ζέστη και υγρασία συνδυάζονται, αυτή η ζωντανή κατάταξη παρουσιάζει τα ${d.count} σημεία όπου η ζέστη είναι πιο έντονη, με ωριαία ενημέρωση.`
          : "Πού «καίει» πιο πολύ στην Ελλάδα τώρα — στην ενδοχώρα ή στα νησιά; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Θεσσαλονίκη, Λάρισα, Ηράκλειο και άλλα κατά την αισθητή θερμοκρασία.",
      },
    },
  },
  // ══ Türkiye — whole-country FEELS-LIKE ranking (country "TR", kind feels, en+tr) ═
  {
    slug: "feels-like-turkey", kind: "feels", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Türkiye — Live Ranking",
        label: "Türkiye",
        metaTitle: "Feels-like heat in Türkiye — where it feels hottest live",
        metaDesc: "Live feels-like ranking for Türkiye: where the apparent temperature is highest right now, from the south-east to the Aegean and Mediterranean coasts, updated hourly.",
        lead: (d) => d.city
          ? `Türkiye feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. Where heat and coastal humidity combine, this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does Türkiye feel hottest right now — the south-east or the Aegean? Once readings arrive, this live ranking sorts Istanbul, Adana, Izmir, Şanlıurfa and more by apparent temperature.",
      },
      tr: {
        title: "Türkiye'de Hissedilen Sıcaklık – Canlı Sıralama",
        label: "Türkiye",
        metaTitle: "Türkiye'de hissedilen sıcaklık – en bunaltıcı yerler canlı",
        metaDesc: "Türkiye için canlı hissedilen sıcaklık sıralaması: nem ve sıcağın birleştiği yerde hissedilen sıcaklığın en yüksek olduğu şehirler, saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda en sıcak hissedilen yer ${d.city}, hissedilen sıcaklık ${round(d.value!)} °C. Bu canlı sıralama, sıcak ile nemin birleştiği ve havanın en bunaltıcı olduğu ${d.count} yeri saatlik güncellemeyle listeler.`
          : "Türkiye'de şu an en bunaltıcı neresi – Güneydoğu mu, Ege mi? Ölçümler geldikçe bu canlı sıralama İstanbul, Adana, İzmir, Şanlıurfa ve daha fazlasını hissedilen sıcaklığa göre sıralar.",
      },
    },
  },
  // ══ Egypt — whole-country FEELS-LIKE ranking (country "EG", kind feels, en+ar) ═══
  {
    slug: "feels-like-egypt", kind: "feels", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Egypt — Live Ranking",
        label: "Egypt",
        metaTitle: "Feels-like heat in Egypt — where it feels hottest live",
        metaDesc: "Live feels-like ranking for Egypt: where the apparent temperature is highest right now, along the humid coast and the Nile cities, updated hourly.",
        lead: (d) => d.city
          ? `Egypt feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. Where heat and humidity combine along the coast and the Nile, this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does Egypt feel hottest right now — the humid coast or the inland cities? Once readings arrive, this live ranking sorts Cairo, Alexandria, Luxor, Aswan and more by apparent temperature.",
      },
      ar: {
        title: "الحرارة المحسوسة في مصر — تصنيف مباشر",
        label: "مصر",
        metaTitle: "الحرارة المحسوسة في مصر — أين تشتدّ وطأة الحر مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة المحسوسة في مصر: أين تبلغ الحرارة المحسوسة ذروتها الآن، على ضفاف النيل وفي المدن الرطبة، ويُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشدّ وطأة للحر في مصر الآن في ${d.city}، بحرارة محسوسة ${round(d.value!)} °C. حيث تجتمع الحرارة والرطوبة، يعرض هذا التصنيف المباشر أكثر ${d.count} مكان تشتدّ فيه وطأة الحر، ويُحدَّث كل ساعة.`
          : "أين تشتدّ وطأة الحر في مصر الآن — على الساحل الرطب أم في المدن الداخلية؟ فور توفّر القياسات، يرتّب هذا التصنيف المباشر القاهرة والإسكندرية والأقصر وأسوان وغيرها حسب الحرارة المحسوسة.",
      },
    },
  },
  // ══ United Arab Emirates — whole-country FEELS-LIKE ranking (country "AE", kind feels, en+ar) ═
  {
    slug: "feels-like-uae", kind: "feels", country: "AE", wholeCountry: true, regionSlug: "united-arab-emirates", regionEn: "United Arab Emirates", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in the UAE — Live Ranking",
        label: "United Arab Emirates",
        metaTitle: "Feels-like heat in the UAE — where it feels hottest live",
        metaDesc: "Live feels-like ranking for the United Arab Emirates: where the apparent temperature is highest right now, as Gulf humidity compounds the heat, updated hourly.",
        lead: (d) => d.city
          ? `The UAE feels hottest right now in ${d.city}, at an apparent ${round(d.value!)} °C. As the humid Gulf air compounds the desert heat, this live ranking lists the ${d.count} places that feel hottest, updated hourly.`
          : "Where does the UAE feel hottest right now — the coast or the interior? Once readings arrive, this live ranking sorts Dubai, Abu Dhabi, Sharjah, Al Ain and more by apparent temperature.",
      },
      ar: {
        title: "الحرارة المحسوسة في الإمارات — تصنيف مباشر",
        label: "الإمارات",
        metaTitle: "الحرارة المحسوسة في الإمارات — أين تشتدّ وطأة الحر مباشرةً",
        metaDesc: "تصنيف مباشر للحرارة المحسوسة في الإمارات: أين تبلغ الحرارة المحسوسة ذروتها الآن، مع رطوبة الخليج التي تضاعف وطأة الحر، ويُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشدّ وطأة للحر في الإمارات الآن في ${d.city}، بحرارة محسوسة ${round(d.value!)} °C. مع رطوبة الخليج التي تضاعف حرّ الصحراء، يعرض هذا التصنيف المباشر أكثر ${d.count} مكان تشتدّ فيه وطأة الحر، ويُحدَّث كل ساعة.`
          : "أين تشتدّ وطأة الحر في الإمارات الآن — على الساحل أم في الداخل؟ فور توفّر القياسات، يرتّب هذا التصنيف المباشر دبي وأبوظبي والشارقة والعين وغيرها حسب الحرارة المحسوسة.",
      },
    },
  },
  // ══ United States — whole-country FIRE-WEATHER ranking (country "US", kind fire, en) ═
  {
    slug: "fire-weather-usa", kind: "fire", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in the USA — Live Ranking",
        label: "United States",
        metaTitle: "Fire weather in the USA — highest wildfire danger live",
        metaDesc: "Live fire-danger ranking for the United States: where wildfire weather is most dangerous right now, from California to the interior West, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in the USA right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. As heat, wind and dryness combine across California and the interior West, this live ranking lists the ${d.count} most dangerous places, updated hourly.`
          : "Where is US fire danger highest right now — California or the interior West? Once readings arrive, this live ranking sorts Los Angeles, Sacramento, Phoenix, Denver and more by fire-weather score.",
      },
    },
  },
  // ══ Spain — whole-country FIRE-WEATHER ranking (country "ES", kind fire, en+es) ══
  {
    slug: "fire-weather-spain", kind: "fire", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Fire weather in Spain — highest wildfire danger live",
        metaDesc: "Live fire-danger ranking for Spain: where wildfire weather is most dangerous right now, across the interior and the north-west, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Spain right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. As heat, wind and dryness combine across the interior and the north-west, this live ranking lists the ${d.count} most dangerous places, updated hourly.`
          : "Where is Spain's fire danger highest right now — the interior or the north-west? Once readings arrive, this live ranking sorts Ourense, Cáceres, Córdoba, Zamora and more by fire-weather score.",
      },
      es: {
        title: "Riesgo de incendio en España — clasificación en directo",
        label: "España",
        metaTitle: "Riesgo de incendio en España — dónde el peligro es mayor ahora",
        metaDesc: "Clasificación del riesgo de incendio en directo para España: dónde el tiempo favorece los incendios ahora, del interior al noroeste, actualizada cada hora.",
        lead: (d) => d.city
          ? `El mayor riesgo de incendio en España está ahora mismo en ${d.city}, con un índice de ${round(d.value!)}. Cuando el calor, el viento y la sequedad se juntan en el interior y el noroeste, esta clasificación en directo muestra los ${d.count} lugares más peligrosos, actualizada cada hora.`
          : "¿Dónde es mayor el riesgo de incendio en España ahora — en el interior o en el noroeste? En cuanto llegan los datos, esta clasificación en directo ordena Ourense, Cáceres, Córdoba, Zamora y más por índice de riesgo de incendio.",
      },
    },
  },
  // ══ Chile — whole-country FIRE-WEATHER ranking (country "CL", kind fire, en+es) ══
  {
    slug: "fire-weather-chile", kind: "fire", country: "CL", wholeCountry: true, regionSlug: "chile", regionEn: "Chile", inSitemap: true,
    copy: {
      en: {
        title: "Fire Weather in Chile — Live Ranking",
        label: "Chile",
        metaTitle: "Fire weather in Chile — highest wildfire danger live",
        metaDesc: "Live fire-danger ranking for Chile: where wildfire weather is most dangerous right now, from the central valley to the plantation south, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Chile right now is at ${d.city}, with a fire-weather score of ${round(d.value!)}. When the dry puelche pours down off the Andes into the central valley and the pine and eucalyptus plantations of Biobío and La Araucanía, this live ranking lists the ${d.count} places with the most dangerous fire weather, updated hourly.`
          : "Where is Chile's fire danger highest right now — the central valley or the plantation belt of the south? Once readings arrive, this live ranking sorts Santiago, Valparaíso, Concepción, Temuco and more by fire-weather score.",
      },
      es: {
        title: "Riesgo de incendio en Chile — clasificación en directo",
        label: "Chile",
        metaTitle: "Riesgo de incendio en Chile — dónde el peligro es mayor ahora",
        metaDesc: "Clasificación del riesgo de incendio en directo para Chile: dónde el tiempo favorece los incendios ahora, del valle central al sur forestal, actualizada cada hora.",
        lead: (d) => d.city
          ? `El mayor riesgo de incendio de Chile está ahora mismo en ${d.city}, con un índice de ${round(d.value!)}. Cuando el puelche baja seco desde la cordillera al valle central y a las plantaciones de pino y eucalipto del Biobío y La Araucanía, esta clasificación en directo muestra los ${d.count} lugares más peligrosos, actualizada cada hora.`
          : "¿Dónde es mayor el riesgo de incendio en Chile ahora — en el valle central o en el sur forestal? En cuanto llegan los datos, esta clasificación en directo ordena Santiago, Valparaíso, Concepción, Temuco y más por índice de riesgo de incendio.",
      },
    },
  },
  // ══ Chile — whole-country DROUGHT ranking (country "CL") ═════════════════════════════════════════════════════════════
  {
    slug: "dry-spell-chile", kind: "drought", country: "CL", wholeCountry: true, regionSlug: "chile", regionEn: "Chile", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Chile — Live Ranking",
        label: "Chile",
        metaTitle: "Dry spell in Chile — the longest run without rain",
        metaDesc: "Live dry-spell ranking for Chile: where it has gone longest without rain, from the Atacama down the central valley to the rainy south, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Chile is running at ${d.city}, ${round(d.value!)} days since the last real rain. No country lays out a rain gradient like this one: the Atacama in the north can pass years between showers, Santiago waits on a handful of winter fronts, and Valdivia takes more than two metres a year, so a dry fortnight is unremarkable at one end of the map and alarming at the other. ${d.count} cities ranked by days since rain.`
          : "Central Chile has been running a rain deficit since 2010, the longest drought in its instrumental record, and the reservoirs above Santiago have not refilled since. This ranking follows the current run city by city, counting days since the last millimetre, as soon as readings land.",
      },
    },
  },
  // ══ Chile — whole-country UV ranking (country "CL", kind uv, en+es) ══════════════
  {
    slug: "uv-index-chile", kind: "uv", country: "CL", wholeCountry: true, regionSlug: "chile", regionEn: "Chile", inSitemap: true,
    copy: {
      en: {
        title: "UV Index in Chile — Atacama to Magallanes",
        label: "Chile",
        metaTitle: "UV index in Chile — the strongest sun from the Atacama south",
        metaDesc: "Live UV ranking for Chile: the highest surface ultraviolet ever measured lies in the north, the ozone hole reaches the far south — re-checked hourly.",
        lead: (d) => d.city
          ? `Chile runs through more than 4'000 km of latitude, and right now ${d.city} stands under the strongest sun of any of it, at UV ${round(d.value!)}. The Atacama holds the highest surface ultraviolet ever measured anywhere: altitude, an all-but-cloudless sky and air so dry that little is left to absorb the beam. Far to the south the opposite mechanism applies — in spring the Antarctic ozone hole can drift over Magallanes and lift readings where nobody expects them. The ${d.count} strongest are re-ordered hourly.`
          : "From the altiplano down to the Strait of Magellan, Chile spans almost every ultraviolet regime there is. The moment readings begin, Arica, Iquique, Antofagasta, La Serena, Santiago and Punta Arenas are ranked here by UV index, harshest first.",
      },
    },
  },
  // ══ South Africa — whole-country UV ranking (country "ZA", kind uv, en) ══════════
  {
    slug: "uv-index-south-africa", kind: "uv", country: "ZA", wholeCountry: true, regionSlug: "south-africa", regionEn: "South Africa", inSitemap: true,
    copy: {
      en: {
        title: "UV Index in South Africa — Live Ranking",
        label: "South Africa",
        metaTitle: "UV index in South Africa — where the sun is strongest live",
        metaDesc: "Live UV ranking for South Africa: where the sun is strongest right now, from the Highveld to the Northern Cape, updated hourly.",
        lead: (d) => d.city
          ? `The strongest UV in South Africa right now is in ${d.city}, at UV ${round(d.value!)}. Under the high-altitude Highveld and Northern Cape sun, this live ranking lists the ${d.count} places with the highest UV, updated hourly.`
          : "Where is South Africa's UV strongest right now — the Highveld or the Northern Cape? Once readings arrive, this live ranking sorts Johannesburg, Pretoria, Bloemfontein, Upington and more by UV index.",
      },
    },
  },
  // ══ Croatia — whole-country SEA-TEMPERATURE ranking (country "HR", kind sea, en+hr) ═
  {
    slug: "sea-temperature-croatia", kind: "sea", country: "HR", wholeCountry: true, regionSlug: "croatia", regionEn: "Croatia", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Croatia — Live Ranking",
        label: "Croatia",
        metaTitle: "Sea temperature in Croatia — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Croatia: where the Adriatic bathing water is warmest right now, from Istria to Dalmatia, updated hourly.",
        lead: (d) => d.city
          ? `The warmest bathing water in Croatia right now is at ${d.city}, at ${round(d.value!)} °C. Along the Adriatic from Istria to Dalmatia, this live ranking lists the ${d.count} coastal spots with the warmest sea, updated hourly.`
          : "Where is Croatia's sea warmest right now — Istria or Dalmatia? Once readings arrive, this live ranking sorts Split, Dubrovnik, Zadar, Rijeka and more by sea temperature.",
      },
      hr: {
        title: "Temperatura mora u Hrvatskoj – poredak uživo",
        label: "Hrvatska",
        metaTitle: "Temperatura mora u Hrvatskoj – najtoplije more za kupanje uživo",
        metaDesc: "Poredak temperature mora uživo za Hrvatsku: gdje je more za kupanje najtoplije sada, od Istre do Dalmacije, osvježava se svaki sat.",
        lead: (d) => d.city
          ? `Najtoplije more za kupanje u Hrvatskoj trenutačno je u mjestu ${d.city} – ${round(d.value!)} °C. Uz Jadran od Istre do Dalmacije, ovaj poredak uživo prikazuje ${d.count} obalnih mjesta s najtoplijim morem, osvježava se svaki sat.`
          : "Gdje je more u Hrvatskoj sada najtoplije – u Istri ili Dalmaciji? Čim stignu podaci, ovaj poredak uživo slaže Split, Dubrovnik, Zadar, Rijeku i druge po temperaturi mora.",
      },
    },
  },
  // ══ Türkiye — whole-country SEA-TEMPERATURE ranking (country "TR", kind sea, en+tr) ═
  {
    slug: "sea-temperature-turkey", kind: "sea", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Türkiye — Live Ranking",
        label: "Türkiye",
        metaTitle: "Sea temperature in Türkiye — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Türkiye: where the bathing water is warmest right now, from the Aegean to the Mediterranean coast, updated hourly.",
        lead: (d) => d.city
          ? `The warmest bathing water in Türkiye right now is at ${d.city}, at ${round(d.value!)} °C. Along the Aegean and the Turquoise Mediterranean coast, this live ranking lists the ${d.count} coastal spots with the warmest sea, updated hourly.`
          : "Where is Türkiye's sea warmest right now — the Aegean or the Mediterranean coast? Once readings arrive, this live ranking sorts Antalya, Izmir, Bodrum, Mersin and more by sea temperature.",
      },
      tr: {
        title: "Deniz suyu sıcaklığı – Türkiye canlı sıralaması",
        label: "Türkiye",
        metaTitle: "Türkiye'de deniz suyu sıcaklığı – en sıcak deniz suyu canlı",
        metaDesc: "Türkiye için canlı deniz suyu sıcaklığı sıralaması: yüzmek için en sıcak deniz suyunun nerede olduğu, Ege'den Akdeniz'e, saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda yüzmek için en sıcak deniz suyu ${d.city} açıklarında, ${round(d.value!)} °C. Ege ve Turkuaz Akdeniz kıyısı boyunca bu canlı sıralama, en sıcak denize sahip ${d.count} kıyı noktasını saatlik güncellemeyle listeler.`
          : "Türkiye'de deniz suyu şu an nerede en sıcak – Ege'de mi, Akdeniz'de mi? Ölçümler geldikçe bu canlı sıralama Antalya, İzmir, Bodrum, Mersin ve daha fazlasını deniz suyu sıcaklığına göre sıralar.",
      },
    },
  },
  // ══ United States — whole-country POLLEN ranking (country "US", kind pollen, en) ══
  {
    slug: "pollen-usa", kind: "pollen", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in the USA — Live Allergy Ranking",
        label: "United States",
        metaTitle: "Pollen in the USA — where the count is highest live",
        metaDesc: "Live pollen ranking for the United States: where the allergy load is highest right now, from the South to the Midwest, updated hourly.",
        lead: (d) => d.city
          ? `The highest pollen load in the USA right now is in ${d.city}, at ${round(d.value!)} grains/m³. As tree, grass and ragweed pollen peak from the South to the Midwest, this live ranking lists the ${d.count} cities with the worst pollen, updated hourly.`
          : "Where is US pollen worst right now — the South or the Midwest? Once readings arrive, this live ranking sorts Atlanta, Dallas, Houston, Kansas City and more by pollen count.",
      },
    },
  },
  // ══ Japan — whole-country POLLEN ranking (country "JP", kind pollen, en+ja) ══════
  {
    slug: "pollen-japan", kind: "pollen", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Japan — Live Allergy Ranking",
        label: "Japan",
        metaTitle: "Pollen in Japan — where the count is highest live",
        metaDesc: "Live pollen ranking for Japan: where the hay-fever load is highest right now, as cedar and cypress pollen peak, updated hourly.",
        lead: (d) => d.city
          ? `The highest pollen load in Japan right now is in ${d.city}, at ${round(d.value!)} grains/m³. As sugi (cedar) and hinoki (cypress) pollen sweep the country, this live ranking lists the ${d.count} cities with the worst pollen, updated hourly.`
          : "Where is Japan's pollen worst right now — Kanto or the west? Once readings arrive, this live ranking sorts Tokyo, Osaka, Nagoya, Fukuoka and more by pollen count.",
      },
      ja: {
        title: "日本の花粉——リアルタイム・アレルギーランキング",
        label: "日本",
        metaTitle: "日本の花粉：飛散が最も多い都市をライブで",
        metaDesc: "日本のリアルタイム花粉ランキング。スギ・ヒノキ花粉が飛ぶなか、今どこで飛散が最も多いか、毎時更新。",
        lead: (d) => d.city
          ? `現在日本で花粉の飛散が最も多いのは${d.city}で、${round(d.value!)} 個/m³ です。スギやヒノキの花粉が全国に広がるなか、この実時間ランキングは花粉が最もひどい${d.count}都市を毎時更新でお届けします。`
          : "いま日本で花粉が最もひどいのは関東か、それとも西日本か——データが届き次第、東京・大阪・名古屋・福岡などを花粉飛散量順に並べます。",
      },
    },
  },
  // ══ India — whole-country DROUGHT ranking (country "IN") ═════════════════════════════════════════════════════════════
  {
    slug: "dry-spell-india", kind: "drought", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in India — Live Ranking",
        label: "India",
        metaTitle: "Dry spell in India — the longest run without rain",
        metaDesc: "Live dry-spell ranking for India: where it has gone longest without rain, from the Thar and the Deccan rain shadow to the Gangetic plain, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in India is running at ${d.city}, ${round(d.value!)} days since the last real rain. In the monsoon months this metric is really tracking the break: the monsoon trough drifts north towards the Himalayan foothills, the plains go quiet for a week or more, and a break at the wrong point in the sowing calendar is what turns a normal season into a failed one. ${d.count} cities ranked by days since rain.`
          : "In the summer of 2016 the town of Latur in Marathwada had its drinking water delivered by rail, after two weak monsoons in a row emptied the reservoirs of the Deccan. This ranking follows the current run city by city, counting days since the last millimetre, as soon as readings land.",
      },
    },
  },
  // ══ India — whole-country MUGGINESS ranking (country "IN", kind mugginess, en) ═══
  {
    slug: "mugginess-india", kind: "mugginess", country: "IN", wholeCountry: true, regionSlug: "india", regionEn: "India", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in India — Live Humidity Ranking",
        label: "India",
        metaTitle: "Mugginess in India — where the air is most oppressive live",
        metaDesc: "Live mugginess ranking for India: where the air feels most oppressive right now, by dew point, along the coasts and the Gangetic plain, updated hourly.",
        lead: (d) => d.city
          ? `The muggiest place in India right now is ${d.city}, with a dew point of ${round(d.value!)} °C. Through the monsoon humidity along the coasts and the Gangetic plain, this live ranking lists the ${d.count} cities where the air is most oppressive, updated hourly.`
          : "Where is India muggiest right now — the coasts or the Gangetic plain? Once readings arrive, this live ranking sorts Mumbai, Kolkata, Chennai, Kochi and more by dew point.",
      },
    },
  },
  // ══ Thailand — whole-country MUGGINESS ranking (country "TH", kind mugginess, en) ═
  {
    slug: "mugginess-thailand", kind: "mugginess", country: "TH", wholeCountry: true, regionSlug: "thailand", regionEn: "Thailand", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in Thailand — Live Dew Point Ranking",
        label: "Thailand",
        metaTitle: "Mugginess in Thailand — where the air feels heaviest",
        metaDesc: "Live dew point ranking for Thailand: where the air is most oppressive right now, from the peninsula that never dries out to the northern cool season, updated hourly.",
        lead: (d) => d.city
          ? `Nowhere in Thailand feels heavier than ${d.city} right now, with a dew point of ${round(d.value!)} °C. The country stacks two humidity climates on one map: from November the north-east monsoon draws dry continental air over the north, and Chiang Mai and Udon Thani cool off properly after dark, while the peninsula sits between two warm seas and never gets that break. ${d.count} cities, re-sorted every hour.`
          : "Bangkok's hardest hours are not its hottest ones. The heat peaks in the early afternoon, but the dew point holds through the evening, and the inner districts give back after dark what their concrete took in all day. Once readings come in, this live ranking places Bangkok, Nonthaburi, Hat Yai, Pattaya and more in order of how oppressive the air feels.",
      },
    },
  },
  // ══ Pakistan — whole-country heat ranking (country "PK", en) ═════════════════════
  {
    slug: "heatwave-pakistan", kind: "heat", country: "PK", wholeCountry: true, regionSlug: "pakistan", regionEn: "Pakistan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Pakistan — Live Temperatures",
        label: "Pakistan",
        metaTitle: "Heatwave in Pakistan — the hottest cities live",
        metaDesc: "Live heat ranking for Pakistan: the hottest cities from the Sindh plains to southern Punjab, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Pakistan right now is ${d.city} at ${round(d.value!)} °C. From the Sindh plains — home to some of Earth's highest readings — to southern Punjab, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Pakistan hottest right now — Sindh or southern Punjab? Once readings arrive, this live ranking sorts Jacobabad, Sibi, Multan, Karachi and more by temperature.",
      },
    },
  },
  // ══ Thailand — whole-country heat ranking (country "TH", en) ═════════════════════
  {
    slug: "heatwave-thailand", kind: "heat", country: "TH", wholeCountry: true, regionSlug: "thailand", regionEn: "Thailand", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Thailand — Live Temperatures",
        label: "Thailand",
        metaTitle: "Heatwave in Thailand — the hottest cities live",
        metaDesc: "Live heat ranking for Thailand: the hottest cities from the central plains to the north, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Thailand right now is ${d.city} at ${round(d.value!)} °C. From the central plains to the northern valleys, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Thailand hottest right now — the central plains or the north? Once readings arrive, this live ranking sorts Bangkok, Nakhon Ratchasima, Udon Thani, Lampang and more by temperature.",
      },
    },
  },
  // ══ Indonesia — whole-country heat ranking (country "ID", en) ════════════════════
  {
    slug: "heatwave-indonesia", kind: "heat", country: "ID", wholeCountry: true, regionSlug: "indonesia", regionEn: "Indonesia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Indonesia — Live Temperatures",
        label: "Indonesia",
        metaTitle: "Heatwave in Indonesia — the hottest cities live",
        metaDesc: "Live heat ranking for Indonesia: the hottest cities across Java, Sumatra and the archipelago, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Indonesia right now is ${d.city} at ${round(d.value!)} °C. Across Java, Sumatra and the wider archipelago, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Indonesia hottest right now — Java or Sumatra? Once readings arrive, this live ranking sorts Jakarta, Surabaya, Semarang, Medan and more by temperature.",
      },
    },
  },
  // ══ Iran — whole-country heat ranking (country "IR", en+fa) ══════════════════════
  {
    slug: "heatwave-iran", kind: "heat", country: "IR", wholeCountry: true, regionSlug: "iran", regionEn: "Iran", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Iran — Live Temperatures",
        label: "Iran",
        metaTitle: "Heatwave in Iran — the hottest cities live",
        metaDesc: "Live heat ranking for Iran: the hottest cities from the Khuzestan plain to the southern deserts, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Iran right now is ${d.city} at ${round(d.value!)} °C. From the Khuzestan plain — among the hottest places on Earth — to the southern deserts, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is Iran hottest right now — Khuzestan or the southern deserts? Once readings arrive, this live ranking sorts Ahvaz, Bandar Abbas, Zahedan, Tehran and more by temperature.",
      },
      fa: {
        title: "موج گرما در ایران — دمای زنده",
        label: "ایران",
        metaTitle: "موج گرما در ایران — گرم‌ترین شهرها به‌صورت زنده",
        metaDesc: "رتبه‌بندی زنده گرما برای ایران: گرم‌ترین شهرها از دشت خوزستان تا کویرهای جنوبی، بر اساس دما و به‌روزرسانی ساعت‌به‌ساعت.",
        lead: (d) => d.city
          ? `گرم‌ترین نقطه ایران در این لحظه ${d.city} با ${round(d.value!)} °C است. از دشت خوزستان — از گرم‌ترین نقاط زمین — تا کویرهای جنوبی، این جدول زنده ${d.count} شهر گرم کشور را برمی‌شمارد و هر ساعت به‌روز می‌شود.`
          : "هم‌اکنون گرم‌ترین جای ایران کجاست — خوزستان یا کویرهای جنوبی؟ به‌محض دریافت داده‌ها، این جدول زنده اهواز، بندرعباس، زاهدان، تهران و شهرهای دیگر را بر اساس دما مرتب می‌کند.",
      },
    },
  },
  // ══ Philippines — whole-country MUGGINESS ranking (country "PH") ═════════════════════════════════════════════════════
  {
    slug: "mugginess-philippines", kind: "mugginess", country: "PH", wholeCountry: true, regionSlug: "philippines", regionEn: "Philippines", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in the Philippines — Live Dew Point Ranking",
        label: "Philippines",
        metaTitle: "Mugginess in the Philippines — where the air feels heaviest",
        metaDesc: "Live dew point ranking for the Philippines: where the air is most oppressive right now, from the habagat months to the amihan relief, updated hourly.",
        lead: (d) => d.city
          ? `Nowhere in the Philippines feels heavier than ${d.city} right now, with a dew point of ${round(d.value!)} °C. The sea around the archipelago stays near body-warm the year round, so the air arrives already loaded and the dew point barely moves; what changes is the wind that carries it — the habagat pulls saturated air off the South China Sea, while the amihan is the one season that hands Luzon a genuinely drier night. ${d.count} cities, re-sorted every hour.`
          : "PAGASA warns on the heat index rather than the temperature, because 34 °C with a dew point in the mid-twenties is what actually sends people indoors. Once readings come in, this live ranking places Manila, Cebu, Davao, Zamboanga and more in order of how oppressive the air feels.",
      },
    },
  },
  // ══ Philippines — whole-country heat ranking (country "PH", en) ══════════════════
  {
    slug: "heatwave-philippines", kind: "heat", country: "PH", wholeCountry: true, regionSlug: "philippines", regionEn: "Philippines", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the Philippines — Live Temperatures",
        label: "Philippines",
        metaTitle: "Heatwave in the Philippines — the hottest cities live",
        metaDesc: "Live heat ranking for the Philippines: the hottest cities across Luzon, the Visayas and Mindanao, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in the Philippines right now is ${d.city} at ${round(d.value!)} °C. Across the central Luzon plains, the Visayas and Mindanao, this live ranking lists the country's ${d.count} hottest cities, updated hourly.`
          : "Where is the Philippines hottest right now — the Luzon plains or Mindanao? Once readings arrive, this live ranking sorts Manila, Tuguegarao, Cebu, Davao and more by temperature.",
      },
    },
  },
  // ══ Portugal — whole-country STORM ranking (country "PT", kind storm, en+pt) ═════
  {
    slug: "storm-portugal", kind: "storm", country: "PT", wholeCountry: true, regionSlug: "portugal", regionEn: "Portugal", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Portugal — Live Wind & Rain",
        label: "Portugal",
        metaTitle: "Storms in Portugal — the windiest cities live",
        metaDesc: "Live wind ranking for Portugal: the windiest cities as Atlantic systems sweep the coast, from the north to the Algarve, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Portugal right now is ${d.city} at ${round(d.value!)} km/h. As Atlantic systems sweep in along the coast from the north to the Algarve, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Portugal right now — the Atlantic north or the Algarve? Once readings arrive, this live ranking sorts Porto, Lisbon, Sagres, Faro and more by wind speed.",
      },
      pt: {
        title: "Tempestades em Portugal — vento e chuva ao vivo",
        label: "Portugal",
        metaTitle: "Tempestades em Portugal — as cidades mais ventosas ao vivo",
        metaDesc: "Classificação do vento ao vivo para Portugal: as cidades mais ventosas quando os sistemas atlânticos varrem a costa, do norte ao Algarve, atualizada a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais ventosa de Portugal neste momento é ${d.city}, com ${round(d.value!)} km/h. Quando os sistemas atlânticos varrem a costa, do norte ao Algarve, esta classificação ao vivo apresenta as ${d.count} cidades mais ventosas do país, atualizada a cada hora.`
          : "Onde está mais ventoso em Portugal agora — no norte atlântico ou no Algarve? Assim que chegam os dados, esta classificação ao vivo ordena Porto, Lisboa, Sagres, Faro e outras por velocidade do vento.",
      },
    },
  },
  // ══ Spain — whole-country STORM ranking (country "ES", kind storm, en+es) ════════
  {
    slug: "storm-spain", kind: "storm", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Spain — Live Wind & Rain",
        label: "Spain",
        metaTitle: "Storms in Spain — the windiest cities live",
        metaDesc: "Live wind ranking for Spain: the windiest cities from the Atlantic north-west to the Strait of Gibraltar and the Mediterranean, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Spain right now is ${d.city} at ${round(d.value!)} km/h. From the Atlantic north-west to the wind-funnel of the Strait of Gibraltar, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Spain right now — Galicia or the Strait of Gibraltar? Once readings arrive, this live ranking sorts A Coruña, Bilbao, Tarifa, Barcelona and more by wind speed.",
      },
      es: {
        title: "Tormentas en España — viento y lluvia en directo",
        label: "España",
        metaTitle: "Tormentas en España — las ciudades más ventosas en directo",
        metaDesc: "Clasificación del viento en directo para España: las ciudades más ventosas, del noroeste atlántico al estrecho de Gibraltar y el Mediterráneo, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más ventosa de España en este momento es ${d.city}, con ${round(d.value!)} km/h. Del noroeste atlántico al embudo de viento del estrecho de Gibraltar, esta clasificación en directo muestra las ${d.count} ciudades más ventosas del país, actualizada cada hora.`
          : "¿Dónde hay más viento en España ahora mismo, en Galicia o en el estrecho de Gibraltar? En cuanto llegan los datos, esta clasificación en directo ordena A Coruña, Bilbao, Tarifa, Barcelona y más por velocidad del viento.",
      },
    },
  },
  // ══ Italy — whole-country STORM ranking (country "IT", kind storm, en+it) ════════
  {
    slug: "storm-italy", kind: "storm", country: "IT", wholeCountry: true, regionSlug: "italy", regionEn: "Italy", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Italy — Live Wind & Rain",
        label: "Italy",
        metaTitle: "Storms in Italy — the windiest cities live",
        metaDesc: "Live wind ranking for Italy: the windiest cities from the Ligurian coast to the south, as the tramontana and libeccio blow, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Italy right now is ${d.city} at ${round(d.value!)} km/h. As the tramontana and libeccio winds sweep from the Ligurian coast to the south, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Italy right now — the north-west coast or the south? Once readings arrive, this live ranking sorts Genoa, Trieste, Cagliari, Bari and more by wind speed.",
      },
      it: {
        title: "Tempeste in Italia — vento e pioggia in diretta",
        label: "Italia",
        metaTitle: "Tempeste in Italia — le città più ventose in diretta",
        metaDesc: "Classifica del vento in diretta per l'Italia: le città più ventose, dalla costa ligure al Sud, quando soffiano tramontana e libeccio, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `La città più ventosa d'Italia in questo momento è ${d.city}, con ${round(d.value!)} km/h. Quando tramontana e libeccio soffiano dalla costa ligure al Sud, questa classifica in diretta elenca le ${d.count} città più ventose del Paese, aggiornata ogni ora.`
          : "Dove c'è più vento in Italia adesso — sulla costa nord-occidentale o al Sud? Appena arrivano i dati, questa classifica in diretta ordina Genova, Trieste, Cagliari, Bari e altre per velocità del vento.",
      },
    },
  },
  // ══ Greece — whole-country STORM ranking (country "GR", kind storm, en+el) ═══════
  {
    slug: "storm-greece", kind: "storm", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Greece — Live Wind & Rain",
        label: "Greece",
        metaTitle: "Storms in Greece — the windiest cities live",
        metaDesc: "Live wind ranking for Greece: the windiest cities as the meltemi roars across the Aegean, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Greece right now is ${d.city} at ${round(d.value!)} km/h. As the meltemi roars across the Aegean and the Cyclades, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Greece right now — the Aegean islands or the mainland? Once readings arrive, this live ranking sorts Athens, Mykonos, Heraklion, Rhodes and more by wind speed.",
      },
      el: {
        title: "Καταιγίδες στην Ελλάδα — άνεμος & βροχή σε πραγματικό χρόνο",
        label: "Ελλάδα",
        metaTitle: "Καταιγίδες στην Ελλάδα — οι πιο ανεμώδεις πόλεις τώρα",
        metaDesc: "Ζωντανή κατάταξη ανέμου για την Ελλάδα: οι πιο ανεμώδεις πόλεις καθώς το μελτέμι σαρώνει το Αιγαίο, με ωριαία ενημέρωση.",
        lead: (d) => d.city
          ? `Τους πιο δυνατούς ανέμους στην Ελλάδα έχει αυτή τη στιγμή η πόλη ${d.city}, με ${round(d.value!)} km/h. Καθώς το μελτέμι σαρώνει το Αιγαίο και τις Κυκλάδες, αυτή η ζωντανή κατάταξη παρουσιάζει τις ${d.count} πιο ανεμώδεις πόλεις της χώρας, με ωριαία ενημέρωση.`
          : "Πού φυσάει πιο δυνατά στην Ελλάδα τώρα — στα νησιά του Αιγαίου ή στην ηπειρωτική χώρα; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Μύκονο, Ηράκλειο, Ρόδο και άλλες κατά την ταχύτητα του ανέμου.",
      },
    },
  },
  // ══ Japan — whole-country STORM/TYPHOON ranking (country "JP", kind storm, en+ja) ═
  {
    slug: "storm-japan", kind: "storm", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Storms & Typhoons in Japan — Live Wind & Rain",
        label: "Japan",
        metaTitle: "Storms in Japan — the windiest cities live",
        metaDesc: "Live wind ranking for Japan: the windiest cities as typhoons and seasonal fronts track up the archipelago, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Japan right now is ${d.city} at ${round(d.value!)} km/h. As typhoons and seasonal fronts track up the archipelago, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Japan right now — Okinawa and Kyushu or the Pacific coast? Once readings arrive, this live ranking sorts Naha, Kagoshima, Tokyo, Osaka and more by wind speed.",
      },
      ja: {
        title: "日本の暴風・台風——リアルタイムの風と雨",
        label: "日本",
        metaTitle: "日本の暴風：最も風が強い都市をライブで",
        metaDesc: "日本のリアルタイム強風ランキング。台風や前線が列島を進むなか、今どこで最も風が強いか、毎時更新。",
        lead: (d) => d.city
          ? `現在日本で最も風が強いのは${d.city}で、${round(d.value!)} km/h です。台風や季節の前線が列島を北上するなか、この実時間ランキングは全国${d.count}の最も風が強い都市を毎時更新でお届けします。`
          : "いま日本で最も風が強いのは沖縄・九州か、それとも太平洋岸か——データが届き次第、那覇・鹿児島・東京・大阪などを風速順に並べます。",
      },
    },
  },
  // ══ Australia — whole-country STORM ranking (country "AU", kind storm, en) ═══════
  {
    slug: "storm-australia", kind: "storm", country: "AU", wholeCountry: true, regionSlug: "australia", regionEn: "Australia", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Australia — Live Wind & Rain",
        label: "Australia",
        metaTitle: "Storms in Australia — the windiest cities live",
        metaDesc: "Live wind ranking for Australia: the windiest cities as east-coast lows and tropical cyclones move through, updated hourly.",
        lead: (d) => d.city
          ? `The windiest place in Australia right now is ${d.city} at ${round(d.value!)} km/h. As east-coast lows and tropical cyclones move through, this live ranking lists the country's ${d.count} windiest cities, updated hourly.`
          : "How stormy is Australia right now — the tropical north or the southern coast? Once readings arrive, this live ranking sorts Cairns, Darwin, Melbourne, Hobart and more by wind speed.",
      },
    },
  },
  // ══ Egypt — whole-country AIR-QUALITY ranking (country "EG", kind aqi, en+ar) ════
  {
    slug: "air-quality-egypt", kind: "aqi", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Egypt — Live AQI Ranking",
        label: "Egypt",
        metaTitle: "Air quality in Egypt — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Egypt: the cities with the worst air right now by US AQI, from Greater Cairo's smog to the Nile Delta, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Egypt is in ${d.city}, at a US AQI of ${round(d.value!)}. From Greater Cairo's smog to the Nile Delta, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Egypt's air worst right now — Greater Cairo or the Delta? Once readings arrive, this live ranking sorts Cairo, Giza, Alexandria, Shubra El Kheima and more by US AQI.",
      },
      ar: {
        title: "جودة الهواء في مصر — تصنيف مباشر لمؤشر AQI",
        label: "مصر",
        metaTitle: "جودة الهواء في مصر — أكثر المدن تلوثًا مباشرةً",
        metaDesc: "تصنيف مباشر لجودة الهواء في مصر: المدن الأسوأ هواءً الآن حسب مؤشر AQI الأمريكي، من القاهرة الكبرى إلى الدلتا، ويُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أسوأ هواء في مصر الآن في ${d.city}، بمؤشر AQI أمريكي ${round(d.value!)}. من الضباب الدخاني في القاهرة الكبرى إلى دلتا النيل، يعرض هذا التصنيف المباشر أكثر ${d.count} مدينة تلوثاً في البلاد، ويُحدَّث كل ساعة.`
          : "أين الهواء الأسوأ في مصر الآن — في القاهرة الكبرى أم في الدلتا؟ فور توفّر القياسات، يرتّب هذا التصنيف المباشر القاهرة والجيزة والإسكندرية وشبرا الخيمة وغيرها حسب مؤشر AQI الأمريكي.",
      },
    },
  },
  // ══ Türkiye — whole-country AIR-QUALITY ranking (country "TR", kind aqi, en+tr) ══
  {
    slug: "air-quality-turkey", kind: "aqi", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Türkiye — Live AQI Ranking",
        label: "Türkiye",
        metaTitle: "Air quality in Türkiye — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Türkiye: the cities with the worst air right now by US AQI, from Istanbul to the coal-heated interior, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Türkiye is in ${d.city}, at a US AQI of ${round(d.value!)}. From Istanbul's traffic haze to the coal-heated interior, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Türkiye's air worst right now — Istanbul or the interior? Once readings arrive, this live ranking sorts Istanbul, Ankara, Bursa, Konya and more by US AQI.",
      },
      tr: {
        title: "Türkiye'de Hava Kalitesi – Canlı AQI Sıralaması",
        label: "Türkiye",
        metaTitle: "Türkiye'de hava kalitesi – en kirli şehirler canlı",
        metaDesc: "Türkiye için canlı hava kalitesi sıralaması: ABD AQI'sine göre havası en kötü şehirler, İstanbul'dan iç bölgelere, saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda havası en kötü yer ${d.city}, ABD AQI değeri ${round(d.value!)}. İstanbul'un trafik dumanından kömürle ısınan iç bölgelere, bu canlı sıralama ülkenin en kirli ${d.count} şehrini saatlik güncellemeyle listeler.`
          : "Türkiye'de hava şu an nerede en kötü – İstanbul'da mı, iç bölgelerde mi? Ölçümler geldikçe bu canlı sıralama İstanbul, Ankara, Bursa, Konya ve daha fazlasını ABD AQI'sine göre sıralar.",
      },
    },
  },
  // ══ Mexico — whole-country AIR-QUALITY ranking (country "MX", kind aqi, en+es) ═══
  {
    slug: "air-quality-mexico", kind: "aqi", country: "MX", wholeCountry: true, regionSlug: "mexico", regionEn: "Mexico", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Mexico — Live AQI Ranking",
        label: "Mexico",
        metaTitle: "Air quality in Mexico — the most polluted cities live",
        metaDesc: "Live air-quality ranking for Mexico: the cities with the worst air right now by US AQI, from the Valley of Mexico to the industrial Bajío, updated hourly.",
        lead: (d) => d.city
          ? `Right now the worst air in Mexico is in ${d.city}, at a US AQI of ${round(d.value!)}. From the high-altitude Valley of Mexico to the industrial Bajío, this live ranking lists the country's ${d.count} most polluted cities, updated hourly.`
          : "Where is Mexico's air worst right now — the Valley of Mexico or the Bajío? Once readings arrive, this live ranking sorts Mexico City, Toluca, Guadalajara, Monterrey and more by US AQI.",
      },
      es: {
        title: "Calidad del aire en México — clasificación en directo del ICA",
        label: "México",
        metaTitle: "Calidad del aire en México — las ciudades más contaminadas en directo",
        metaDesc: "Clasificación de la calidad del aire en directo para México: las ciudades con peor aire ahora según el ICA de EE. UU., del Valle de México al Bajío, actualizada cada hora.",
        lead: (d) => d.city
          ? `El peor aire de México está ahora mismo en ${d.city}, con un ICA de EE. UU. de ${round(d.value!)}. Del Valle de México en altura al Bajío industrial, esta clasificación en directo muestra las ${d.count} ciudades más contaminadas del país, actualizada cada hora.`
          : "¿Dónde está peor el aire en México ahora — en el Valle de México o en el Bajío? En cuanto llegan los datos, esta clasificación en directo ordena Ciudad de México, Toluca, Guadalajara, Monterrey y más por ICA de EE. UU.",
      },
    },
  },
  // ══ United States — whole-country FRESH-SNOW ranking (country "US", kind snow, en) ═
  {
    slug: "snow-usa", kind: "snow", country: "US", wholeCountry: true, regionSlug: "united-states", regionEn: "United States", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in the USA — Live Ranking",
        label: "United States",
        metaTitle: "Fresh snow in the USA — the snowiest cities live",
        metaDesc: "Live snow ranking for the United States: where the most fresh snow is falling right now, from the Rockies to the Great Lakes snowbelt, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in the USA right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the Colorado Rockies to the Great Lakes snowbelt, this live ranking lists the country's ${d.count} snowiest cities, updated hourly.`
          : "Where is the USA getting the most snow right now — the Rockies or the Great Lakes snowbelt? Once readings arrive, this live ranking sorts Denver, Buffalo, Syracuse, Salt Lake City and more by fresh snow.",
      },
    },
  },
  // ══ Russia — whole-country FRESH-SNOW ranking (country "RU", kind snow, en+ru) ═══
  {
    slug: "snow-russia", kind: "snow", country: "RU", wholeCountry: true, regionSlug: "russia", regionEn: "Russia", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Russia — Live Ranking",
        label: "Russia",
        metaTitle: "Fresh snow in Russia — the snowiest cities live",
        metaDesc: "Live snow ranking for Russia: where the most fresh snow is falling right now, from the European plain to Siberia, updated hourly.",
        lead: (d) => d.city
          ? `The most fresh snow in Russia right now is at ${d.city}, with ${round(d.value!)} cm expected over the coming week. From the European plain to the Urals and Siberia, this live ranking lists the country's ${d.count} snowiest cities, updated hourly.`
          : "Where is Russia getting the most snow right now — the European plain or Siberia? Once readings arrive, this live ranking sorts Moscow, Yekaterinburg, Novosibirsk, Murmansk and more by fresh snow.",
      },
      ru: {
        title: "Свежий снег в России — рейтинг в реальном времени",
        label: "Россия",
        metaTitle: "Свежий снег в России — самые снежные города в реальном времени",
        metaDesc: "Живой рейтинг снега по России: где сейчас выпадает больше всего свежего снега, от Русской равнины до Сибири, обновляется каждый час.",
        lead: (d) => d.city
          ? `Больше всего свежего снега в России сейчас в городе ${d.city}: в ближайшую неделю ожидается ${round(d.value!)} см. От Русской равнины до Урала и Сибири этот живой рейтинг показывает ${d.count} самых снежных городов страны и обновляется каждый час.`
          : "Где в России сейчас больше всего снега — на Русской равнине или в Сибири? Как только поступят данные, этот живой рейтинг отсортирует Москву, Екатеринбург, Новосибирск, Мурманск и другие города по свежему снегу.",
      },
    },
  },
  // ══ India — HEAT rankings per state (country "IN", REGIONAL, en) ═════════════════
  {
    slug: "heatwave-rajasthan", kind: "heat", country: "IN", regionSlug: "rajasthan", regionEn: "Rajasthan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Rajasthan — Live Temperatures",
        label: "Rajasthan",
        metaTitle: "Heatwave in Rajasthan — the hottest cities live",
        metaDesc: "Live heat ranking for Rajasthan: the hottest cities across the Thar Desert and beyond, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Rajasthan right now is ${d.city} at ${round(d.value!)} °C. Across the Thar Desert — among India's hottest ground — this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Rajasthan hottest right now — the Thar Desert or the east? Once readings arrive, this live ranking sorts Jaisalmer, Bikaner, Jodhpur, Jaipur and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-uttar-pradesh", kind: "heat", country: "IN", regionSlug: "uttar-pradesh", regionEn: "Uttar Pradesh", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Uttar Pradesh — Live Temperatures",
        label: "Uttar Pradesh",
        metaTitle: "Heatwave in Uttar Pradesh — the hottest cities live",
        metaDesc: "Live heat ranking for Uttar Pradesh: the hottest cities across the Gangetic plain, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Uttar Pradesh right now is ${d.city} at ${round(d.value!)} °C. Across the vast Gangetic plain, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Uttar Pradesh hottest right now — the western plain or the east? Once readings arrive, this live ranking sorts Agra, Jhansi, Kanpur, Prayagraj and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-maharashtra", kind: "heat", country: "IN", regionSlug: "maharashtra", regionEn: "Maharashtra", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Maharashtra — Live Temperatures",
        label: "Maharashtra",
        metaTitle: "Heatwave in Maharashtra — the hottest cities live",
        metaDesc: "Live heat ranking for Maharashtra: the hottest cities from the Vidarbha interior to the Deccan, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Maharashtra right now is ${d.city} at ${round(d.value!)} °C. From the baking Vidarbha interior to the Deccan plateau, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Maharashtra hottest right now — Vidarbha or the Deccan? Once readings arrive, this live ranking sorts Chandrapur, Nagpur, Akola, Pune and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-tamil-nadu", kind: "heat", country: "IN", regionSlug: "tamil-nadu", regionEn: "Tamil Nadu", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Tamil Nadu — Live Temperatures",
        label: "Tamil Nadu",
        metaTitle: "Heatwave in Tamil Nadu — the hottest cities live",
        metaDesc: "Live heat ranking for Tamil Nadu: the hottest cities from the interior to the Coromandel coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Tamil Nadu right now is ${d.city} at ${round(d.value!)} °C. From the dry interior to the humid Coromandel coast, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Tamil Nadu hottest right now — the interior or the coast? Once readings arrive, this live ranking sorts Vellore, Madurai, Tiruchirappalli, Chennai and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-gujarat", kind: "heat", country: "IN", regionSlug: "gujarat", regionEn: "Gujarat", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Gujarat — Live Temperatures",
        label: "Gujarat",
        metaTitle: "Heatwave in Gujarat — the hottest cities live",
        metaDesc: "Live heat ranking for Gujarat: the hottest cities from the Kutch to the plains, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Gujarat right now is ${d.city} at ${round(d.value!)} °C. From the arid Kutch to the central plains, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Gujarat hottest right now — the Kutch or the plains? Once readings arrive, this live ranking sorts Bhuj, Rajkot, Ahmedabad, Surat and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-telangana", kind: "heat", country: "IN", regionSlug: "telangana", regionEn: "Telangana", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Telangana — Live Temperatures",
        label: "Telangana",
        metaTitle: "Heatwave in Telangana — the hottest cities live",
        metaDesc: "Live heat ranking for Telangana: the hottest cities across the Deccan plateau, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Telangana right now is ${d.city} at ${round(d.value!)} °C. Across the Deccan plateau, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Telangana hottest right now — the north or around Hyderabad? Once readings arrive, this live ranking sorts Ramagundam, Nizamabad, Warangal, Hyderabad and more by temperature.",
      },
    },
  },
  // ══ Brazil — HEAT rankings per state (country "BR", REGIONAL, en+pt) ═════════════
  {
    slug: "heatwave-sao-paulo", kind: "heat", country: "BR", regionSlug: "sao-paulo", regionEn: "São Paulo", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in São Paulo State — Live Temperatures",
        label: "São Paulo",
        metaTitle: "Heatwave in São Paulo — the hottest cities live",
        metaDesc: "Live heat ranking for São Paulo state: the hottest cities from the interior to the coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in São Paulo state right now is ${d.city} at ${round(d.value!)} °C. From the baking interior around Ribeirão Preto to the coast, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is São Paulo state hottest right now — the interior or the capital? Once readings arrive, this live ranking sorts Ribeirão Preto, Barretos, Campinas, São Paulo and more by temperature.",
      },
      pt: {
        title: "Onda de calor em São Paulo — temperaturas ao vivo",
        label: "São Paulo",
        metaTitle: "Onda de calor em São Paulo — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para o estado de São Paulo: as cidades mais quentes, do interior ao litoral, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente do estado de São Paulo neste momento é ${d.city}, com ${round(d.value!)} °C. Do interior escaldante de Ribeirão Preto ao litoral, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente em São Paulo agora — no interior ou na capital? Assim que chegam os dados, este ranking ao vivo ordena Ribeirão Preto, Barretos, Campinas, São Paulo e outras por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-rio-de-janeiro", kind: "heat", country: "BR", regionSlug: "rio-de-janeiro", regionEn: "Rio de Janeiro", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Rio de Janeiro State — Live Temperatures",
        label: "Rio de Janeiro",
        metaTitle: "Heatwave in Rio de Janeiro — the hottest cities live",
        metaDesc: "Live heat ranking for Rio de Janeiro state: the hottest cities from the coast to the interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Rio de Janeiro state right now is ${d.city} at ${round(d.value!)} °C. From the coastal metropolis to the Baixada and the interior, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Rio de Janeiro state hottest right now — the coast or the interior? Once readings arrive, this live ranking sorts Campos dos Goytacazes, Nova Iguaçu, Rio de Janeiro, Petrópolis and more by temperature.",
      },
      pt: {
        title: "Onda de calor no Rio de Janeiro — temperaturas ao vivo",
        label: "Rio de Janeiro",
        metaTitle: "Onda de calor no Rio de Janeiro — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para o estado do Rio de Janeiro: as cidades mais quentes, do litoral ao interior, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente do estado do Rio de Janeiro neste momento é ${d.city}, com ${round(d.value!)} °C. Da metrópole litorânea à Baixada e ao interior, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente no Rio de Janeiro agora — no litoral ou no interior? Assim que chegam os dados, este ranking ao vivo ordena Campos dos Goytacazes, Nova Iguaçu, Rio de Janeiro, Petrópolis e outras por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-bahia", kind: "heat", country: "BR", regionSlug: "bahia", regionEn: "Bahia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Bahia — Live Temperatures",
        label: "Bahia",
        metaTitle: "Heatwave in Bahia — the hottest cities live",
        metaDesc: "Live heat ranking for Bahia: the hottest cities across the semi-arid sertão and the Chapada, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Bahia right now is ${d.city} at ${round(d.value!)} °C. Across the semi-arid sertão and the Chapada, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Bahia hottest right now — the sertão or the coast? Once readings arrive, this live ranking sorts Barreiras, Juazeiro, Feira de Santana, Salvador and more by temperature.",
      },
      pt: {
        title: "Onda de calor na Bahia — temperaturas ao vivo",
        label: "Bahia",
        metaTitle: "Onda de calor na Bahia — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para a Bahia: as cidades mais quentes, do sertão semiárido à Chapada, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente da Bahia neste momento é ${d.city}, com ${round(d.value!)} °C. Pelo sertão semiárido e pela Chapada, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente na Bahia agora — no sertão ou no litoral? Assim que chegam os dados, este ranking ao vivo ordena Barreiras, Juazeiro, Feira de Santana, Salvador e outras por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-minas-gerais", kind: "heat", country: "BR", regionSlug: "minas-gerais", regionEn: "Minas Gerais", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Minas Gerais — Live Temperatures",
        label: "Minas Gerais",
        metaTitle: "Heatwave in Minas Gerais — the hottest cities live",
        metaDesc: "Live heat ranking for Minas Gerais: the hottest cities from the northern sertão to the Triângulo, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Minas Gerais right now is ${d.city} at ${round(d.value!)} °C. From the northern sertão to the Triângulo, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Minas Gerais hottest right now — the north or the Triângulo? Once readings arrive, this live ranking sorts Janaúba, Montes Claros, Uberaba, Belo Horizonte and more by temperature.",
      },
      pt: {
        title: "Onda de calor em Minas Gerais — temperaturas ao vivo",
        label: "Minas Gerais",
        metaTitle: "Onda de calor em Minas Gerais — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para Minas Gerais: as cidades mais quentes, do sertão do norte ao Triângulo, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente de Minas Gerais neste momento é ${d.city}, com ${round(d.value!)} °C. Do sertão do norte ao Triângulo, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente em Minas Gerais agora — no norte ou no Triângulo? Assim que chegam os dados, este ranking ao vivo ordena Janaúba, Montes Claros, Uberaba, Belo Horizonte e outras por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-ceara", kind: "heat", country: "BR", regionSlug: "ceara", regionEn: "Ceará", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ceará — Live Temperatures",
        label: "Ceará",
        metaTitle: "Heatwave in Ceará — the hottest cities live",
        metaDesc: "Live heat ranking for Ceará: the hottest cities across the semi-arid sertão inland from the coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Ceará right now is ${d.city} at ${round(d.value!)} °C. Across the semi-arid sertão inland from the coast, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Ceará hottest right now — the sertão or the coast? Once readings arrive, this live ranking sorts Jaguaruana, Iguatu, Quixadá, Fortaleza and more by temperature.",
      },
      pt: {
        title: "Onda de calor no Ceará — temperaturas ao vivo",
        label: "Ceará",
        metaTitle: "Onda de calor no Ceará — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para o Ceará: as cidades mais quentes do sertão semiárido, longe do litoral, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente do Ceará neste momento é ${d.city}, com ${round(d.value!)} °C. Pelo sertão semiárido, longe do litoral, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente no Ceará agora — no sertão ou no litoral? Assim que chegam os dados, este ranking ao vivo ordena Jaguaruana, Iguatu, Quixadá, Fortaleza e outras por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-mato-grosso", kind: "heat", country: "BR", regionSlug: "mato-grosso", regionEn: "Mato Grosso", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Mato Grosso — Live Temperatures",
        label: "Mato Grosso",
        metaTitle: "Heatwave in Mato Grosso — the hottest cities live",
        metaDesc: "Live heat ranking for Mato Grosso: the hottest cities across the Cerrado and the Pantanal lowlands, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Mato Grosso right now is ${d.city} at ${round(d.value!)} °C. Across the Cerrado and the Pantanal lowlands, this live ranking lists the state's ${d.count} hottest cities, updated hourly.`
          : "Where is Mato Grosso hottest right now — the Cerrado or the Pantanal? Once readings arrive, this live ranking sorts Cáceres, Rondonópolis, Cuiabá, Várzea Grande and more by temperature.",
      },
      pt: {
        title: "Onda de calor em Mato Grosso — temperaturas ao vivo",
        label: "Mato Grosso",
        metaTitle: "Onda de calor em Mato Grosso — as cidades mais quentes ao vivo",
        metaDesc: "Ranking do calor ao vivo para Mato Grosso: as cidades mais quentes, do Cerrado às planícies do Pantanal, atualizado a cada hora.",
        lead: (d) => d.city
          ? `A cidade mais quente de Mato Grosso neste momento é ${d.city}, com ${round(d.value!)} °C. Pelo Cerrado e pelas planícies do Pantanal, este ranking ao vivo apresenta as ${d.count} cidades mais quentes do estado, atualizado a cada hora.`
          : "Onde está mais quente em Mato Grosso agora — no Cerrado ou no Pantanal? Assim que chegam os dados, este ranking ao vivo ordena Cáceres, Rondonópolis, Cuiabá, Várzea Grande e outras por temperatura.",
      },
    },
  },
  // ══ Australia — HEAT rankings per state/territory (country "AU", REGIONAL, en) ═══
  {
    slug: "heatwave-new-south-wales", kind: "heat", country: "AU", regionSlug: "new-south-wales", regionEn: "New South Wales", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in New South Wales — Live Temperatures",
        label: "New South Wales",
        metaTitle: "Heatwave in New South Wales — the hottest towns live",
        metaDesc: "Live heat ranking for New South Wales: the hottest towns from the western plains to the coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in New South Wales right now is ${d.city} at ${round(d.value!)} °C. From the far-western plains to the coast, this live ranking lists the state's ${d.count} hottest towns, updated hourly.`
          : "Where is New South Wales hottest right now — the western plains or the coast? Once readings arrive, this live ranking sorts Bourke, Wilcannia, Dubbo, Sydney and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-victoria-au", kind: "heat", country: "AU", regionSlug: "victoria", regionEn: "Victoria", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Victoria — Live Temperatures",
        label: "Victoria",
        metaTitle: "Heatwave in Victoria — the hottest towns live",
        metaDesc: "Live heat ranking for Victoria: the hottest towns from the Mallee to Melbourne, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Victoria right now is ${d.city} at ${round(d.value!)} °C. From the arid Mallee in the north-west to Melbourne, this live ranking lists the state's ${d.count} hottest towns, updated hourly.`
          : "Where is Victoria hottest right now — the Mallee or the south? Once readings arrive, this live ranking sorts Mildura, Swan Hill, Bendigo, Melbourne and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-queensland", kind: "heat", country: "AU", regionSlug: "queensland", regionEn: "Queensland", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Queensland — Live Temperatures",
        label: "Queensland",
        metaTitle: "Heatwave in Queensland — the hottest towns live",
        metaDesc: "Live heat ranking for Queensland: the hottest towns from the outback to the tropical coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Queensland right now is ${d.city} at ${round(d.value!)} °C. From the western outback to the tropical coast, this live ranking lists the state's ${d.count} hottest towns, updated hourly.`
          : "Where is Queensland hottest right now — the outback or the tropical coast? Once readings arrive, this live ranking sorts Birdsville, Longreach, Rockhampton, Brisbane and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-western-australia", kind: "heat", country: "AU", regionSlug: "western-australia", regionEn: "Western Australia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Western Australia — Live Temperatures",
        label: "Western Australia",
        metaTitle: "Heatwave in Western Australia — the hottest towns live",
        metaDesc: "Live heat ranking for Western Australia: the hottest towns from the Pilbara to Perth, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Western Australia right now is ${d.city} at ${round(d.value!)} °C. From the Pilbara — home to Marble Bar, one of Earth's hottest towns — down to Perth, this live ranking lists the state's ${d.count} hottest towns, updated hourly.`
          : "Where is Western Australia hottest right now — the Pilbara or the south-west? Once readings arrive, this live ranking sorts Marble Bar, Port Hedland, Kalgoorlie, Perth and more by temperature.",
      },
    },
  },
  {
    slug: "heatwave-south-australia", kind: "heat", country: "AU", regionSlug: "south-australia", regionEn: "South Australia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in South Australia — Live Temperatures",
        label: "South Australia",
        metaTitle: "Heatwave in South Australia — the hottest towns live",
        metaDesc: "Live heat ranking for South Australia: the hottest towns from the outback to Adelaide, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in South Australia right now is ${d.city} at ${round(d.value!)} °C. From the arid outback to Adelaide, this live ranking lists the state's ${d.count} hottest towns, updated hourly.`
          : "Where is South Australia hottest right now — the outback or the south? Once readings arrive, this live ranking sorts Oodnadatta, Coober Pedy, Port Augusta, Adelaide and more by temperature.",
      },
    },
  },
  // ══ Spain — HEAT rankings per autonomous community (country "ES", REGIONAL, en+es) ═
  {
    slug: "heatwave-andalusia", kind: "heat", country: "ES", regionSlug: "andalusia", regionSlugAlt: "andalucia", regionEn: "Andalusia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Andalusia — Live Temperatures",
        label: "Andalusia",
        metaTitle: "Heatwave in Andalusia — the hottest cities live",
        metaDesc: "Live heat ranking for Andalusia: the hottest cities in the Guadalquivir valley — among Europe's hottest — sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Andalusia right now is ${d.city} at ${round(d.value!)} °C. In the Guadalquivir valley — among Europe's hottest ground — this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Andalusia hottest right now — the Guadalquivir valley or the coast? Once readings arrive, this live ranking sorts Córdoba, Seville, Écija, Jaén and more by temperature.",
      },
      es: {
        title: "Ola de calor en Andalucía — temperaturas en directo",
        label: "Andalucía",
        metaTitle: "Ola de calor en Andalucía — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para Andalucía: las ciudades más calurosas del valle del Guadalquivir —de las más cálidas de Europa—, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de Andalucía en este momento es ${d.city}, con ${round(d.value!)} °C. En el valle del Guadalquivir —de los rincones más cálidos de Europa—, esta clasificación en directo muestra las ${d.count} ciudades más calurosas de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en Andalucía ahora mismo, en el valle del Guadalquivir o en la costa? En cuanto llegan los datos, esta clasificación en directo ordena Córdoba, Sevilla, Écija, Jaén y más por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-extremadura", kind: "heat", country: "ES", regionSlug: "extremadura", regionEn: "Extremadura", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Extremadura — Live Temperatures",
        label: "Extremadura",
        metaTitle: "Heatwave in Extremadura — the hottest cities live",
        metaDesc: "Live heat ranking for Extremadura: the hottest cities across the plains of the Guadiana and Tagus, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Extremadura right now is ${d.city} at ${round(d.value!)} °C. Across the baking plains of the Guadiana and Tagus, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Extremadura hottest right now — Badajoz or the north? Once readings arrive, this live ranking sorts Badajoz, Mérida, Cáceres, Don Benito and more by temperature.",
      },
      es: {
        title: "Ola de calor en Extremadura — temperaturas en directo",
        label: "Extremadura",
        metaTitle: "Ola de calor en Extremadura — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para Extremadura: las ciudades más calurosas de las llanuras del Guadiana y el Tajo, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de Extremadura en este momento es ${d.city}, con ${round(d.value!)} °C. Por las llanuras abrasadoras del Guadiana y el Tajo, esta clasificación en directo muestra las ${d.count} ciudades más calurosas de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en Extremadura ahora mismo, en Badajoz o en el norte? En cuanto llegan los datos, esta clasificación en directo ordena Badajoz, Mérida, Cáceres, Don Benito y más por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-castile-la-mancha", kind: "heat", country: "ES", regionSlug: "castile-la-mancha", regionSlugAlt: "castilla-la-mancha", regionEn: "Castile-La Mancha", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Castile-La Mancha — Live Temperatures",
        label: "Castile-La Mancha",
        metaTitle: "Heatwave in Castile-La Mancha — the hottest cities live",
        metaDesc: "Live heat ranking for Castile-La Mancha: the hottest cities across the central meseta, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Castile-La Mancha right now is ${d.city} at ${round(d.value!)} °C. Across the central meseta, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Castile-La Mancha hottest right now — the Guadiana plains or the meseta? Once readings arrive, this live ranking sorts Ciudad Real, Toledo, Albacete, Talavera de la Reina and more by temperature.",
      },
      es: {
        title: "Ola de calor en Castilla-La Mancha — temperaturas en directo",
        label: "Castilla-La Mancha",
        metaTitle: "Ola de calor en Castilla-La Mancha — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para Castilla-La Mancha: las ciudades más calurosas de la meseta central, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de Castilla-La Mancha en este momento es ${d.city}, con ${round(d.value!)} °C. Por la meseta central, esta clasificación en directo muestra las ${d.count} ciudades más calurosas de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en Castilla-La Mancha ahora mismo, en las llanuras del Guadiana o en la meseta? En cuanto llegan los datos, esta clasificación en directo ordena Ciudad Real, Toledo, Albacete, Talavera de la Reina y más por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-madrid", kind: "heat", country: "ES", regionSlug: "madrid", regionSlugAlt: "comunidad-de-madrid", regionEn: "Community of Madrid", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the Madrid Region — Live Temperatures",
        label: "Madrid",
        metaTitle: "Heatwave in the Madrid region — the hottest places live",
        metaDesc: "Live heat ranking for the Madrid region: the hottest places across the capital and its southern towns, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in the Madrid region right now is ${d.city} at ${round(d.value!)} °C. Across the capital and its southern towns, this live ranking lists the region's ${d.count} hottest places, updated hourly.`
          : "Where is the Madrid region hottest right now — the south or the capital? Once readings arrive, this live ranking sorts Aranjuez, Getafe, Madrid, Alcalá de Henares and more by temperature.",
      },
      es: {
        title: "Ola de calor en la Comunidad de Madrid — temperaturas en directo",
        label: "Madrid",
        metaTitle: "Ola de calor en la Comunidad de Madrid — los lugares más calurosos en directo",
        metaDesc: "Clasificación del calor en directo para la Comunidad de Madrid: los lugares más calurosos de la capital y los municipios del sur, actualizada cada hora.",
        lead: (d) => d.city
          ? `El lugar más caluroso de la Comunidad de Madrid en este momento es ${d.city}, con ${round(d.value!)} °C. Por la capital y los municipios del sur, esta clasificación en directo muestra los ${d.count} lugares más calurosos de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en la Comunidad de Madrid ahora mismo, en el sur o en la capital? En cuanto llegan los datos, esta clasificación en directo ordena Aranjuez, Getafe, Madrid, Alcalá de Henares y más por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-murcia", kind: "heat", country: "ES", regionSlug: "murcia", regionSlugAlt: "region-de-murcia", regionEn: "Region of Murcia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the Region of Murcia — Live Temperatures",
        label: "Murcia",
        metaTitle: "Heatwave in Murcia — the hottest cities live",
        metaDesc: "Live heat ranking for the Region of Murcia: the hottest cities across the arid south-east, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in the Region of Murcia right now is ${d.city} at ${round(d.value!)} °C. Across the arid south-east, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Murcia hottest right now — the interior or the coast? Once readings arrive, this live ranking sorts Murcia, Lorca, Cieza, Cartagena and more by temperature.",
      },
      es: {
        title: "Ola de calor en la Región de Murcia — temperaturas en directo",
        label: "Murcia",
        metaTitle: "Ola de calor en Murcia — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para la Región de Murcia: las ciudades más calurosas del árido sureste, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de la Región de Murcia en este momento es ${d.city}, con ${round(d.value!)} °C. Por el árido sureste, esta clasificación en directo muestra las ${d.count} ciudades más calurosas de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en la Región de Murcia ahora mismo, en el interior o en la costa? En cuanto llegan los datos, esta clasificación en directo ordena Murcia, Lorca, Cieza, Cartagena y más por temperatura.",
      },
    },
  },
  {
    slug: "heatwave-valencia", kind: "heat", country: "ES", regionSlug: "valencia", regionSlugAlt: "comunidad-valenciana", regionEn: "Valencian Community", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the Valencian Community — Live Temperatures",
        label: "Valencian Community",
        metaTitle: "Heatwave in the Valencian Community — the hottest cities live",
        metaDesc: "Live heat ranking for the Valencian Community: the hottest cities from the interior to the Mediterranean coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in the Valencian Community right now is ${d.city} at ${round(d.value!)} °C. From the interior to the Mediterranean coast, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is the Valencian Community hottest right now — the interior or the coast? Once readings arrive, this live ranking sorts Xàtiva, Ontinyent, Valencia, Alicante and more by temperature.",
      },
      es: {
        title: "Ola de calor en la Comunidad Valenciana — temperaturas en directo",
        label: "Comunidad Valenciana",
        metaTitle: "Ola de calor en la Comunidad Valenciana — las ciudades más calurosas en directo",
        metaDesc: "Clasificación del calor en directo para la Comunidad Valenciana: las ciudades más calurosas, del interior a la costa mediterránea, actualizada cada hora.",
        lead: (d) => d.city
          ? `La ciudad más calurosa de la Comunidad Valenciana en este momento es ${d.city}, con ${round(d.value!)} °C. Del interior a la costa mediterránea, esta clasificación en directo muestra las ${d.count} ciudades más calurosas de la comunidad, actualizada cada hora.`
          : "¿Dónde hace más calor en la Comunidad Valenciana ahora mismo, en el interior o en la costa? En cuanto llegan los datos, esta clasificación en directo ordena Xàtiva, Ontinyent, Valencia, Alicante y más por temperatura.",
      },
    },
  },
  // ══ Italy — HEAT rankings per region (country "IT", REGIONAL, en+it) ═════════════
  {
    slug: "heatwave-sicily", kind: "heat", country: "IT", regionSlug: "sicily", regionSlugAlt: "sicilia", regionEn: "Sicily", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Sicily — Live Temperatures",
        label: "Sicily",
        metaTitle: "Heatwave in Sicily — the hottest cities live",
        metaDesc: "Live heat ranking for Sicily: the hottest cities as African air pushes north, from the interior to the coast, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Sicily right now is ${d.city} at ${round(d.value!)} °C. As hot African air pushes across the island — Sicily holds Europe's temperature record — this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Sicily hottest right now — the interior or the coast? Once readings arrive, this live ranking sorts Catania, Syracuse, Palermo, Caltanissetta and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Sicilia — temperature in diretta",
        label: "Sicilia",
        metaTitle: "Ondata di caldo in Sicilia — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Sicilia: le città più calde quando l'aria africana risale, dall'interno alla costa, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Sicilia la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Quando l'aria africana risale sull'isola — la Sicilia detiene il record europeo — questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo in Sicilia adesso — nell'interno o sulla costa? Appena arrivano i dati, questa classifica in diretta ordina Catania, Siracusa, Palermo, Caltanissetta e altre per temperatura.",
      },
    },
  },
  {
    slug: "heatwave-lazio", kind: "heat", country: "IT", regionSlug: "lazio", regionEn: "Lazio", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Lazio — Live Temperatures",
        label: "Lazio",
        metaTitle: "Heatwave in Lazio — the hottest cities live",
        metaDesc: "Live heat ranking for Lazio: the hottest cities from the Rome basin to the inland valleys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Lazio right now is ${d.city} at ${round(d.value!)} °C. From the Rome basin to the inland valleys, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Lazio hottest right now — the Rome basin or the inland valleys? Once readings arrive, this live ranking sorts Rome, Latina, Frosinone, Viterbo and more by temperature.",
      },
      it: {
        title: "Ondata di caldo nel Lazio — temperature in diretta",
        label: "Lazio",
        metaTitle: "Ondata di caldo nel Lazio — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per il Lazio: le città più calde, dal bacino di Roma alle valli interne, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `Nel Lazio la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Dal bacino di Roma alle valli interne, questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo nel Lazio adesso — nel bacino di Roma o nelle valli interne? Appena arrivano i dati, questa classifica in diretta ordina Roma, Latina, Frosinone, Viterbo e altre per temperatura.",
      },
    },
  },
  {
    slug: "heatwave-campania", kind: "heat", country: "IT", regionSlug: "campania", regionEn: "Campania", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Campania — Live Temperatures",
        label: "Campania",
        metaTitle: "Heatwave in Campania — the hottest cities live",
        metaDesc: "Live heat ranking for Campania: the hottest cities from the Naples plain to the inland Apennine valleys, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Campania right now is ${d.city} at ${round(d.value!)} °C. From the Naples plain to the inland Apennine valleys, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Campania hottest right now — the Naples plain or the interior? Once readings arrive, this live ranking sorts Naples, Caserta, Benevento, Salerno and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Campania — temperature in diretta",
        label: "Campania",
        metaTitle: "Ondata di caldo in Campania — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Campania: le città più calde, dalla piana di Napoli alle valli appenniniche, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Campania la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Dalla piana di Napoli alle valli appenniniche interne, questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo in Campania adesso — nella piana di Napoli o nell'entroterra? Appena arrivano i dati, questa classifica in diretta ordina Napoli, Caserta, Benevento, Salerno e altre per temperatura.",
      },
    },
  },
  {
    slug: "heatwave-apulia", kind: "heat", country: "IT", regionSlug: "apulia", regionSlugAlt: "puglia", regionEn: "Apulia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Apulia — Live Temperatures",
        label: "Apulia",
        metaTitle: "Heatwave in Apulia (Puglia) — the hottest cities live",
        metaDesc: "Live heat ranking for Apulia: the hottest cities from the Tavoliere plain to the Salento, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Apulia right now is ${d.city} at ${round(d.value!)} °C. From the Tavoliere plain to the Salento heel, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Apulia hottest right now — the Tavoliere or the Salento? Once readings arrive, this live ranking sorts Foggia, Bari, Taranto, Lecce and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Puglia — temperature in diretta",
        label: "Puglia",
        metaTitle: "Ondata di caldo in Puglia — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Puglia: le città più calde, dal Tavoliere al Salento, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Puglia la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Dal Tavoliere al tacco del Salento, questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo in Puglia adesso — nel Tavoliere o nel Salento? Appena arrivano i dati, questa classifica in diretta ordina Foggia, Bari, Taranto, Lecce e altre per temperatura.",
      },
    },
  },
  {
    slug: "heatwave-lombardy", kind: "heat", country: "IT", regionSlug: "lombardy", regionSlugAlt: "lombardia", regionEn: "Lombardy", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Lombardy — Live Temperatures",
        label: "Lombardy",
        metaTitle: "Heatwave in Lombardy — the hottest cities live",
        metaDesc: "Live heat ranking for Lombardy: the hottest cities across the sultry Po valley, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Lombardy right now is ${d.city} at ${round(d.value!)} °C. Across the sultry lower Po valley, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Lombardy hottest right now — the southern Po plain or Milan? Once readings arrive, this live ranking sorts Mantua, Cremona, Pavia, Milan and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Lombardia — temperature in diretta",
        label: "Lombardia",
        metaTitle: "Ondata di caldo in Lombardia — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Lombardia: le città più calde nell'afosa Pianura Padana, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Lombardia la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Nella bassa Pianura Padana afosa, questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo in Lombardia adesso — nella bassa padana o a Milano? Appena arrivano i dati, questa classifica in diretta ordina Mantova, Cremona, Pavia, Milano e altre per temperatura.",
      },
    },
  },
  {
    slug: "heatwave-sardinia", kind: "heat", country: "IT", regionSlug: "sardinia", regionSlugAlt: "sardegna", regionEn: "Sardinia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Sardinia — Live Temperatures",
        label: "Sardinia",
        metaTitle: "Heatwave in Sardinia — the hottest cities live",
        metaDesc: "Live heat ranking for Sardinia: the hottest cities from the Campidano plain to the interior, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest city in Sardinia right now is ${d.city} at ${round(d.value!)} °C. From the Campidano plain to the interior, this live ranking lists the region's ${d.count} hottest cities, updated hourly.`
          : "Where is Sardinia hottest right now — the Campidano plain or the interior? Once readings arrive, this live ranking sorts Cagliari, Oristano, Sassari, Nuoro and more by temperature.",
      },
      it: {
        title: "Ondata di caldo in Sardegna — temperature in diretta",
        label: "Sardegna",
        metaTitle: "Ondata di caldo in Sardegna — le città più calde in diretta",
        metaDesc: "Classifica del caldo in diretta per la Sardegna: le città più calde, dalla piana del Campidano all'interno, aggiornata ogni ora.",
        lead: (d) => d.city
          ? `In Sardegna la città più calda in questo momento è ${d.city}, con ${round(d.value!)} °C. Dalla piana del Campidano all'interno, questa classifica in diretta elenca le ${d.count} città più calde della regione, aggiornata ogni ora.`
          : "Dove fa più caldo in Sardegna adesso — nel Campidano o nell'interno? Appena arrivano i dati, questa classifica in diretta ordina Cagliari, Oristano, Sassari, Nuoro e altre per temperatura.",
      },
    },
  },
  // ══ Japan — HEAT rankings per prefecture (country "JP", REGIONAL, en+ja) ═════════
  {
    slug: "heatwave-tokyo", kind: "heat", country: "JP", regionSlug: "tokyo", regionEn: "Tokyo", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Tokyo — Live Temperatures",
        label: "Tokyo",
        metaTitle: "Heatwave in Tokyo — the hottest spots live",
        metaDesc: "Live heat ranking for Tokyo: the hottest spots across the metropolis and the inland Tama area, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Tokyo right now is ${d.city} at ${round(d.value!)} °C. Across the metropolis and the inland Tama area, this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Tokyo hottest right now — the central wards or the Tama area? Once readings arrive, this live ranking sorts Nerima, Ōme, central Tokyo and more by temperature.",
      },
      ja: {
        title: "東京の熱波——リアルタイム気温",
        label: "東京",
        metaTitle: "東京の熱波：最も暑い地点をライブで",
        metaDesc: "東京のリアルタイム暑さランキング。都心から多摩地域まで、今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在東京で最も暑いのは${d.city}で、${round(d.value!)} °C です。都心から内陸の多摩地域まで、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま東京で最も暑いのは都心か、それとも多摩地域か——データが届き次第、練馬・青梅・都心などを気温順に並べます。",
      },
    },
  },
  {
    slug: "heatwave-osaka", kind: "heat", country: "JP", regionSlug: "osaka", regionEn: "Osaka", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Osaka — Live Temperatures",
        label: "Osaka",
        metaTitle: "Heatwave in Osaka — the hottest spots live",
        metaDesc: "Live heat ranking for Osaka: the hottest spots across the Osaka plain, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Osaka right now is ${d.city} at ${round(d.value!)} °C. Across the built-up Osaka plain, this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Osaka hottest right now — the city or the inland east? Once readings arrive, this live ranking sorts Osaka, Sakai, Hirakata, Toyonaka and more by temperature.",
      },
      ja: {
        title: "大阪の熱波——リアルタイム気温",
        label: "大阪",
        metaTitle: "大阪の熱波：最も暑い地点をライブで",
        metaDesc: "大阪のリアルタイム暑さランキング。大阪平野で今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在大阪で最も暑いのは${d.city}で、${round(d.value!)} °C です。市街地が広がる大阪平野一帯で、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま大阪で最も暑いのは市内か、それとも内陸の東部か——データが届き次第、大阪・堺・枚方・豊中などを気温順に並べます。",
      },
    },
  },
  {
    slug: "heatwave-aichi", kind: "heat", country: "JP", regionSlug: "aichi", regionEn: "Aichi", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Aichi — Live Temperatures",
        label: "Aichi",
        metaTitle: "Heatwave in Aichi — the hottest spots live",
        metaDesc: "Live heat ranking for Aichi: the hottest spots across the Nōbi plain around Nagoya, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Aichi right now is ${d.city} at ${round(d.value!)} °C. Across the Nōbi plain around Nagoya, this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Aichi hottest right now — the Nōbi plain or the east? Once readings arrive, this live ranking sorts Nagoya, Toyota, Okazaki, Ichinomiya and more by temperature.",
      },
      ja: {
        title: "愛知の熱波——リアルタイム気温",
        label: "愛知",
        metaTitle: "愛知の熱波：最も暑い地点をライブで",
        metaDesc: "愛知のリアルタイム暑さランキング。名古屋を含む濃尾平野で今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在愛知で最も暑いのは${d.city}で、${round(d.value!)} °C です。名古屋を含む濃尾平野一帯で、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま愛知で最も暑いのは濃尾平野か、それとも東部か——データが届き次第、名古屋・豊田・岡崎・一宮などを気温順に並べます。",
      },
    },
  },
  {
    slug: "heatwave-saitama", kind: "heat", country: "JP", regionSlug: "saitama", regionEn: "Saitama", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Saitama — Live Temperatures",
        label: "Saitama",
        metaTitle: "Heatwave in Saitama — the hottest spots live",
        metaDesc: "Live heat ranking for Saitama: the hottest spots around Kumagaya — where Japan's record was set — sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Saitama right now is ${d.city} at ${round(d.value!)} °C. Around Kumagaya — where Japan's all-time record was set — this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Saitama hottest right now — Kumagaya or the south? Once readings arrive, this live ranking sorts Kumagaya, Saitama, Kawagoe, Koshigaya and more by temperature.",
      },
      ja: {
        title: "埼玉の熱波——リアルタイム気温",
        label: "埼玉",
        metaTitle: "埼玉の熱波：最も暑い地点をライブで",
        metaDesc: "埼玉のリアルタイム暑さランキング。日本最高気温を記録した熊谷周辺で今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在埼玉で最も暑いのは${d.city}で、${round(d.value!)} °C です。日本の観測史上最高気温を記録した熊谷周辺で、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま埼玉で最も暑いのは熊谷か、それとも南部か——データが届き次第、熊谷・さいたま・川越・越谷などを気温順に並べます。",
      },
    },
  },
  {
    slug: "heatwave-gifu", kind: "heat", country: "JP", regionSlug: "gifu", regionEn: "Gifu", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Gifu — Live Temperatures",
        label: "Gifu",
        metaTitle: "Heatwave in Gifu — the hottest spots live",
        metaDesc: "Live heat ranking for Gifu: the hottest spots around the Tajimi and Mino basins — among Japan's hottest — sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Gifu right now is ${d.city} at ${round(d.value!)} °C. Around the Tajimi and Mino basins — among Japan's hottest — this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Gifu hottest right now — the Tajimi basin or the plain? Once readings arrive, this live ranking sorts Tajimi, Gifu, Mino, Ōgaki and more by temperature.",
      },
      ja: {
        title: "岐阜の熱波——リアルタイム気温",
        label: "岐阜",
        metaTitle: "岐阜の熱波：最も暑い地点をライブで",
        metaDesc: "岐阜のリアルタイム暑さランキング。多治見や美濃など日本有数の高温地で今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在岐阜で最も暑いのは${d.city}で、${round(d.value!)} °C です。日本有数の高温地である多治見・美濃周辺で、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま岐阜で最も暑いのは多治見盆地か、それとも平野部か——データが届き次第、多治見・岐阜・美濃・大垣などを気温順に並べます。",
      },
    },
  },
  {
    slug: "heatwave-fukuoka", kind: "heat", country: "JP", regionSlug: "fukuoka", regionEn: "Fukuoka", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Fukuoka — Live Temperatures",
        label: "Fukuoka",
        metaTitle: "Heatwave in Fukuoka — the hottest spots live",
        metaDesc: "Live heat ranking for Fukuoka: the hottest spots across the Chikushi plain of northern Kyushu, sorted by temperature and updated hourly.",
        lead: (d) => d.city
          ? `The hottest place in Fukuoka right now is ${d.city} at ${round(d.value!)} °C. Across the Chikushi plain of northern Kyushu, this live ranking lists the ${d.count} hottest spots, updated hourly.`
          : "Where is Fukuoka hottest right now — the Chikushi plain or the coast? Once readings arrive, this live ranking sorts Kurume, Fukuoka, Ōmuta, Iizuka and more by temperature.",
      },
      ja: {
        title: "福岡の熱波——リアルタイム気温",
        label: "福岡",
        metaTitle: "福岡の熱波：最も暑い地点をライブで",
        metaDesc: "福岡のリアルタイム暑さランキング。北部九州の筑紫平野で今どこが最も暑いか、毎時更新。",
        lead: (d) => d.city
          ? `現在福岡で最も暑いのは${d.city}で、${round(d.value!)} °C です。北部九州の筑紫平野一帯で、この実時間ランキングは最も暑い${d.count}地点を毎時更新でお届けします。`
          : "いま福岡で最も暑いのは筑紫平野か、それとも沿岸部か——データが届き次第、久留米・福岡・大牟田・飯塚などを気温順に並べます。",
      },
    },
  },
  // ══ Poland — whole-country heat ranking (country "PL") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-poland", kind: "heat", country: "PL", wholeCountry: true, regionSlug: "poland", regionEn: "Poland", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Poland — Live Temperatures",
        label: "Poland",
        metaTitle: "Heatwave in Poland — the hottest cities right now",
        metaDesc: "Follow the heat across Poland as it happens: major cities ranked by air temperature, hottest first, from the western lowlands to Mazovia, re-sorted every hour.",
        lead: (d) => d.city
          ? `Nowhere in Poland is warmer than ${d.city} right now, at ${round(d.value!)} °C. The heat builds first over the Wielkopolska lowlands and along the middle Vistula, where the open plain gives the sun nothing to work against; this live table ranks the country's ${d.count} hottest cities and rebuilds every hour.`
          : "Which Polish city is hottest today — one out on the Warta plain, or one down in the Vistula valley? As soon as the first readings arrive, this live table will sort Poznań, Wrocław, Warsaw, Zielona Góra and others by temperature.",
      },
    },
  },
  // ══ Poland — whole-country wind ranking (country "PL") ════════════════════════════════════════════════════════════════
  {
    slug: "storm-poland", kind: "storm", country: "PL", wholeCountry: true, regionSlug: "poland", regionEn: "Poland", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Poland — Live Wind Speeds",
        label: "Poland",
        metaTitle: "Storms in Poland — live wind speeds from coast to Tatras",
        metaDesc: "Wind watch for Poland: Baltic ports, the Pomeranian coast and the mountain foothills compared city by city, with the strongest wind held at the top.",
        lead: (d) => d.city
          ? `Wind is peaking at ${d.city} — ${round(d.value!)} km/h. Poland's hardest blows usually arrive off the Baltic, funnelling past the Hel Peninsula into the Gulf of Gdańsk, while the halny foehn pours down the northern slope of the Tatras; the country's ${d.count} windiest cities are ranked here and refreshed each hour.`
          : "Is the strongest wind on the Pomeranian coast at the moment, or is the halny running off the Tatras? Once measurements start coming in, this ranking will order Gdańsk, Szczecin, Gdynia, Koszalin and more by wind speed.",
      },
    },
  },
  // ══ Poland — whole-country air-quality ranking (country "PL") ═════════════════════════════════════════════════════════
  {
    slug: "air-quality-poland", kind: "aqi", country: "PL", wholeCountry: true, regionSlug: "poland", regionEn: "Poland", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Poland — Live AQI Ranking",
        label: "Poland",
        metaTitle: "Smog in Poland — the worst air quality, hour by hour",
        metaDesc: "See where the air is unhealthiest in Poland today: cities scored on the US AQI scale, worst first, with heating-season smog in full view and updated hourly.",
        lead: (d) => d.city
          ? `At a US AQI of ${round(d.value!)}, ${d.city} has the worst air in Poland right now. Coal and wood burnt in old household stoves, then held down by winter inversions over the Silesian basin and in Kraków's hollow beside the Vistula, does most of the damage; ${d.count} cities are ranked here, in a new order every hour.`
          : "Poland's smog gathers where coal stoves and still winter air meet: the Silesian conurbation, and Kraków down in its valley. The moment data lands, the ranking below places Kraków, Katowice, Rybnik and Zabrze in order of US AQI.",
      },
    },
  },
  // ══ Poland — whole-country fresh-snow ranking (country "PL") ══════════════════════════════════════════════════════════
  {
    slug: "snow-poland", kind: "snow", country: "PL", wholeCountry: true, regionSlug: "poland", regionEn: "Poland", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Poland — Live Ranking",
        label: "Poland",
        metaTitle: "Snow forecast for Poland — where most snow will fall",
        metaDesc: "A seven-day fresh-snow outlook for Poland, ranking cities by how much new snow is expected, deepest first, with the figures checked again every hour.",
        lead: (d) => d.city
          ? `Over the next seven days, ${d.city} is in line for Poland's heaviest fresh snow: ${round(d.value!)} cm. Most of it lands along the Carpathian rim of Podhale and the Beskids, on the Karkonosze ridge in the Sudetes, and across the Suwałki lakeland; ${d.count} cities are ranked here, with hourly updates.`
          : "Where will the deepest fresh snow fall in Poland this week — in the Beskids, on the Karkonosze or around the Suwałki lakes? When the forecast loads, this table will rank Zakopane, Bielsko-Biała, Jelenia Góra, Suwałki and more by expected snowfall.",
      },
    },
  },
  // ══ Ukraine — whole-country heat ranking (country "UA") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-ukraine", kind: "heat", country: "UA", wholeCountry: true, regionSlug: "ukraine", regionEn: "Ukraine", inSitemap: true,
    copy: {
      en: {
        title: "Heat in Ukraine — Live Temperature Ranking",
        label: "Ukraine",
        metaTitle: "Heatwave in Ukraine — where the steppe is hottest now",
        metaDesc: "Where the heat is worst in Ukraine today: the steppe south, the Dnipro cities and the northern forests compared, ranked by air temperature, hottest first.",
        lead: (d) => d.city
          ? `${d.city} tops Ukraine's heat ranking at ${round(d.value!)} °C. The southern steppe between the lower Dnipro and the Black Sea warms first, and the dry sukhovei blowing off the plains can drive readings higher still; this live list covers the country's ${d.count} hottest cities, reordered every hour.`
          : "Ukraine's heat settles over the southern steppe long before it reaches the northern forests. With the first readings in, the list below puts Kherson, Mykolaiv, Odesa and Zaporizhzhia in temperature order.",
      },
    },
  },
  // ══ Ukraine — whole-country cold ranking (country "UA") ═══════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-ukraine", kind: "cold", country: "UA", wholeCountry: true, regionSlug: "ukraine", regionEn: "Ukraine", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Ukraine — Live Temperatures",
        label: "Ukraine",
        metaTitle: "Cold snap in Ukraine — tracking the coldest cities",
        metaDesc: "How hard the frost is biting across Ukraine, city by city: readings ranked coldest first, with the north-east and the Carpathian valleys usually on top.",
        lead: (d) => d.city
          ? `Ukraine's coldest reading belongs to ${d.city} at the moment — ${round(d.value!)} °C. Continental air comes in from the north-east with nothing to slow it over the Polissia marshes and the plains of Sumy and Chernihiv, while the Carpathian valleys make frost of their own; ${d.count} cities, rebuilt hour by hour.`
          : "Frost bites first in the north-east and in the sheltered valleys of the Carpathians, with the Black Sea coast the last to follow. Once the numbers come through, the ranking below orders Sumy, Chernihiv, Lviv and Ivano-Frankivsk from coldest up.",
      },
    },
  },
  // ══ Ukraine — whole-country wind ranking (country "UA") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-ukraine", kind: "storm", country: "UA", wholeCountry: true, regionSlug: "ukraine", regionEn: "Ukraine", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Ukraine — Live Wind & Rain",
        label: "Ukraine",
        metaTitle: "Storms in Ukraine — which cities have the strongest wind",
        metaDesc: "A live wind ranking for Ukraine: which cities are taking the strongest wind, from the Azov shore to the Kharkiv plain, with the windiest kept at the top.",
        lead: (d) => d.city
          ? `A wind of ${round(d.value!)} km/h puts ${d.city} at the head of Ukraine's storm ranking. Little stands in its way: the open steppe, the broad Dnipro reservoirs and the low shore of the Sea of Azov all let it run, and autumn gales heap water into the Azov shallows; ${d.count} cities, updated once an hour.`
          : "Ukraine's gales run unchecked across the open steppe, over the Dnipro reservoirs and along the low shore of the Sea of Azov. As soon as the anemometers report, this table lines up Kharkiv, Dnipro, Poltava and Vinnytsia by wind speed.",
      },
    },
  },
  // ══ Romania — whole-country heat ranking (country "RO") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-romania", kind: "heat", country: "RO", wholeCountry: true, regionSlug: "romania", regionEn: "Romania", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Romania — Live Temperatures",
        label: "Romania",
        metaTitle: "Heatwave in Romania — hottest cities, hour by hour",
        metaDesc: "Live heat ranking for Romania: Bucharest's concrete holds its heat long after the fields cool, and this table shows where the capital stands, hour by hour.",
        lead: (d) => d.city
          ? `The thermometer reads ${round(d.value!)} °C in ${d.city}, higher than anywhere else in Romania this hour. The austru is what does it: a dry south-westerly that crosses the Oltenian plain unbroken, leaving shadeless farmland to bake all afternoon. The ${d.count} hottest cities follow, and each hourly reading can change their order.`
          : "Romania's fiercest afternoons belong to the south-west, where the Banat lowland lies flat between the Mureș and the Timiș with nothing to shade it. This page orders Craiova, Drobeta-Turnu Severin, Timișoara, Alexandria and Giurgiu once each reports.",
      },
    },
  },
  // ══ Romania — whole-country wind ranking (country "RO") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-romania", kind: "storm", country: "RO", wholeCountry: true, regionSlug: "romania", regionEn: "Romania", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Romania — Live Wind Speeds",
        label: "Romania",
        metaTitle: "Storms in Romania — the windiest cities right now",
        metaDesc: "Live wind ranking for Romania: when the crivăț sets in, the Black Sea coast and the eastern plains feel it first — the strongest city winds, hour by hour.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} km/h, ${d.city} leads Romania's wind ranking. Exposed ground takes the brunt here — the Bărăgan steppe, the Dobrogea plateau and the flat mouths of the Danube Delta, where nothing slows an easterly down. The ${d.count} windiest cities, re-ordered on the hour.`
          : "The crivăț is Romania's winter wind, driving in from the north-east over the Moldavian plain and gathering pace where the Siret joins the Danube. When speeds come through, this page ranks Constanța, Tulcea, Galați, Brăila and Buzău, windiest first.",
      },
    },
  },
  // ══ Romania — whole-country fresh-snow ranking (country "RO") ═════════════════════════════════════════════════════════
  {
    slug: "snow-romania", kind: "snow", country: "RO", wholeCountry: true, regionSlug: "romania", regionEn: "Romania", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Romania — Live 7-Day Outlook",
        label: "Romania",
        metaTitle: "Fresh snow in Romania — the week's biggest falls",
        metaDesc: "Seven-day fresh-snow outlook for Romania, ranking the cities in line for the deepest falls from the Carpathian rim to the Moldavian plateau, updated hourly.",
        lead: (d) => d.city
          ? `Romania's heaviest snowfall of the coming week is heading for ${d.city} — ${round(d.value!)} cm. From the Făgăraș and Rodna ridges down to the Bucovina hills and the Transylvanian basin, this outlook ranks the ${d.count} cities in line for the most fresh snow, with hourly updates.`
          : "This page fills as soon as the seven-day forecasts load, ranking Brașov, Miercurea Ciuc, Sibiu, Suceava and Baia Mare by the depth of fresh snow expected in the week ahead.",
      },
    },
  },
  // ══ Czechia — whole-country heat ranking (country "CZ") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-czechia", kind: "heat", country: "CZ", wholeCountry: true, regionSlug: "czechia", regionEn: "Czechia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Czechia — Live Temperature Ranking",
        label: "Czechia",
        metaTitle: "Heatwave in Czechia — where South Moravia bakes",
        metaDesc: "Live heat ranking for Czechia: which city holds the country's highest reading this hour, and whether Prague is anywhere near the top, revisited every hour.",
        lead: (d) => d.city
          ? `Of the ${d.count} cities ranked here, ${d.city} is the hottest at this hour, ${round(d.value!)} °C. Czech heat pools where the land lies lowest and most sheltered: the Dyje and Morava lowlands in the south-east, and the Polabí plain either side of the Elbe. The list is sorted again as each hour's readings arrive.`
          : "Czech summers take their heat from the south-east, where the land opens towards the Pannonian basin and the vineyards begin. The ranking fills as the first temperatures are logged: Brno, Znojmo, Břeclav, Hodonín and Uherské Hradiště, hottest first.",
      },
    },
  },
  // ══ Czechia — whole-country air-quality ranking (country "CZ") ════════════════════════════════════════════════════════
  {
    slug: "air-quality-czechia", kind: "aqi", country: "CZ", wholeCountry: true, regionSlug: "czechia", regionEn: "Czechia", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Czechia — Live AQI Ranking",
        label: "Czechia",
        metaTitle: "Air quality in Czechia — the worst AQI right now",
        metaDesc: "Live US AQI ranking for Czechia, built for anyone downwind of the Ostrava–Karviná industrial belt or a winter inversion, with a fresh reading every hour.",
        lead: (d) => d.city
          ? `Worst air in Czechia this hour: ${d.city}, with a US AQI of ${round(d.value!)}. The pattern is familiar — cold air trapped in the Ostrava basin under a winter inversion, coke ovens and steelworks beneath it, solid-fuel stoves in the small towns. All ${d.count} cities are ranked here; the ranking updates once an hour.`
          : "Before the first index values land, this page has nothing to sort. Once the monitors report, Ostrava, Karviná, Havířov, Frýdek-Místek and Třinec fall into order, worst air first.",
      },
    },
  },
  // ══ Czechia — whole-country wind ranking (country "CZ") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-czechia", kind: "storm", country: "CZ", wholeCountry: true, regionSlug: "czechia", regionEn: "Czechia", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Czechia — Live Wind Ranking",
        label: "Czechia",
        metaTitle: "Storms in Czechia — where the gusts are strongest",
        metaDesc: "Live wind ranking for Czechia: Atlantic depressions run in over the Šumava and the Krkonoše ridges, and city wind speeds here are recalculated hourly.",
        lead: (d) => d.city
          ? `The wind is blowing hardest at ${d.city} right now — ${round(d.value!)} km/h. Exposed ground feels it first: the Ore Mountains rim above the north Bohemian basin, the Jeseníky crests, and the open plains between them. Here are the ${d.count} windiest cities; the order shifts with each hourly update.`
          : "Wind speeds have not come in yet. When they do, Prague, Plzeň, Ústí nad Labem, Liberec and Hradec Králové will be ranked from the strongest wind down, with the ridge towns usually well up the list.",
      },
    },
  },
  // ══ Belgium — whole-country heat ranking (country "BE") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-belgium", kind: "heat", country: "BE", wholeCountry: true, regionSlug: "belgium", regionEn: "Belgium", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Belgium — Live Temperatures",
        label: "Belgium",
        metaTitle: "Heatwave in Belgium — today's highest city readings",
        metaDesc: "Belgium in a heatwave, by the numbers: how hot each ranked city is at this moment, how wide the gap runs from first to last, with no reading over an hour old.",
        lead: (d) => d.city
          ? `Measured against every other Belgian city, ${d.city} comes out warmest this hour at ${round(d.value!)} °C. Sandy ground over the Campine plateau warms quickly, the Meuse valley below Liège lies sheltered, and the Hesbaye loam belt holds it into the evening. The list runs to ${d.count} cities, and the order is set again on the hour.`
          : "Belgium's heat usually shows up first over the Campine sands and along the Meuse corridor. The moment the first readings land, this ranking will sort Antwerp, Hasselt, Genk, Liège and more by air temperature.",
      },
    },
  },
  // ══ Belgium — whole-country wind ranking (country "BE") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-belgium", kind: "storm", country: "BE", wholeCountry: true, regionSlug: "belgium", regionEn: "Belgium", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Belgium — Live Wind Speeds",
        label: "Belgium",
        metaTitle: "Storms in Belgium — where the wind is strongest now",
        metaDesc: "Wind in Belgium as measurement rather than forecast: the current speed in every ranked city, ordered strongest to calmest, with an hourly refresh.",
        lead: (d) => d.city
          ? `Listed in order of wind speed, Belgium's ${d.count} cities begin with ${d.city} at ${round(d.value!)} km/h. The hardest blows arrive with depressions sliding down the southern North Sea; the wind then runs inland up the Scheldt, and the bare High Fens plateau has nothing to break it. Every hour the list is built again.`
          : "This ranking waits on the first wind measurements. Once they come through, Ostend, Bruges, Ghent and Brussels take their places by wind speed, with the exposed North Sea coast usually ahead of the sheltered interior.",
      },
    },
  },
  // ══ Belgium — whole-country pollen ranking (country "BE") ═════════════════════════════════════════════════════════════
  {
    slug: "pollen-belgium", kind: "pollen", country: "BE", wholeCountry: true, regionSlug: "belgium", regionEn: "Belgium", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Belgium — Live Count Ranking",
        label: "Belgium",
        metaTitle: "Pollen in Belgium — the highest counts city by city",
        metaDesc: "For hay fever sufferers in Belgium: live pollen loads city by city, showing whether the birch or grass season is peaking and where, updated hourly.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} grains/m³, ${d.city} carries Belgium's heaviest pollen load right now. Birch and grass are the usual culprits, drifting off the Condroz farmland and the Sambre valley meadows before the Ardennes forests add their own. Counts for all ${d.count} cities are recalculated each hour.`
          : "Is the pollen worse in the cities or out over the fields? As soon as the first counts come through, Namur, Charleroi, Mons, Leuven and others will be ranked from the heaviest load down.",
      },
    },
  },
  // ══ Hungary — whole-country heat ranking (country "HU") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-hungary", kind: "heat", country: "HU", wholeCountry: true, regionSlug: "hungary", regionEn: "Hungary", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Hungary — Live Heat Ranking",
        label: "Hungary",
        metaTitle: "Heatwave in Hungary — the hottest towns on the plain",
        metaDesc: "Tracking the puszta heat: a live ranking of Hungary's biggest cities by current air temperature, useful for anyone working outdoors, sorted afresh every hour.",
        lead: (d) => d.city
          ? `As things stand, the top reading anywhere in Hungary is ${d.city}'s ${round(d.value!)} °C. Summer on the Great Plain works like this: the puszta bakes from the Tisza valley across the Kiskunság sands to the Hortobágy, with little shade and less breeze. This ranking of the country's ${d.count} hottest cities is redrawn hour by hour.`
          : "Szeged, Kecskemét, Szolnok, Debrecen — the plain's big towns all lay claim to Hungary's hottest afternoons. This ranking will settle it by air temperature as soon as the first values come in.",
      },
    },
  },
  // ══ Hungary — whole-country wind ranking (country "HU") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-hungary", kind: "storm", country: "HU", wholeCountry: true, regionSlug: "hungary", regionEn: "Hungary", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Hungary — Live Wind Ranking",
        label: "Hungary",
        metaTitle: "Storms in Hungary — the windiest cities hour by hour",
        metaDesc: "Where the wind bites hardest in Hungary: every major city ranked by current wind speed, from the Mátra ridges to the Danube, reordered each hour.",
        lead: (d) => d.city
          ? `${round(d.value!)} km/h at ${d.city} — nowhere in Hungary is windier this hour. The north-westerlies pour through the Danube gap onto the Kisalföld, and Lake Balaton's storm-warning lamps go on when squall lines cross the Bakony. All ${d.count} cities are checked and re-ranked every hour.`
          : "Empty for now: the anemometers have not reported. Once they do, Győr, Sopron, Siófok, Budapest and others line up by wind speed, and the flat north-west of the country usually takes the top places.",
      },
    },
  },
  // ══ Slovakia — whole-country heat ranking (country "SK") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-slovakia", kind: "heat", country: "SK", wholeCountry: true, regionSlug: "slovakia", regionEn: "Slovakia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Slovakia — Live Temperatures",
        label: "Slovakia",
        metaTitle: "Heatwave in Slovakia — where the heat peaks today",
        metaDesc: "Live temperatures for Slovakia's largest cities, from the Žitný ostrov and the Váh valley to the Hornád basin, with the order refreshed on the hour.",
        lead: (d) => d.city
          ? `Slovakia's heat ranking opens with ${d.city} and a reading of ${round(d.value!)} °C. The Danubian Lowland around Hurbanovo and Komárno usually warms first, with the Eastern Slovak Lowland near the Bodrog close behind. Air temperature alone decides the order of the ${d.count} Slovak cities below, and it is settled again every hour.`
          : "Heat in Slovakia belongs to the south: the Podunajská plain in the west, the Zemplín flats in the east. Once the hour's first values are published, Nitra, Nové Zámky, Trnava, Michalovce and Bratislava are ranked from the hottest down.",
      },
    },
  },
  // ══ Slovakia — whole-country fresh-snow ranking (country "SK") ════════════════════════════════════════════════════════
  {
    slug: "snow-slovakia", kind: "snow", country: "SK", wholeCountry: true, regionSlug: "slovakia", regionEn: "Slovakia", inSitemap: true,
    copy: {
      en: {
        title: "Fresh Snow in Slovakia — Live Ranking",
        label: "Slovakia",
        metaTitle: "Snow in Slovakia — which towns are due the most",
        metaDesc: "A seven-day fresh-snow outlook for Slovakia, from the High Tatras and Orava down to the Spiš and Liptov towns, with totals recalculated each hour.",
        lead: (d) => d.city
          ? `The week ahead brings ${d.city} the country's deepest fresh fall: ${round(d.value!)} cm. Northerly flow piles snow into the Malá Fatra and the Low Tatras before the Hron valley sees its share. This seven-day outlook ranks Slovakia's ${d.count} snowiest cities, with the order worked out again every hour.`
          : "No snow has been logged yet for the week ahead. Once the outlook fills in, this table puts Poprad, Ružomberok, Banská Bystrica, Žilina and Martin in order of the fresh snow due over the next seven days.",
      },
    },
  },
  // ══ Bulgaria — whole-country heat ranking (country "BG") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-bulgaria", kind: "heat", country: "BG", wholeCountry: true, regionSlug: "bulgaria", regionEn: "Bulgaria", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Bulgaria — Live Heat Ranking",
        label: "Bulgaria",
        metaTitle: "Bulgaria heat ranking — where the country is hottest",
        metaDesc: "Bulgaria's live heat ranking: which cities run hottest, from the Danubian Plain to the valleys south of Stara Planina, sorted afresh every hour.",
        lead: (d) => d.city
          ? `Across Bulgaria the heat tops out in ${d.city} — ${round(d.value!)} °C. The deepest heat usually pools along the Maritsa in the Upper Thracian Lowland and in the sheltered south-west near Sandanski, where Mediterranean air works up the Struma valley; the country's ${d.count} hottest cities follow, with hourly updates.`
          : "Bulgarian heat is rarely spread evenly: the plains bake while the mountain towns hold back. When the first measurements come in, this ranking will order Plovdiv, Stara Zagora, Ruse, Haskovo and Sofia by temperature.",
      },
    },
  },
  // ══ Bulgaria — whole-country sea-temperature ranking (country "BG") ═══════════════════════════════════════════════════
  {
    slug: "sea-temperature-bulgaria", kind: "sea", country: "BG", wholeCountry: true, regionSlug: "bulgaria", regionEn: "Bulgaria", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Bulgaria — Live Ranking",
        label: "Bulgaria",
        metaTitle: "Black Sea bathing temperatures — Bulgaria's coast live",
        metaDesc: "Sea temperatures for Bulgaria's Black Sea resorts, from Balchik in the north to Sozopol and the Strandzha shore, ranked warmest first with hourly readings.",
        lead: (d) => d.city
          ? `Sea temperatures on Bulgaria's coast are highest at ${d.city} today: ${round(d.value!)} °C. From the sheltered bays below Cape Kaliakra to the long strands of the Burgas Gulf, this live ranking covers the country's ${d.count} coastal cities and their bathing water, updated hour by hour.`
          : "Black Sea bathing water warms slowly through spring and holds its heat into September. The moment readings are in, this page sorts Varna, Burgas, Nesebar, Pomorie and Primorsko by sea temperature.",
      },
    },
  },
  // ══ Serbia — whole-country heat ranking (country "RS") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-serbia", kind: "heat", country: "RS", wholeCountry: true, regionSlug: "serbia", regionEn: "Serbia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Serbia — Live Temperatures",
        label: "Serbia",
        metaTitle: "Heatwave in Serbia — the hottest cities, live",
        metaDesc: "A heat page for farmers, drivers and anyone working outdoors in Serbia: cities ordered by air temperature, hottest first, with the list rebuilt every hour.",
        lead: (d) => d.city
          ? `${d.city} is Serbia's hottest city this hour, at ${round(d.value!)} °C. The Pannonian plain of Vojvodina warms first, and the sheltered Velika Morava valley holds that heat well into the evening, so the two usually trade the lead. All ${d.count} cities are ranked by current air temperature, updated hourly.`
          : "Does Serbia's heat settle over the Banat plain or along the Danube corridor today? The moment the first readings arrive, this live ranking will sort Novi Sad, Zrenjanin, Smederevo, Kragujevac and Niš by temperature.",
      },
    },
  },
  // ══ Serbia — whole-country air-quality ranking (country "RS") ═════════════════════════════════════════════════════════
  {
    slug: "air-quality-serbia", kind: "aqi", country: "RS", wholeCountry: true, regionSlug: "serbia", regionEn: "Serbia", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Serbia — Live AQI Ranking",
        label: "Serbia",
        metaTitle: "Air quality in Serbia — the most polluted cities live",
        metaDesc: "Serbia's smog in ranking form: coal and wood heating, valley inversions and the Kolubara lignite belt push the US AQI highest here, re-sorted every hour.",
        lead: (d) => d.city
          ? `The dirtiest air in Serbia right now hangs over ${d.city}, at a US AQI of ${round(d.value!)}. Household stoves, traffic through Belgrade and the power plants of the Kolubara basin all feed the haze, and on still winter nights the Timok and Zapadna Morava valleys keep it close to the ground. The ${d.count} cities below are re-ranked hourly.`
          : "Belgrade, Valjevo, Užice, Bor and Pančevo take turns at the head of Serbia's pollution table, above all on windless nights in the heating season. Once the first measurements land, this page orders them by US AQI.",
      },
    },
  },
  // ══ Slovenia — whole-country heat ranking (country "SI") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-slovenia", kind: "heat", country: "SI", wholeCountry: true, regionSlug: "slovenia", regionEn: "Slovenia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Slovenia — Hottest Cities Live",
        label: "Slovenia",
        metaTitle: "How hot is Slovenia right now — the live city ranking",
        metaDesc: "Slovenia's heat, city by city: the Prekmurje plain and the lower Sava usually run hottest, the Alpine valleys least, and the list is re-ranked once an hour.",
        lead: (d) => d.city
          ? `Slovenia's heat is peaking in ${d.city} at ${round(d.value!)} °C. The Pannonian edge around the Mura and the Drava heats up first, and the low-lying Bela krajina basin in the south-east is rarely far behind; the table below covers Slovenia's ${d.count} hottest towns, and the order is redrawn every hour.`
          : "In summer the Pannonian east of Slovenia usually outdoes the Alpine north-west by several degrees. With the first readings in, the list sorts Murska Sobota, Ptuj, Novo mesto, Maribor and Ljubljana by temperature.",
      },
    },
  },
  // ══ Slovenia — whole-country fresh-snow ranking (country "SI") ════════════════════════════════════════════════════════
  {
    slug: "snow-slovenia", kind: "snow", country: "SI", wholeCountry: true, regionSlug: "slovenia", regionEn: "Slovenia", inSitemap: true,
    copy: {
      en: {
        title: "Snowfall in Slovenia — Live Snow Ranking",
        label: "Slovenia",
        metaTitle: "Snow outlook for Slovenia — seven days, sorted live",
        metaDesc: "Fresh snow expected across Slovenia over the next week, from the Karavanke and Pohorje to the Notranjska uplands, with the ranking updated every hour.",
        lead: (d) => d.city
          ? `${round(d.value!)} cm of fresh snow is forecast for ${d.city} over the coming seven days, more than anywhere else in Slovenia. Moist Adriatic air banks against the Julian Alps and the Kamnik–Savinja range, while the burja scours the Karst rim; the ${d.count} snowiest towns are listed below, and the list refreshes each hour.`
          : "How much snow falls here is decided by altitude: valley towns can stay clear while the ridges above them fill in. The ranking fills as forecasts arrive, putting Jesenice, Kranj, Škofja Loka, Velenje and Celje in order of expected snowfall.",
      },
    },
  },
  // ══ Lithuania — whole-country cold ranking (country "LT") ═════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-lithuania", kind: "cold", country: "LT", wholeCountry: true, regionSlug: "lithuania", regionEn: "Lithuania", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Lithuania — Live Temperatures",
        label: "Lithuania",
        metaTitle: "Cold snap in Lithuania — the coldest cities, live",
        metaDesc: "Live cold ranking for Lithuania: a plain look at which city holds the lowest reading, and how far inland frost sits below the shore, refreshed each hour.",
        lead: (d) => d.city
          ? `Cold runs deepest in ${d.city} just now: ${round(d.value!)} °C. Frost gathers first in the sheltered hollows of Dzūkija and along the middle Nemunas, where clear nights drain the warmth away, while the Curonian Spit and the western shore usually stay a few degrees milder. All ${d.count} cities are listed, and the table is rebuilt hourly.`
          : "Inland Lithuania or the Baltic shore — where is the cold sharpest at this hour? As soon as the first readings land, this live ranking sorts Vilnius, Kaunas, Utena, Alytus and Klaipėda from the lowest temperature up.",
      },
    },
  },
  // ══ Latvia — whole-country cold ranking (country "LV") ════════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-latvia", kind: "cold", country: "LV", wholeCountry: true, regionSlug: "latvia", regionEn: "Latvia", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Latvia — Live Cold Ranking",
        label: "Latvia",
        metaTitle: "Where Latvia is coldest right now — live city ranking",
        metaDesc: "Built for anyone following a Latvian cold spell: a live table of the lowest urban readings in the country, re-sorted every hour as new observations arrive.",
        lead: (d) => d.city
          ? `In ${d.city} the mercury sits at ${round(d.value!)} °C, first on Latvia's cold table. The lowest readings tend to gather in the lake country of Latgale and along the Gauja valley, where still air settles overnight, while the open Baltic Sea keeps the Kurzeme coast milder. The full list of ${d.count} cities is updated at the top of every hour.`
          : "Latvia's cold usually bites hardest well away from the sea — but where exactly, this hour? Once observations arrive, this ranking lines up Daugavpils, Rēzekne, Valmiera, Riga and Liepāja from coldest upward.",
      },
    },
  },
  // ══ Estonia — whole-country cold ranking (country "EE") ═══════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-estonia", kind: "cold", country: "EE", wholeCountry: true, regionSlug: "estonia", regionEn: "Estonia", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Estonia — Live City Ranking",
        label: "Estonia",
        metaTitle: "Estonia cold snap — live ranking of the coldest cities",
        metaDesc: "Haanja heights first, island coasts last: this page sets Estonia's cities side by side on current temperature and names the coldest, with hourly updates.",
        lead: (d) => d.city
          ? `No place in Estonia is colder right now than ${d.city}, where the air stands at ${round(d.value!)} °C. Frost pools in the inland hollows around Jõgeva and on the Haanja heights of the south-east, while Lake Peipus and the open sea slow the fall on either flank. ${d.count} cities are ranked, and the order is redrawn each hour.`
          : "Estonia's lowest readings can turn up deep on the mainland or, less often, out on the islands. As soon as measurements come in, this ranking sorts Tartu, Narva, Võru, Kuressaare and Tallinn, coldest first.",
      },
    },
  },
  // ══ Bosnia and Herzegovina — whole-country air-quality ranking (country "BA") ═════════════════════════════════════════
  {
    slug: "air-quality-bosnia-herzegovina", kind: "aqi", country: "BA", wholeCountry: true, regionSlug: "bosnia-and-herzegovina", regionEn: "Bosnia and Herzegovina", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Bosnia and Herzegovina — Live AQI",
        label: "Bosnia and Herzegovina",
        metaTitle: "Air quality in Bosnia and Herzegovina — worst air live",
        metaDesc: "A live US AQI ranking for Bosnia and Herzegovina, where winter inversions in the Bosna and Miljacka valleys decide which town breathes worst, hour by hour.",
        lead: (d) => d.city
          ? `Bosnia and Herzegovina's worst air this hour is in ${d.city} — a US AQI of ${round(d.value!)}. Cold air pools in the country's narrow valleys and caps them for days, trapping smoke from wood and coal stoves, the Tuzla and Kakanj power plants and steelworks traffic underneath. This table lists ${d.count} cities and is rebuilt on the hour.`
          : "The Sarajevo inversion is the country's best-known air trap, yet Zenica, Kakanj, Lukavac and Tuzla often measure worse. As soon as sensors report, this page ranks them by US AQI, dirtiest air at the top.",
      },
    },
  },
  // ══ Bosnia and Herzegovina — whole-country heat ranking (country "BA") ════════════════════════════════════════════════
  {
    slug: "heatwave-bosnia-herzegovina", kind: "heat", country: "BA", wholeCountry: true, regionSlug: "bosnia-and-herzegovina", regionEn: "Bosnia and Herzegovina", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Bosnia and Herzegovina — Live Heat",
        label: "Bosnia and Herzegovina",
        metaTitle: "Heat in Bosnia and Herzegovina — the hottest towns now",
        metaDesc: "Live temperature ranking for Bosnia and Herzegovina, from the Neretva valley and the Herzegovinian karst to the Sava lowland in the north, recalculated hourly.",
        lead: (d) => d.city
          ? `Right now ${d.city} is out in front of Bosnia and Herzegovina's heat ranking at ${round(d.value!)} °C. Herzegovina takes the brunt of it: the Neretva valley and the bare karst around it absorb the sun all day, and the jugo carries warm Adriatic air inland. ${d.count} towns are listed here, in a new order each hour.`
          : "Mostar and Čapljina, low in the Neretva valley, are the usual front-runners, with Trebinje, Bijeljina and Banja Luka close behind. Once readings come in, this live ranking sorts the country's towns by temperature.",
      },
    },
  },
  // ══ Cyprus — whole-country heat ranking (country "CY") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-cyprus", kind: "heat", country: "CY", wholeCountry: true, regionSlug: "cyprus", regionEn: "Cyprus", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Cyprus — Live Temperatures",
        label: "Cyprus",
        metaTitle: "Heatwave in Cyprus — the hottest towns ranked live",
        metaDesc: "Which Cypriot towns get relief from the afternoon sea breeze and which sit out the heat without it — live temperatures, hottest first, with an hourly re-sort.",
        lead: (d) => d.city
          ? `Cyprus reaches ${round(d.value!)} °C in ${d.city} this hour, the highest reading on the island. Heat banks up on the Mesaoria plain around Nicosia, hemmed in by the Troodos massif and the Kyrenia range, and slackens only where the shore lets sea air through; the ranking covers ${d.count} towns, with a fresh sort published every hour.`
          : "The table stays empty until the first temperatures are published. After that, Nicosia, Strovolos, Lakatamia and Aradippou are ordered hottest first, and the inland municipalities usually outrank anywhere on the coast.",
      },
    },
  },
  // ══ Cyprus — whole-country sea-temperature ranking (country "CY") ═════════════════════════════════════════════════════
  {
    slug: "sea-temperature-cyprus", kind: "sea", country: "CY", wholeCountry: true, regionSlug: "cyprus", regionEn: "Cyprus", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Cyprus — Live Ranking",
        label: "Cyprus",
        metaTitle: "Sea Temperature in Cyprus — the warmest bathing water live",
        metaDesc: "Live sea-surface ranking for Cyprus: how warm the Mediterranean is at each resort, from the southern shore to the western bays, with a fresh sort every hour.",
        lead: (d) => d.city
          ? `The Mediterranean is warmest off ${d.city} at ${round(d.value!)} °C. Bathing water along the sheltered southern shore tends to hold its heat longest, while the northerly meltemi can churn the exposed bays towards Chrysochou; ${d.count} coastal towns are ranked here, re-sorted every hour.`
          : "How warm is the Mediterranean around Cyprus today — the southern resorts or the western bays? Once the first readings come in, this ranking places Limassol, Larnaca, Ayia Napa, Protaras and Paphos in order of sea temperature.",
      },
    },
  },
  // ══ Albania — whole-country heat ranking (country "AL") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-albania", kind: "heat", country: "AL", wholeCountry: true, regionSlug: "albania", regionEn: "Albania", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Albania — Live Temperature Ranking",
        label: "Albania",
        metaTitle: "Heatwave in Albania — city temperatures, hottest first",
        metaDesc: "How far the Adriatic lowlands outrun the Korçë plateau on a hot Albanian day: every city ordered by its latest reading, re-ranked as each hour's data lands.",
        lead: (d) => d.city
          ? `Heat is most intense in ${d.city} this hour — ${round(d.value!)} °C, the highest reading anywhere in Albania. It concentrates in the western river valleys, the lower Vjosa and the Osum around Berat, while the Dibra highlands and the Albanian Alps stay well behind. ${d.count} cities appear below, the list rewritten every hour.`
          : "Which corner of Albania bakes hardest — the Myzeqe lowlands or the Elbasan basin along the Shkumbin? When the first values arrive, this ranking sorts Tirana, Durrës, Fier, Elbasan and Shkodër by temperature.",
      },
    },
  },
  // ══ North Macedonia — whole-country air-quality ranking (country "MK") ════════════════════════════════════════════════
  {
    slug: "air-quality-north-macedonia", kind: "aqi", country: "MK", wholeCountry: true, regionSlug: "north-macedonia", regionEn: "North Macedonia", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in North Macedonia — Live AQI",
        label: "North Macedonia",
        metaTitle: "Air quality in North Macedonia — the worst air, live",
        metaDesc: "Wood stoves, an ageing car fleet and lignite burning shape North Macedonia's winter air: this page ranks the country's cities by US AQI, redone each hour.",
        lead: (d) => d.city
          ? `Where the mountains close in, the air stops moving: ${d.city} now reads a US AQI of ${round(d.value!)}, the highest in North Macedonia. The Skopje basin, the Polog valley at Tetovo and the Pelagonia plain all work as bowls, holding a still winter day's smoke in place. ${d.count} cities are compared here, and every new hour resets the order.`
          : "Between November and February, Tetovo, Skopje, Bitola, Kičevo and Kumanovo trade places at the top of the country's smog table. When the first readings arrive, this page will order them by US AQI.",
      },
    },
  },
  // ══ North Macedonia — whole-country heat ranking (country "MK") ═══════════════════════════════════════════════════════
  {
    slug: "heatwave-north-macedonia", kind: "heat", country: "MK", wholeCountry: true, regionSlug: "north-macedonia", regionEn: "North Macedonia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in North Macedonia — Live Heat Ranking",
        label: "North Macedonia",
        metaTitle: "Heatwave in North Macedonia — hottest towns, live",
        metaDesc: "Where North Macedonia's heat peaks — the Vardar corridor near the Greek border or the Strumica basin — set out as a live temperature list refreshed each hour.",
        lead: (d) => d.city
          ? `Heat gathers first in the Vardar corridor, and today ${d.city} leads it at ${round(d.value!)} °C. Warm Aegean air pushes up the valley past Gevgelija and Demir Kapija and spills into the Strumica basin, while the Šar range and the shores of Lake Ohrid stay noticeably cooler. The country's ${d.count} hottest towns are listed here, hour by hour.`
          : "The lowlands of the lower Vardar and the Strumica basin are where the country bakes: expect Gevgelija, Valandovo, Demir Kapija, Kavadarci and Veles near the top once the live ranking has readings to sort.",
      },
    },
  },
  // ══ Belarus — whole-country cold ranking (country "BY") ═══════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-belarus", kind: "cold", country: "BY", wholeCountry: true, regionSlug: "belarus", regionEn: "Belarus", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Belarus — Coldest Cities Live",
        label: "Belarus",
        metaTitle: "Cold snap in Belarus — live temperature ranking",
        metaDesc: "Belarus has no coast to soften a cold spell: this live table ranks its cities by current temperature, coldest at the top, and is kept current hour by hour.",
        lead: (d) => d.city
          ? `Belarus is coldest in ${d.city} at present — ${round(d.value!)} °C. Deep in the continental interior, the country chills from the northern lakelands down the Dnieper basin to the Pripyat marshes of Polesia, and the Belarusian Ridge lifts the centre higher and colder still. ${d.count} cities are ranked, and every hour brings a fresh sort.`
          : "Which Belarusian city is holding the country's lowest reading this hour? Once the first observations come through, this table ranks Minsk, Vitebsk, Gomel, Mogilev and Brest, with the deepest reading at the top.",
      },
    },
  },
  // ══ Moldova — whole-country heat ranking (country "MD") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-moldova", kind: "heat", country: "MD", wholeCountry: true, regionSlug: "moldova", regionEn: "Moldova", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Moldova — Live Heat Ranking",
        label: "Moldova",
        metaTitle: "Heatwave in Moldova — town-by-town temperatures live",
        metaDesc: "Moldova's towns ranked by live air temperature, hottest first: one to check before a day in the vineyards and fields of the Prut valley, compiled afresh hourly.",
        lead: (d) => d.city
          ? `Moldova's highest temperature this hour, ${round(d.value!)} °C, belongs to ${d.city}. The Bugeac steppe in the far south dries out and heats up first, with the lower Nistru close behind, so the north holds the milder end of the scale. The ${d.count} towns below are sorted by their latest reading, the standings changing with every hourly update.`
          : "Wooded Codri country in the middle of Moldova runs a degree or two behind the open farmland around it, so Chișinău seldom leads. When readings begin arriving, Bălți, Cahul, Comrat and Soroca join it in temperature order.",
      },
    },
  },
  // ══ South Korea — whole-country heat ranking (country "KR") ═══════════════════════════════════════════════════════════
  {
    slug: "heatwave-south-korea", kind: "heat", country: "KR", wholeCountry: true, regionSlug: "south-korea", regionEn: "South Korea", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in South Korea — Live Temperatures",
        label: "South Korea",
        metaTitle: "Heatwave in South Korea — the hottest cities live",
        metaDesc: "Live temperature ranking for South Korea, where the fiercest heat sits in the inland Daegu basin rather than on the coast, updated hour by hour.",
        lead: (d) => d.city
          ? `${d.city} tops South Korea's heat ranking at ${round(d.value!)} °C. Heat builds up in the enclosed Daegu basin and the Nakdong valleys of Yeongnam long before it reaches the open coast, and this live ranking lists the country's ${d.count} hottest cities, re-sorted every hour.`
          : "Where does South Korea's heat bite hardest — the Daegu basin or the industrial south-east? Once readings arrive, this live ranking sorts Daegu, Gumi, Changwon, Ulsan and more by air temperature.",
      },
    },
  },
  // ══ South Korea — whole-country air-quality ranking (country "KR") ════════════════════════════════════════════════════
  {
    slug: "air-quality-south-korea", kind: "aqi", country: "KR", wholeCountry: true, regionSlug: "south-korea", regionEn: "South Korea", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in South Korea — Live AQI Ranking",
        label: "South Korea",
        metaTitle: "Air quality in South Korea — worst fine dust right now",
        metaDesc: "For anyone checking the air before heading out in South Korea: a US AQI ranking led by yellow dust and transboundary fine dust, a fresh ranking every hour.",
        lead: (d) => d.city
          ? `At a US AQI of ${round(d.value!)}, no city in South Korea is breathing worse air than ${d.city}. Spring yellow dust off the Gobi and fine dust carried in over the Yellow Sea coast land here first, and the ${d.count} cities with the worst air are refreshed each hour.`
          : "Is the air worse in the capital region or along the Yellow Sea coast today? As soon as readings arrive, this live ranking sorts Seoul, Incheon, Suwon, Pyeongtaek and more by US AQI.",
      },
    },
  },
  // ══ South Korea — whole-country mugginess ranking (country "KR") ══════════════════════════════════════════════════════
  {
    slug: "mugginess-south-korea", kind: "mugginess", country: "KR", wholeCountry: true, regionSlug: "south-korea", regionEn: "South Korea", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in South Korea — Live Dew Point Ranking",
        label: "South Korea",
        metaTitle: "Mugginess in South Korea — where the air feels heaviest",
        metaDesc: "A dew point ranking for the jangma weeks, when the southern coast and Jeju stop cooling off at night and the sea air turns heavy — reordered hourly.",
        lead: (d) => d.city
          ? `South Korea's mugginess is peaking in ${d.city}, with a dew point of ${round(d.value!)} °C. While the jangma front stalls over the southern coast, warm sea air keeps the nights close from Jeju to the South Sea, and this live ranking sorts the ${d.count} most oppressive cities, with hourly updates.`
          : "During jangma the nights barely cool along the south coast. Once readings come in, this live ranking sorts Busan, Yeosu, Mokpo, Jeju and more by dew point, putting the heaviest air at the top.",
      },
    },
  },
  // ══ South Korea — whole-country cold ranking (country "KR") ═══════════════════════════════════════════════════════════
  {
    slug: "cold-snap-south-korea", kind: "cold", country: "KR", wholeCountry: true, regionSlug: "south-korea", regionEn: "South Korea", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in South Korea — Live Temperature Ranking",
        label: "South Korea",
        metaTitle: "Cold snap in South Korea — the coldest cities right now",
        metaDesc: "Track the Siberian high as it spills over the northern inland and the Taebaek range: South Korea's coldest cities by air temperature, rebuilt each hour.",
        lead: (d) => d.city
          ? `Right now nowhere in South Korea is colder than ${d.city}, at ${round(d.value!)} °C. Winter arrives here in the samhan sa-on rhythm of roughly three cold days and four milder ones, and on the sharpest nights the air pools in the Taebaek valleys of Gangwon; the ${d.count} cities listed here swap places as each hour's readings land.`
          : "How far south has the Siberian air pushed today? When readings start arriving, this live ranking sorts Chuncheon, Wonju, Uijeongbu, Paju and more by temperature, coldest first.",
      },
    },
  },
  // ══ Vietnam — whole-country heat ranking (country "VN") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-vietnam", kind: "heat", country: "VN", wholeCountry: true, regionSlug: "vietnam", regionEn: "Vietnam", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Vietnam — Live Temperatures",
        label: "Vietnam",
        metaTitle: "Heatwave in Vietnam — the hottest cities right now",
        metaDesc: "Live heat ranking for Vietnam: which cities run hottest when the gió Lào reaches the north-central provinces and the Red River delta, a new order every hour.",
        lead: (d) => d.city
          ? `The gió Lào reaches the north-central provinces first — a Lao wind that comes over the hills stripped of its rain — and from there the heat pushes north into the Red River delta. ${d.city} is bearing the worst of it at ${round(d.value!)} °C, first among the ${d.count} hottest cities here, an order that shifts with every hourly reading.`
          : "The Red River delta and the north-central coast rarely peak together. As soon as the first temperature readings land, this live ranking orders Hanoi, Hải Phòng, Thanh Hóa, Vinh and more, hottest city first.",
      },
    },
  },
  // ══ Vietnam — whole-country rain ranking (country "VN") ═══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-vietnam", kind: "rain", country: "VN", wholeCountry: true, regionSlug: "vietnam", regionEn: "Vietnam", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Vietnam — Live Rain Ranking",
        label: "Vietnam",
        metaTitle: "Heavy rain in Vietnam — live rainfall city by city",
        metaDesc: "Nowcast rain ranking for Vietnam, for anyone watching the central coast, where cloud banked against the Trường Sơn wrings out the country's heaviest falls.",
        lead: (d) => d.city
          ? `Rain is falling hardest in ${d.city}, where the nowcast expects ${round(d.value!)} mm over the next couple of hours. Along the central coast, cloud banked against the Trường Sơn and funnelled through the Hải Vân pass can flood streets within the hour, so these ${d.count} cities are refreshed each hour.`
          : "Is the heaviest rain sitting over the Hải Vân pass, or further south along the coast? Once nowcast readings arrive, this live board ranks Huế, Đà Nẵng, Quy Nhơn, Nha Trang and more by the rain due over the next couple of hours.",
      },
    },
  },
  // ══ Vietnam — whole-country mugginess ranking (country "VN") ══════════════════════════════════════════════════════════
  {
    slug: "mugginess-vietnam", kind: "mugginess", country: "VN", wholeCountry: true, regionSlug: "vietnam", regionEn: "Vietnam", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in Vietnam — Live Dew Point Ranking",
        label: "Vietnam",
        metaTitle: "Mugginess in Vietnam — live dew points across the south",
        metaDesc: "Dew point ranking for Vietnam: the Mekong delta and the coast facing the Gulf of Thailand usually hold the heaviest air, and this page shows where it sits.",
        lead: (d) => d.city
          ? `Nowhere in Vietnam feels heavier than ${d.city} right now, with a dew point of ${round(d.value!)} °C. Once the south-west monsoon carries Gulf of Thailand air over the Mekong delta, anything past 24 °C reads as oppressive rather than merely warm, so this ranking of ${d.count} cities comes with hourly updates.`
          : "How thick is the air over the Mekong delta this afternoon? When the first dew point readings come in, this live ranking places Ho Chi Minh City, Biên Hòa, Cần Thơ, Cà Mau and more in order of how oppressive the air feels.",
      },
    },
  },
  // ══ Malaysia — whole-country rain ranking (country "MY") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-malaysia", kind: "rain", country: "MY", wholeCountry: true, regionSlug: "malaysia", regionEn: "Malaysia", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Malaysia — Live Rainfall Ranking",
        label: "Malaysia",
        metaTitle: "Heavy rain in Malaysia — the wettest cities right now",
        metaDesc: "Live rainfall ranking for Malaysia, for anyone watching the tengkujuh downpours on the east coast or the afternoon storms over Sarawak, re-sorted every hour.",
        lead: (d) => d.city
          ? `No city in Malaysia is wetter right now than ${d.city}, with ${round(d.value!)} mm expected in the nowcast window. From the Kelantan coast in the grip of the north-east monsoon to the river towns of Sarawak, this live ranking orders the country's ${d.count} wettest cities, refreshed each hour.`
          : "Which side of the country is taking the rain at this moment — the tengkujuh-soaked east coast, or the far shore of the South China Sea? As soon as readings land, this ranking will sort Kuantan, Kota Bharu, Kuching, Sandakan and more by rainfall.",
      },
    },
  },
  // ══ Malaysia — whole-country air-quality ranking (country "MY") ═══════════════════════════════════════════════════════
  {
    slug: "air-quality-malaysia", kind: "aqi", country: "MY", wholeCountry: true, regionSlug: "malaysia", regionEn: "Malaysia", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Malaysia — Live AQI Ranking",
        label: "Malaysia",
        metaTitle: "Air quality in Malaysia — the worst air, hour by hour",
        metaDesc: "A live US AQI ranking of Malaysian cities for asthma sufferers, parents and anyone weighing up outdoor plans once the haze season sets in, updated every hour.",
        lead: (d) => d.city
          ? `${d.city} tops Malaysia's air quality ranking with a US AQI of ${round(d.value!)}. Smoke from peat and forest fires, carried in on the south-west monsoon, can sit over the Klang Valley for days at a time, and this live table lists the ${d.count} cities with the worst air, the order refreshed on the hour.`
          : "Where is Malaysia's air worst today — the industrial west coast, or the towns of northern Borneo? Once the first readings arrive, this live table will rank Kuala Lumpur, Petaling Jaya, Melaka, Miri and more by US AQI.",
      },
    },
  },
  // ══ Malaysia — whole-country heat ranking (country "MY") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-malaysia", kind: "heat", country: "MY", wholeCountry: true, regionSlug: "malaysia", regionEn: "Malaysia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Malaysia — Live Temperatures",
        label: "Malaysia",
        metaTitle: "Heat in Malaysia — the hottest cities, ranked live",
        metaDesc: "Malaysia's heat tops out in the early afternoon and usually breaks under a thunderstorm — this hourly ranking shows which city is highest before the rain.",
        lead: (d) => d.city
          ? `The inter-monsoon lull has ${d.city} sitting at ${round(d.value!)} °C, the highest reading anywhere in Malaysia this hour. With the winds slack between the two monsoons, heat banks up over the Kedah plain and along the Perak valleys well ahead of the coast; these ${d.count} cities take a new sort each hour.`
          : "Where does Malaysia's heat peak between the monsoons — on the northern plains, or in the inland river towns? Once readings arrive, this live ranking will sort Alor Setar, Ipoh, Johor Bahru, Sibu and more by temperature.",
      },
    },
  },
  // ══ Singapore — whole-country mugginess ranking (country "SG") ════════════════════════════════════════════════════════
  {
    slug: "mugginess-singapore", kind: "mugginess", country: "SG", wholeCountry: true, regionSlug: "singapore", regionEn: "Singapore", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in Singapore — Live Dew Point",
        label: "Singapore",
        metaTitle: "Mugginess in Singapore — which towns feel worst now",
        metaDesc: "Singapore's dew point barely dips after dark, so midnight can feel as close as mid-afternoon — this page ranks the island's towns by it, redone each hour.",
        lead: (d) => d.city
          ? `The straits do the work here: warm water in the Johor Strait to the north and the Singapore Strait to the south keeps the air loaded whatever the season, and this hour ${d.city} feels heaviest of all, at a dew point of ${round(d.value!)} °C — all ${d.count} towns and planning areas ranked again each hour.`
          : "Even on an island this small, one town always sits heavier than the rest. The moment dew point readings begin arriving, Woodlands, Yishun, Tampines, Jurong West and more take their places here, muggiest first.",
      },
    },
  },
  // ══ Singapore — whole-country rain ranking (country "SG") ═════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-singapore", kind: "rain", country: "SG", wholeCountry: true, regionSlug: "singapore", regionEn: "Singapore", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Singapore — Live Rain Ranking",
        label: "Singapore",
        metaTitle: "Heavy rain in Singapore — the wettest towns live",
        metaDesc: "Live rainfall nowcast for Singapore's towns: a quick check on which estates are catching the squall while the rest of the island stays dry, refreshed hourly.",
        lead: (d) => d.city
          ? `Singapore's rain is falling hardest over ${d.city}, at ${round(d.value!)} mm in the nowcast window. A pre-dawn Sumatra squall off the Malacca Strait can soak one estate and leave the next untouched, so every one of the ${d.count} towns here is listed in order, updated every hour.`
          : "Rain here falls in patches: the central catchment can be under a downpour while the eastern estates stay dry. Once the nowcast delivers its first readings, this ranking sorts Bukit Timah, Ang Mo Kio, Clementi, Changi and more by rainfall.",
      },
    },
  },
  // ══ Taiwan — whole-country heat ranking (country "TW") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-taiwan", kind: "heat", country: "TW", wholeCountry: true, regionSlug: "taiwan", regionEn: "Taiwan", inSitemap: true,
    copy: {
      en: {
        title: "Extreme Heat in Taiwan — Live City Ranking",
        label: "Taiwan",
        metaTitle: "Taiwan heatwave — the island's hottest cities live",
        metaDesc: "Live temperature ranking for Taiwan, from the heat trapped in the Taipei basin to the föhn winds that spill down the lee of the Central Mountain Range.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} °C, ${d.city} is the hottest city in Taiwan at this hour. Heat settles into the Taipei basin with nowhere to drain, while föhn winds sliding off the Central Mountain Range can lift the east coast around Taitung higher still; the ${d.count} warmest cities are reordered hour by hour.`
          : "Does Taiwan's heat peak in the Taipei basin, or on the sheltered east coast? As soon as observations arrive, this live ranking orders Taipei, New Taipei, Taoyuan, Taitung and more by air temperature.",
      },
    },
  },
  // ══ Taiwan — whole-country rain ranking (country "TW") ════════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-taiwan", kind: "rain", country: "TW", wholeCountry: true, regionSlug: "taiwan", regionEn: "Taiwan", inSitemap: true,
    copy: {
      en: {
        title: "Downpours in Taiwan — Live Rain Tracker",
        label: "Taiwan",
        metaTitle: "Taiwan downpours — live rain ranking for the island",
        metaDesc: "Rain nowcast for Taiwan's largest cities, tracking the plum rains, summer typhoons and the north-east monsoon, rebuilt each hour from live readings.",
        lead: (d) => d.city
          ? `Taiwan's heaviest rain is over ${d.city}, with ${round(d.value!)} mm expected in the nowcast window. Whether it falls from the plum rains of early summer, a passing typhoon, or the north-east monsoon banking cloud against the hills behind the Lanyang plain, the ${d.count} wettest cities are updated on the hour.`
          : "Keelung and the Lanyang plain catch the island's wettest weather more often than anywhere else. Once nowcast readings arrive, this board ranks Keelung, Yilan, Hualien, Pingtung and more by the rain expected next.",
      },
    },
  },
  // ══ Taiwan — whole-country mugginess ranking (country "TW") ═══════════════════════════════════════════════════════════
  {
    slug: "mugginess-taiwan", kind: "mugginess", country: "TW", wholeCountry: true, regionSlug: "taiwan", regionEn: "Taiwan", inSitemap: true,
    copy: {
      en: {
        title: "Sticky Air in Taiwan — Live Dew Point Tracker",
        label: "Taiwan",
        metaTitle: "Sticky air in Taiwan — where the dew point runs highest",
        metaDesc: "Dew point ranking for Taiwan, showing which cities turn oppressive first: usually the Chianan plain and the warm south-western coast around Kaohsiung.",
        lead: (d) => d.city
          ? `The air is thickest in ${d.city}, where the dew point stands at ${round(d.value!)} °C. South of the Tropic of Cancer, warm water in the Taiwan Strait keeps the Chianan plain loaded with moisture, and a reading past 24 °C is what most people call oppressive; ${d.count} cities, recalculated every hour.`
          : "Which corner of Taiwan feels most oppressive tonight — the Chianan plain, or the Taichung basin? Once dew point readings arrive, this live ranking sorts Kaohsiung, Tainan, Chiayi, Taichung and more by how heavy the air is.",
      },
    },
  },
  // ══ Hong Kong — whole-country heat ranking (country "HK") ═════════════════════════════════════════════════════════════
  {
    slug: "heatwave-hong-kong", kind: "heat", country: "HK", wholeCountry: true, regionSlug: "hong-kong", regionEn: "Hong Kong", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Hong Kong — Live Heat Ranking",
        label: "Hong Kong",
        metaTitle: "Heatwave in Hong Kong — the hottest districts live",
        metaDesc: "Live temperature ranking for Hong Kong: which of Kowloon, the New Territories and the outlying districts runs hottest, with a fresh order every hour.",
        lead: (d) => d.city
          ? `A few kilometres inland can be worth a couple of degrees here: while the sea breeze off Victoria Harbour holds the waterfront down, the valleys behind Tai Mo Shan keep climbing. That gap has ${d.city} on top at ${round(d.value!)} °C, and the ${d.count} districts here are put back in order every hour.`
          : "Which corner of the territory climbs highest on a hot day — the inland New Territories or the packed streets of Kowloon? Once readings arrive, this ranking sorts Sha Tin, Yuen Long, Tai Po, Tsuen Wan and more by temperature.",
      },
    },
  },
  // ══ Hong Kong — whole-country mugginess ranking (country "HK") ════════════════════════════════════════════════════════
  {
    slug: "mugginess-hong-kong", kind: "mugginess", country: "HK", wholeCountry: true, regionSlug: "hong-kong", regionEn: "Hong Kong", inSitemap: true,
    copy: {
      en: {
        title: "Mugginess in Hong Kong — Live Dew Point Ranking",
        label: "Hong Kong",
        metaTitle: "Mugginess in Hong Kong — where the air feels heaviest",
        metaDesc: "Humidity percentages hide it, dew point does not: this ranking shows which Hong Kong districts carry the heaviest air right now, rebuilt on the hour.",
        lead: (d) => d.city
          ? `In ${d.city} the dew point has climbed to ${round(d.value!)} °C, further than anywhere else in the territory just now. Spring southerlies drive warm South China Sea air over ground still cool from winter, and fog forms over Lantau and the Pearl River estuary weeks before the summer monsoon takes over; ${d.count} districts, rewritten each hour.`
          : "Spring's damp southerlies and the summer monsoon both leave the territory sticky for days at a time. Once the first readings land, this ranking sorts Tsim Sha Tsui, Kwun Tong, Tuen Mun, Cheung Chau and more by dew point.",
      },
    },
  },
  // ══ Bangladesh — whole-country heat ranking (country "BD") ════════════════════════════════════════════════════════════
  {
    slug: "heatwave-bangladesh", kind: "heat", country: "BD", wholeCountry: true, regionSlug: "bangladesh", regionEn: "Bangladesh", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Bangladesh — Live Temperatures",
        label: "Bangladesh",
        metaTitle: "Heatwave in Bangladesh — where the heat peaks live",
        metaDesc: "Live temperature ranking for Bangladesh: which districts are taking the worst of the pre-monsoon build-up before the rains break, refreshed each hour.",
        lead: (d) => d.city
          ? `One reading stands above the rest in Bangladesh this hour: ${round(d.value!)} °C at ${d.city}. Pre-monsoon heat takes hold first on the Barind Tract, where the hard red soil west of the Padma dries out weeks before the delta does and throws the afternoon sun straight back; these ${d.count} cities shift position with every hourly update.`
          : "Bangladesh's fiercest pre-monsoon days are made in the west, not in the delta. This ranking stays empty until the first temperatures come through; when they do, it opens with whichever of Rajshahi, Chuadanga, Jashore and Khulna is running hottest.",
      },
    },
  },
  // ══ Bangladesh — whole-country rain ranking (country "BD") ════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-bangladesh", kind: "rain", country: "BD", wholeCountry: true, regionSlug: "bangladesh", regionEn: "Bangladesh", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Bangladesh — Live Rainfall Ranking",
        label: "Bangladesh",
        metaTitle: "Heavy rain in Bangladesh — the wettest cities right now",
        metaDesc: "A live rainfall nowcast for Bangladesh, for anyone timing a journey between downpours, from the north-east haors to the bay coast, with hourly updates.",
        lead: (d) => d.city
          ? `${d.city} tops Bangladesh's rain ranking, with ${round(d.value!)} mm expected in the nowcast window. Monsoon air banking up against the Meghalaya hills keeps the Sylhet haors and the Chattogram coast wettest of all, and the ${d.count} cities listed here are re-sorted every hour.`
          : "Kalbaishakhi squalls in spring and monsoon downpours in summer can land almost anywhere across the delta. Once the nowcast fills in, this ranking sorts Sylhet, Chattogram, Cox's Bazar, Barishal and more by expected rainfall.",
      },
    },
  },
  // ══ Bangladesh — whole-country air-quality ranking (country "BD") ═════════════════════════════════════════════════════
  {
    slug: "air-quality-bangladesh", kind: "aqi", country: "BD", wholeCountry: true, regionSlug: "bangladesh", regionEn: "Bangladesh", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Bangladesh — Live AQI Ranking",
        label: "Bangladesh",
        metaTitle: "Air quality in Bangladesh — live US AQI, city by city",
        metaDesc: "A live US AQI ranking for Bangladesh, made for anyone deciding whether to mask up or keep the windows shut through the dry-season smog, updated on the hour.",
        lead: (d) => d.city
          ? `Right now the worst air in Bangladesh is over ${d.city}, at a US AQI of ${round(d.value!)}. Brick-kiln smoke around Dhaka, and the still, cool nights of the dry season that trap it close to the ground, drive the winter peaks; the list of ${d.count} cities is rebuilt once an hour.`
          : "Dry-season inversions can hold smoke over the Buriganga for days before a wind clears it. Once readings arrive, this ranking sorts Dhaka, Narayanganj, Gazipur, Rangpur and more by US AQI.",
      },
    },
  },
  // ══ Sri Lanka — whole-country rain ranking (country "LK") ═════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-sri-lanka", kind: "rain", country: "LK", wholeCountry: true, regionSlug: "sri-lanka", regionEn: "Sri Lanka", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Sri Lanka — Live Rain Tracker",
        label: "Sri Lanka",
        metaTitle: "Heavy rain in Sri Lanka — the wettest cities right now",
        metaDesc: "Live rainfall nowcast for Sri Lanka, for anyone watching whether the wet zone or the eastern lowlands is taking the harder soaking, re-sorted every hour.",
        lead: (d) => d.city
          ? `${d.city} is taking Sri Lanka's heaviest rain right now — ${round(d.value!)} mm due there in the next couple of hours. Cloud may be banked against the wet-zone hills behind Ratnapura or riding the north-east monsoon onto the Batticaloa coast; either way, the island's ${d.count} wettest cities change order with each hourly nowcast.`
          : "Is the island's rain falling hardest on the south-western wet zone or over the eastern plains? The ranking fills in with the first nowcast: Colombo, Ratnapura, Galle, Kalutara and Matara, wettest city first.",
      },
    },
  },
  // ══ Sri Lanka — whole-country heat ranking (country "LK") ═════════════════════════════════════════════════════════════
  {
    slug: "heatwave-sri-lanka", kind: "heat", country: "LK", wholeCountry: true, regionSlug: "sri-lanka", regionEn: "Sri Lanka", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Sri Lanka — Live Temperature Ranking",
        label: "Sri Lanka",
        metaTitle: "Heatwave in Sri Lanka — the hottest cities, hour by hour",
        metaDesc: "Between the monsoons the heat builds through the afternoon; this page shows which Sri Lankan city is out in front at any moment, with fresh readings every hour.",
        lead: (d) => d.city
          ? `The kachchan, a hot dry wind spilling off the central highlands onto the eastern lowlands, can lift a town there above everywhere else on the island. This hour the leader is ${d.city}, at ${round(d.value!)} °C, ahead of the northern dry zone and the land behind Hambantota; ${d.count} cities, sorted again at the top of each hour.`
          : "Which runs hotter today, the Jaffna peninsula or the plains around Anuradhapura? Once the first temperatures arrive, this live ranking will place Jaffna, Anuradhapura, Vavuniya, Trincomalee and Hambantota in order, hottest first.",
      },
    },
  },
  // ══ Nepal — whole-country air-quality ranking (country "NP") ══════════════════════════════════════════════════════════
  {
    slug: "air-quality-nepal", kind: "aqi", country: "NP", wholeCountry: true, regionSlug: "nepal", regionEn: "Nepal", inSitemap: true,
    copy: {
      en: {
        title: "Air Quality in Nepal — Live AQI Ranking",
        label: "Nepal",
        metaTitle: "Air quality in Nepal — where the air is worst live",
        metaDesc: "Nepal's air is at its worst from late autumn to spring, when no rain clears the Kathmandu valley; the worst-hit cities are ranked here, re-checked every hour.",
        lead: (d) => d.city
          ? `A US AQI of ${round(d.value!)} puts ${d.city} at the head of Nepal's pollution ranking. Brick-kiln chimneys on the valley floor, traffic penned in by the hills that ring Kathmandu and dry-season fires burning through the mid-hills all feed the murk, and this live ranking holds the ${d.count} worst-affected cities, refreshed each hour.`
          : "Does Nepal's dirtiest air sit inside the Kathmandu bowl or down on the border plains? Kathmandu, Lalitpur, Bharatpur, Birgunj and Biratnagar go into the table in US AQI order as soon as their sensors report.",
      },
    },
  },
  // ══ Nepal — whole-country cold ranking (country "NP") ═════════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-nepal", kind: "cold", country: "NP", wholeCountry: true, regionSlug: "nepal", regionEn: "Nepal", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Nepal — Live Temperatures",
        label: "Nepal",
        metaTitle: "Cold snap in Nepal — the coldest cities, hour by hour",
        metaDesc: "December and January bring Nepal's sharpest cold, and the plains can read as low as the hill towns; this page keeps the cities in order, with an hourly refresh.",
        lead: (d) => d.city
          ? `Two things drive Nepal's coldest hours: fog that settles over the Tarai around Janakpur and Nepalgunj and refuses to lift, and cold air sliding down from the Karnali highlands overnight. Between them they have ${d.city} at ${round(d.value!)} °C, first of the ${d.count} cities ranked here, reordered every hour.`
          : "Will the lowest reading come from the fog-bound Tarai or from the western hills? As soon as data arrives, this live ranking will place Nepalgunj, Janakpur, Butwal, Dhangadhi and Pokhara in order, coldest city first.",
      },
    },
  },
  // ══ Mongolia — whole-country cold ranking (country "MN") ══════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-mongolia", kind: "cold", country: "MN", wholeCountry: true, regionSlug: "mongolia", regionEn: "Mongolia", inSitemap: true,
    copy: {
      en: {
        title: "Deep Cold in Mongolia — Live Temperature Ranking",
        label: "Mongolia",
        metaTitle: "Cold snap in Mongolia — the coldest cities live",
        metaDesc: "Live temperature ranking for Mongolia: when the Siberian high settles in, the Khangai basins and the Uvs lowlands run coldest of all, with hourly updates.",
        lead: (d) => d.city
          ? `Mongolia's cold is deepest in ${d.city}, at ${round(d.value!)} °C. Once the Siberian high settles over the country, air pools in the basins of the Khangai and along the Kherlen, and a winter this hard can tip into a dzud for herders on the steppe; this live ranking lists the ${d.count} coldest cities and updates on the hour.`
          : "How far has the temperature fallen in the northern basins, and is Ulaangom colder than the eastern steppe? Once readings arrive, this live ranking will order Ulaangom, Mörön, Choibalsan, Darkhan and Erdenet from coldest upwards.",
      },
    },
  },
  // ══ Mongolia — whole-country air-quality ranking (country "MN") ═══════════════════════════════════════════════════════
  {
    slug: "air-quality-mongolia", kind: "aqi", country: "MN", wholeCountry: true, regionSlug: "mongolia", regionEn: "Mongolia", inSitemap: true,
    copy: {
      en: {
        title: "Air Pollution in Mongolia — Live AQI Ranking",
        label: "Mongolia",
        metaTitle: "Air pollution in Mongolia — the worst air right now",
        metaDesc: "Live US AQI ranking for Mongolia, where coal smoke from Ulaanbaatar's ger districts drives the winter peaks in fine particles, with a fresh order each hour.",
        lead: (d) => d.city
          ? `Smoke has pushed ${d.city} to the top of Mongolia's air quality ranking, at a US AQI of ${round(d.value!)}. Through the long winter, coal burned for warmth in the ger districts fills the Tuul valley, and the still air beneath Bogd Khan Uul gives it nowhere to go; the ${d.count} most polluted cities are re-ranked hourly.`
          : "How does the smoke over Ulaanbaatar compare with the air out in the Gobi towns? Once the first readings land, this live ranking will sort Ulaanbaatar, Zuunmod, Bayankhongor, Khovd and Sainshand by US AQI.",
      },
    },
  },
  // ══ Myanmar — whole-country heat ranking (country "MM") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-myanmar", kind: "heat", country: "MM", wholeCountry: true, regionSlug: "myanmar", regionEn: "Myanmar", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Myanmar — Live Temperatures",
        label: "Myanmar",
        metaTitle: "Heatwave in Myanmar — the hottest cities right now",
        metaDesc: "Live temperature ranking for Myanmar: which city is hottest at this moment, how the upcountry towns compare with the delta, and everything re-sorted each hour.",
        lead: (d) => d.city
          ? `The central dry zone, strung along the Irrawaddy and shielded from the sea by the Rakhine Yoma, takes the fiercest of Myanmar's March-to-May heat, and ${round(d.value!)} °C in ${d.city} is the peak of it this hour. All ${d.count} cities are listed here, refreshed hour by hour.`
          : "Mandalay, Monywa, Magway, Naypyidaw, Yangon: the order changes constantly, and until the first readings arrive, there is nothing to sort. Once they do, the hottest city in Myanmar goes to the top of the list.",
      },
    },
  },
  // ══ Cambodia — whole-country heat ranking (country "KH") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-cambodia", kind: "heat", country: "KH", wholeCountry: true, regionSlug: "cambodia", regionEn: "Cambodia", inSitemap: true,
    copy: {
      en: {
        title: "Extreme Heat in Cambodia — Live Ranking",
        label: "Cambodia",
        metaTitle: "Extreme heat in Cambodia — live city temperature ranking",
        metaDesc: "A live heat ranking for Cambodia's provincial towns and capital, showing which of them is baking hardest right now, with the order redrawn every hour.",
        lead: (d) => d.city
          ? `April, the last airless stretch before the south-west monsoon breaks, is when Cambodia bakes hardest, and this hour ${d.city} reads highest at ${round(d.value!)} °C. The flat Tonlé Sap floodplain and the Mekong lowlands towards Kratié hold their heat longest. The country's ${d.count} warmest cities are sorted afresh every hour.`
          : "Does the heat sit heaviest around the great lake or out on the northern plain? Once the first readings arrive, this ranking places Phnom Penh, Battambang, Siem Reap, Kampong Cham and Kratié in order of how hot they are at that moment.",
      },
    },
  },
  // ══ Uzbekistan — whole-country heat ranking (country "UZ") ════════════════════════════════════════════════════════════
  {
    slug: "heatwave-uzbekistan", kind: "heat", country: "UZ", wholeCountry: true, regionSlug: "uzbekistan", regionEn: "Uzbekistan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Uzbekistan — Live Heat Tracker",
        label: "Uzbekistan",
        metaTitle: "Heatwave in Uzbekistan — where the country is hottest",
        metaDesc: "Live temperature ranking for Uzbekistan, from the Kyzylkum sands to the Fergana valley, showing which city bears the worst of the heat, updated on the hour.",
        lead: (d) => d.city
          ? `Of the ${d.count} cities in this ranking, ${d.city} is the hottest right now, where the air stands at ${round(d.value!)} °C. Between the Kyzylkum sands, the lower Amu Darya and the mountain-ringed Fergana valley, the dry continental summer pushes readings far apart across the country. Each hour's readings reshuffle the whole list.`
          : "Kyzylkum sand, the lower Amu Darya at Nukus, the mountain-ringed Fergana valley: which of them is running hottest at this moment? From the first readings on, this table orders Tashkent, Samarkand, Bukhara, Namangan and Nukus, hottest down.",
      },
    },
  },
  // ══ Afghanistan — whole-country heat ranking (country "AF") ═══════════════════════════════════════════════════════════
  {
    slug: "heatwave-afghanistan", kind: "heat", country: "AF", wholeCountry: true, regionSlug: "afghanistan", regionEn: "Afghanistan", inSitemap: true,
    copy: {
      en: {
        title: "Heat in Afghanistan — Live Temperature Ranking",
        label: "Afghanistan",
        metaTitle: "Heat in Afghanistan — hottest cities, ranked hourly",
        metaDesc: "Live city-by-city temperatures for Afghanistan, tracking how far the lowland south runs ahead of the highland towns through the afternoon, with hourly updates.",
        lead: (d) => d.city
          ? `Afghanistan's hottest reading this hour comes from ${d.city}, at ${round(d.value!)} °C. The heat gathers in the southern deserts — the Helmand basin, the Registan, the Sistan flats where the summer's 120-day wind blows — while the Hindu Kush stays far cooler. The table of ${d.count} cities is rebuilt each hour.`
          : "Nothing to rank until the first readings come in. When they do, this page lines up Kandahar, Lashkargah, Herat, Jalalabad and Kabul by current air temperature, hottest at the top.",
      },
    },
  },
  // ══ Nigeria — whole-country heat ranking (country "NG") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-nigeria", kind: "heat", country: "NG", wholeCountry: true, regionSlug: "nigeria", regionEn: "Nigeria", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Nigeria — Live Temperatures",
        label: "Nigeria",
        metaTitle: "Heatwave in Nigeria — the hottest cities right now",
        metaDesc: "Live heat ranking for Nigeria: which big city is warmest at this hour, from the Sokoto-Rima plains to the Benue valley, re-sorted at the top of every hour.",
        lead: (d) => d.city
          ? `Nigeria's heat peaks in ${d.city} at ${round(d.value!)} °C. From the dry Sokoto-Rima plains of the far north-west across to the broad Benue valley in the east, this live table ranks the country's ${d.count} hottest cities by current air temperature, and it refreshes each hour.`
          : "Which Nigerian city holds the highest temperature at this hour — the far north-west, or the confluence lowlands? Once the first readings arrive, this table ranks Sokoto, Birnin Kebbi, Yola and Lokoja by air temperature.",
      },
    },
  },
  // ══ Nigeria — whole-country dust ranking (country "NG") ═══════════════════════════════════════════════════════════════
  {
    slug: "harmattan-dust-nigeria", kind: "dust", country: "NG", wholeCountry: true, regionSlug: "nigeria", regionEn: "Nigeria", inSitemap: true,
    copy: {
      en: {
        title: "Harmattan Dust in Nigeria — Live Tracker",
        label: "Nigeria",
        metaTitle: "Harmattan dust in Nigeria — where the haze is thickest",
        metaDesc: "Desert-dust ranking for northern Nigeria in harmattan season: where the Saharan haze hangs thickest from December to February, with hourly updates.",
        lead: (d) => d.city
          ? `Right now the thickest harmattan dust in Nigeria sits over ${d.city}, at ${round(d.value!)} µg/m³. Carried south off the Sahara between December and February, the haze can dull the sun for days across Katsina, the Lake Chad basin and the Jos Plateau. This live table ranks ${d.count} cities by dust load, hour by hour.`
          : "The harmattan can hold the Nigerian north under a grey sky for days at a stretch. Once model output lands, this page orders Kano, Maiduguri, Jos and Zaria by the weight of Saharan dust in the air.",
      },
    },
  },
  // ══ Nigeria — whole-country rain ranking (country "NG") ═══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-nigeria", kind: "rain", country: "NG", wholeCountry: true, regionSlug: "nigeria", regionEn: "Nigeria", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Nigeria — Live Rainfall Ranking",
        label: "Nigeria",
        metaTitle: "Heavy rain in Nigeria — where it is falling hardest",
        metaDesc: "Nowcast rainfall ranking for Nigeria: the cities due the heaviest rain in the next couple of hours during the monsoon months, refreshed hourly.",
        lead: (d) => d.city
          ? `Over the next couple of hours the heaviest rain in Nigeria is expected in ${d.city}, with ${round(d.value!)} mm. Moisture streaming in off the Bight of Bonny keeps the Niger Delta and the Cross River basin wettest through the monsoon months. This live ranking sorts ${d.count} cities by the rain still to come, updating every hour.`
          : "Nigeria's heaviest rain over the next couple of hours could land anywhere from the coastal creeks to the Mambilla highlands. When the nowcast refreshes, this ranking lists Port Harcourt, Warri, Calabar and Uyo by expected rainfall.",
      },
    },
  },
  // ══ Kenya — whole-country rain ranking (country "KE") ═════════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-kenya", kind: "rain", country: "KE", wholeCountry: true, regionSlug: "kenya", regionEn: "Kenya", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Kenya — Live Rainfall Ranking",
        label: "Kenya",
        metaTitle: "Heavy rain in Kenya — the wettest cities right now",
        metaDesc: "See which Kenyan cities are taking rain in the next couple of hours, from highland downpours to showers on the coastal strip, re-sorted every hour.",
        lead: (d) => d.city
          ? `Kenya's rain is heaviest in ${d.city} at this hour, with ${round(d.value!)} mm expected in the nowcast window. Whether it is the long rains of March to May or the short rains of October to December doing the work, ${d.count} cities are ranked here, from the Mount Kenya foothills to the Indian Ocean, and the order is redrawn each hour.`
          : "Which Kenyan city is under the heaviest downpour — the lakeshore in the west, or the slopes below the Aberdare Range? Once the nowcast arrives, this ranking sorts Nairobi, Kisumu, Eldoret, Nakuru and Mombasa by rainfall.",
      },
    },
  },
  // ══ Kenya — whole-country heat ranking (country "KE") ═════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-kenya", kind: "heat", country: "KE", wholeCountry: true, regionSlug: "kenya", regionEn: "Kenya", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Kenya — Live Temperatures",
        label: "Kenya",
        metaTitle: "Heatwave in Kenya — where the country is hottest now",
        metaDesc: "A live temperature ranking of Kenya's largest cities, where the extremes usually belong to the arid north and the Tana River lowlands, refreshed each hour.",
        lead: (d) => d.city
          ? `No Kenyan city is hotter than ${d.city} at the moment — ${round(d.value!)} °C. The heat gathers over the drylands around Lake Turkana and the Chalbi Desert before spreading down the Tana River plains, well away from the cool Highlands, and this ranking covers the ${d.count} hottest cities with hourly updates.`
          : "Does Kenya's heat sit in the far north or out on the eastern plains? As soon as readings land, this live ranking orders Lodwar, Garissa, Wajir, Isiolo and Malindi by air temperature.",
      },
    },
  },
  // ══ Ethiopia — whole-country rain ranking (country "ET") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-ethiopia", kind: "rain", country: "ET", wholeCountry: true, regionSlug: "ethiopia", regionEn: "Ethiopia", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Ethiopia — Live Nowcast",
        label: "Ethiopia",
        metaTitle: "Heavy rain in Ethiopia — kiremt downpours city by city",
        metaDesc: "Ethiopia's rain in one live list: which cities are taking the heaviest showers of the next couple of hours, highlands and lowlands alike, updated hourly.",
        lead: (d) => d.city
          ? `The big rains are pressing hardest on ${d.city} at this hour, with ${round(d.value!)} mm in the nowcast window. The kiremt of June to September does most of this work, banking cloud against the Choke Mountains and the Blue Nile gorge before it spills towards the Rift Valley lakes. The list of ${d.count} cities is rebuilt every hour.`
          : "Are Ethiopia's heaviest showers falling on the Lake Tana basin or further south down the valley? When the nowcast updates, this ranking sorts Addis Ababa, Bahir Dar, Gondar, Jimma and Hawassa by rainfall.",
      },
    },
  },
  // ══ Ethiopia — whole-country heat ranking (country "ET") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-ethiopia", kind: "heat", country: "ET", wholeCountry: true, regionSlug: "ethiopia", regionEn: "Ethiopia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ethiopia — Live Temperatures",
        label: "Ethiopia",
        metaTitle: "Heatwave in Ethiopia — the hottest lowland cities",
        metaDesc: "Ethiopia's heat is a lowland story, and this ranking follows it off the highland escarpment into the Afar and Ogaden plains, city by city and updated hourly.",
        lead: (d) => d.city
          ? `${d.city} tops Ethiopia's heat ranking at ${round(d.value!)} °C. Warmth here belongs to the low ground rather than the plateau — the Danakil Depression in Afar, the Awash valley and the Ogaden plains east of the escarpment — and all ${d.count} cities in the table are kept current hour by hour.`
          : "Ethiopia's hottest air rarely settles on the plateau; it pools in the Afar and Somali lowlands. Once readings arrive, this ranking orders Dire Dawa, Gode, Jijiga, Semera and Arba Minch by temperature.",
      },
    },
  },
  // ══ Ghana — whole-country heat ranking (country "GH") ═════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-ghana", kind: "heat", country: "GH", wholeCountry: true, regionSlug: "ghana", regionEn: "Ghana", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Ghana — Live Heat Ranking",
        label: "Ghana",
        metaTitle: "Heatwave in Ghana — live temperatures city by city",
        metaDesc: "Live temperature table for Ghana, where the sharpest heat usually settles in the savannah above the White Volta, and the order is rebuilt every hour.",
        lead: (d) => d.city
          ? `No city in Ghana is warmer than ${d.city} just now, at ${round(d.value!)} °C. The open savannah of the Upper East and Upper West heats fastest, while the forest belt and the shores of Lake Volta hold back a degree or two. This live table ranks the country's ${d.count} hottest cities and re-sorts on the hour.`
          : "Is Ghana's heat strongest up in the savannah, or inland behind the forest belt? The moment readings land, this live table ranks Bolgatanga, Wa, Sunyani and Techiman by current temperature.",
      },
    },
  },
  // ══ Ghana — whole-country dust ranking (country "GH") ═════════════════════════════════════════════════════════════════
  {
    slug: "harmattan-dust-ghana", kind: "dust", country: "GH", wholeCountry: true, regionSlug: "ghana", regionEn: "Ghana", inSitemap: true,
    copy: {
      en: {
        title: "Harmattan in Ghana — Live Dust Ranking",
        label: "Ghana",
        metaTitle: "Harmattan in Ghana — where the dust is densest",
        metaDesc: "Harmattan dust ranking for Ghana, when the December haze reaches from the northern grasslands right down to the coast, with a fresh sort every hour.",
        lead: (d) => d.city
          ? `${d.city} carries Ghana's heaviest dust load at the moment — ${round(d.value!)} µg/m³. Each December the harmattan drives south off the desert, greys the sky over Tamale and Kumasi and reaches the shore at Accra, drifting on out across the Bight of Benin. ${d.count} cities are ranked here, recalculated each hour.`
          : "Has the harmattan haze pushed all the way to the coast today? As soon as the dust model reports, this live ranking sorts Tamale, Kumasi, Accra and Cape Coast by desert-dust concentration.",
      },
    },
  },
  // ══ Tanzania — whole-country heat ranking (country "TZ") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-tanzania", kind: "heat", country: "TZ", wholeCountry: true, regionSlug: "tanzania", regionEn: "Tanzania", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Tanzania — Live Temperatures",
        label: "Tanzania",
        metaTitle: "Tanzania's hottest cities right now — live heat ranking",
        metaDesc: "Live temperature ranking for Tanzania's largest cities, showing where the sharpest heat sits, from the Maasai Steppe to the Rufiji lowlands, updated hourly.",
        lead: (d) => d.city
          ? `Nowhere in Tanzania is warmer than ${d.city} at the moment, at ${round(d.value!)} °C. From the humid Swahili coast, where the kaskazi monsoon holds the heat in, to the dry plateau around Dodoma and Singida and the low shore of Lake Tanganyika, this live ranking follows the country's ${d.count} hottest cities hour by hour.`
          : "Does Tanzania's heat bite hardest on the coast or out on the central plateau? Once the first readings land, this ranking will sort Dar es Salaam, Dodoma, Tabora, Kigoma and Mtwara by air temperature.",
      },
    },
  },
  // ══ Tanzania — whole-country rain ranking (country "TZ") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-tanzania", kind: "rain", country: "TZ", wholeCountry: true, regionSlug: "tanzania", regionEn: "Tanzania", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Tanzania — Live Ranking",
        label: "Tanzania",
        metaTitle: "Vuli and masika rain in Tanzania — the hourly nowcast",
        metaDesc: "Rainfall nowcast for Tanzania: which major cities expect the heaviest falls next, in the vuli short rains or the height of the wet season, refreshed each hour.",
        lead: (d) => d.city
          ? `Top of Tanzania's rain table this hour is ${d.city}, with ${round(d.value!)} mm expected in the next couple of hours. Storms build over the Lake Victoria basin in the masika rains, hang on the Uluguru hills and gather again in the Southern Highlands; ${d.count} cities are listed, and the order is rebuilt every hour.`
          : "Which Tanzanian city is about to take the heaviest shower? As soon as the nowcast has figures, this page will rank Mwanza, Bukoba, Morogoro, Mbeya and Arusha by the rain due in the next couple of hours.",
      },
    },
  },
  // ══ Uganda — whole-country rain ranking (country "UG") ════════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-uganda", kind: "rain", country: "UG", wholeCountry: true, regionSlug: "uganda", regionEn: "Uganda", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Uganda — Live Rain Tracker",
        label: "Uganda",
        metaTitle: "Heavy rain in Uganda — the wettest cities by the lake",
        metaDesc: "Rain ranking for Uganda in both wet seasons, March to May and September to November: which cities are under the next storm, with a fresh sort each hour.",
        lead: (d) => d.city
          ? `Overnight storms on Lake Victoria come ashore after dawn, and at this hour they put ${d.city} at the head of Uganda's rain list with ${round(d.value!)} mm in the nowcast window. The Rwenzori flanks and Mount Elgon wring out showers of their own through both rainy seasons, and all ${d.count} cities here are updated once an hour.`
          : "Uganda's rain comes in two seasons, roughly March to May and again from September to November, while the north around Karamoja dries out from December. The first nowcast values will put Kampala, Entebbe, Jinja, Mbale and Gulu in order of rainfall.",
      },
    },
  },
  // ══ Senegal — whole-country heat ranking (country "SN") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-senegal", kind: "heat", country: "SN", wholeCountry: true, regionSlug: "senegal", regionEn: "Senegal", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Senegal — Live Temperatures",
        label: "Senegal",
        metaTitle: "Heatwave in Senegal — the hottest cities, hour by hour",
        metaDesc: "For anyone planning a day inland or by the sea: a live table of Senegal's biggest cities ranked by current air temperature, updated every hour.",
        lead: (d) => d.city
          ? `${d.city} leads Senegal's heat ranking at ${round(d.value!)} °C. The fiercest heat builds well inland, over the Ferlo scrub and the middle valley of the Senegal River, while the cool Canary Current holds the Cap-Vert peninsula a few degrees back. The full table of ${d.count} cities re-sorts hourly.`
          : "Senegal's heat sits well inland, and this page shows exactly where. Once the first readings arrive, it ranks Matam, Podor, Linguère, Tambacounda and Kaolack from hottest to coolest and keeps re-sorting them.",
      },
    },
  },
  // ══ Senegal — whole-country dust ranking (country "SN") ═══════════════════════════════════════════════════════════════
  {
    slug: "harmattan-dust-senegal", kind: "dust", country: "SN", wholeCountry: true, regionSlug: "senegal", regionEn: "Senegal", inSitemap: true,
    copy: {
      en: {
        title: "Harmattan over Senegal — Live Dust Ranking",
        label: "Senegal",
        metaTitle: "Harmattan haze over Senegal — where dust is thickest",
        metaDesc: "Desert-dust levels in Senegal city by city: how heavy the winter harmattan haze is at this moment and which places lie under it, refreshed each hour.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} µg/m³, ${d.city} lies under the thickest harmattan dust in Senegal. From December to February this dry north-easterly drags fine sand off the western Sahara and the Mauritanian ergs, whitening the sky above Louga and the Djoloff for days on end. ${d.count} cities, with new readings every hour.`
          : "No dust figures have come in yet. When they do, this page ranks Dakar, Thiès, Saint-Louis, Diourbel and Touba by how much Saharan sand the harmattan is holding in the air above them.",
      },
    },
  },
  // ══ Côte d'Ivoire — whole-country heat ranking (country "CI") ═════════════════════════════════════════════════════════
  {
    slug: "heatwave-ivory-coast", kind: "heat", country: "CI", wholeCountry: true, regionSlug: "c-te-d-ivoire", regionEn: "Côte d'Ivoire", inSitemap: true,
    copy: {
      en: {
        title: "Heat in Côte d'Ivoire — Live City Ranking",
        label: "Côte d'Ivoire",
        metaTitle: "Côte d'Ivoire heat — the country's hottest cities live",
        metaDesc: "Live heat ranking for the largest Ivorian cities, sorted by current air temperature and re-ordered every hour to show where the day is hardest going.",
        lead: (d) => d.city
          ? `Côte d'Ivoire's warmest reading belongs to ${d.city}, at ${round(d.value!)} °C. Temperatures run highest in the dry months before the first rains, when the savanna beyond the Comoé and Bandama rivers outpaces the southern forest belt and the sea breeze off the Gulf of Guinea caps the lagoon coast. ${d.count} cities, re-ranked each hour.`
          : "The north of Côte d'Ivoire runs hotter than the coast, and this ranking shows the gap. When readings arrive it sorts Korhogo, Ferkessédougou, Bouaké, Odienné and Bondoukou by temperature.",
      },
    },
  },
  // ══ Cameroon — whole-country rain ranking (country "CM") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-cameroon", kind: "rain", country: "CM", wholeCountry: true, regionSlug: "cameroon", regionEn: "Cameroon", inSitemap: true,
    copy: {
      en: {
        title: "Cameroon Downpours — Live Rain Ranking",
        label: "Cameroon",
        metaTitle: "Cameroon's wettest cities — live rainfall ranking",
        metaDesc: "Live rainfall ranking for Cameroon, covering the southern forest belt, the Bamileke highlands and the far-north Sahel around Maroua, with updates every hour.",
        lead: (d) => d.city
          ? `Rain is stacking up over ${d.city} faster than anywhere else in Cameroon, with ${round(d.value!)} mm expected in the next couple of hours. Monsoon air off the Gulf of Guinea piles rain against the seaward flank of Mount Cameroon, while storms track along the Adamawa plateau and the Benue valley. All ${d.count} cities here are re-ranked hourly.`
          : "Where is Cameroon's rain falling hardest at this hour? The moment the nowcast has figures, this page will rank Douala, Kribi, Bamenda, Yaoundé and Ngaoundéré by the millimetres due next.",
      },
    },
  },
  // ══ Angola — whole-country heat ranking (country "AO") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-angola", kind: "heat", country: "AO", wholeCountry: true, regionSlug: "angola", regionEn: "Angola", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Angola — Live Temperatures",
        label: "Angola",
        metaTitle: "Heatwave in Angola — fog-cooled shore, hot lowlands",
        metaDesc: "Angola's biggest cities ranked by their current temperature, showing whether the day's heat sits up north, out east in the Lundas or down towards the Cunene.",
        lead: (d) => d.city
          ? `Where the cold Benguela current loses its grip, Angola warms up fast: ${d.city} stands at ${round(d.value!)} °C, ahead of every other city here. The Namibe and Lobito shoreline keeps its cacimbo fog while the lowlands inland of the planalto climb away, and this table of ${d.count} cities is refreshed each hour.`
          : "Is Angola hottest along the lower Cuanza or out east towards Moxico? Luanda, Huambo, Malanje, Saurimo and Menongue will fall into order here the moment the first values come in.",
      },
    },
  },
  // ══ Mozambique — whole-country heat ranking (country "MZ") ════════════════════════════════════════════════════════════
  {
    slug: "heatwave-mozambique", kind: "heat", country: "MZ", wholeCountry: true, regionSlug: "mozambique", regionEn: "Mozambique", inSitemap: true,
    copy: {
      en: {
        title: "Mozambique Heat — Live Temperature Ranking",
        label: "Mozambique",
        metaTitle: "Mozambique heat ranking — from Tete to the Maputo coast",
        metaDesc: "A live look at which Mozambican cities are hottest this hour, from the Niassa highlands and the Nampula plateau to the Indian Ocean shore, with hourly updates.",
        lead: (d) => d.city
          ? `Ranked on air temperature, Mozambique's major cities put ${d.city} first this hour, at ${round(d.value!)} °C. The fiercest heat usually builds in the Zambezi valley below Cahora Bassa and across the low Limpopo country of Gaza, far from the sea breeze off the Channel. This live ranking covers ${d.count} cities and is re-sorted every hour.`
          : "Is Mozambique's heat sharper deep inland or along the Indian Ocean shore? When the first observations arrive, this ranking will place Tete, Nampula, Maputo, Matola and Xai-Xai in order of temperature.",
      },
    },
  },
  // ══ Mozambique — whole-country rain ranking (country "MZ") ════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-mozambique", kind: "rain", country: "MZ", wholeCountry: true, regionSlug: "mozambique", regionEn: "Mozambique", inSitemap: true,
    copy: {
      en: {
        title: "Rain in Mozambique — Live Nowcast",
        label: "Mozambique",
        metaTitle: "Rain across Mozambique — live nowcast for major cities",
        metaDesc: "Rain nowcast for Mozambique's largest cities, tracking storms from the Rovuma in the far north to the Save valley in the south, with fresh readings each hour.",
        lead: (d) => d.city
          ? `Mozambique's heaviest rain is falling on ${d.city}, with ${round(d.value!)} mm expected in the nowcast window. Rain reaches the coast off the Mozambique Channel, where the cyclone season runs roughly November to April, then spreads inland over the Zambezi delta and the Púngoè floodplain. ${d.count} cities are ranked, with a new sort every hour.`
          : "How much rain is heading for the Mozambique Channel coast over the next couple of hours? Once the nowcast fills in, this live page will order Beira, Quelimane, Nacala, Pemba and Inhambane by expected rainfall.",
      },
    },
  },
  // ══ Zambia — whole-country heat ranking (country "ZM") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-zambia", kind: "heat", country: "ZM", wholeCountry: true, regionSlug: "zambia", regionEn: "Zambia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Zambia — Live Heat Ranking",
        label: "Zambia",
        metaTitle: "Heatwave in Zambia — where the plateau is hottest",
        metaDesc: "Live temperature ranking for Zambia: the high plateau set against the low Zambezi and Luangwa valleys, with every major city re-ordered by heat each hour.",
        lead: (d) => d.city
          ? `From the floor of the Luangwa valley up onto the Copperbelt plateau, altitude does much of the sorting in Zambia, and at this hour ${d.city} sits out in front at ${round(d.value!)} °C. ${d.count} cities follow, ranked on the temperature reported now, with the list re-ordered every hour.`
          : "October is Zambia's hot month, the long build-up before the rains break. Lusaka, Livingstone, Mongu, Chipata and Kasama will be ordered from hottest down as soon as there are readings to work with.",
      },
    },
  },
  // ══ Sudan — whole-country heat ranking (country "SD") ═════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-sudan", kind: "heat", country: "SD", wholeCountry: true, regionSlug: "sudan", regionEn: "Sudan", inSitemap: true,
    copy: {
      en: {
        title: "Sudan Heatwave — Live Temperature Ranking",
        label: "Sudan",
        metaTitle: "Sudan heatwave — live temperatures, hottest cities first",
        metaDesc: "A live temperature table for Sudan's major cities, built for the fierce weeks before the summer rains arrive and re-sorted at the top of every hour.",
        lead: (d) => d.city
          ? `${round(d.value!)} °C in ${d.city} — no higher temperature anywhere in Sudan at this hour. The most punishing heat gathers over the Nubian Desert and the Butana plains in the weeks before the rains push north, while the Red Sea coast trades dry heat for heavy humidity. The ranking covers ${d.count} cities and refreshes hourly.`
          : "Is the desert north hotter than the eastern plains today? The table fills in as soon as observations arrive, placing Dongola, Atbara, Kassala, Wad Madani and El Obeid in order of temperature.",
      },
    },
  },
  // ══ Sudan — whole-country dust ranking (country "SD") ═════════════════════════════════════════════════════════════════
  {
    slug: "dust-storm-sudan", kind: "dust", country: "SD", wholeCountry: true, regionSlug: "sudan", regionEn: "Sudan", inSitemap: true,
    copy: {
      en: {
        title: "Haboob Dust in Sudan — Live Tracker",
        label: "Sudan",
        metaTitle: "Haboob dust over Sudan — the highest loads right now",
        metaDesc: "Sudanese dust is a summer affair, not a winter one: this live ranking shows where desert-dust concentrations run highest in haboob season, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest desert dust in Sudan hangs over ${d.city}, at ${round(d.value!)} µg/m³. This is haboob weather: between May and September a wall of sand races ahead of the summer storms, lifted off the Bayuda and the qoz dunes of Kordofan, and daylight turns orange for an hour or two. ${d.count} cities, updated on the hour.`
          : "Nothing to rank until the first dust values land. Once they do, Khartoum, Omdurman, Port Sudan, El Fasher and Nyala line up by the weight of desert sand hanging in the air over each of them.",
      },
    },
  },
  // ══ Libya — whole-country heat ranking (country "LY") ═════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-libya", kind: "heat", country: "LY", wholeCountry: true, regionSlug: "libya", regionEn: "Libya", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Libya — Live City Temperatures",
        label: "Libya",
        metaTitle: "Heatwave in Libya — the coast against the deep Sahara",
        metaDesc: "Libya's hottest city changes with the wind: this hourly table ranks the major cities by temperature and shows whether today's high is inland or on the coast.",
        lead: (d) => d.city
          ? `Across Libya's largest cities the highest reading at this hour is ${round(d.value!)} °C, in ${d.city}. The Saharan interior around the Fezzan and the thin coastal strip on the Gulf of Sirte can sit far apart, and the ${d.count} cities here are listed hottest first, with hourly updates.`
          : "When the ghibli blows north off the Sahara, the coast can heat faster than the desert behind it. Tripoli, Benghazi, Sabha, Misrata and Tobruk will take their places in the table once the first temperatures come through.",
      },
    },
  },
  // ══ Israel — whole-country heat ranking (country "IL") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-israel", kind: "heat", country: "IL", wholeCountry: true, regionSlug: "israel", regionEn: "Israel", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Israel — Live Temperatures",
        label: "Israel",
        metaTitle: "Heatwave in Israel — sharav heat and the valley floor",
        metaDesc: "Live temperature ranking for Israel, following the heat that pools in the Jordan Valley, the Dead Sea basin and the Arava, refreshed each hour.",
        lead: (d) => d.city
          ? `Right now no city in Israel is hotter than ${d.city}, at ${round(d.value!)} °C. The heat pools first along the rift floor — the Jordan Valley, the Dead Sea basin and the Arava — and when a sharav sets in it spreads west over the hills. This live ranking covers the country's ${d.count} hottest cities, updated hourly.`
          : "The Arava and the Jordan Valley trade the country's daily high between them, with the northern Negev close behind — which has it now? Once observations arrive, this table lines up Eilat, Tiberias, Beit She'an and Beersheba by air temperature.",
      },
    },
  },
  // ══ Israel — whole-country feels-like ranking (country "IL") ══════════════════════════════════════════════════════════
  {
    slug: "feels-like-israel", kind: "feels", country: "IL", wholeCountry: true, regionSlug: "israel", regionEn: "Israel", inSitemap: true,
    copy: {
      en: {
        title: "Feels-Like Heat in Israel — Live Ranking",
        label: "Israel",
        metaTitle: "Feels-like heat in Israel — the muggiest cities live",
        metaDesc: "Apparent-temperature ranking for Israel, showing how humid Mediterranean air on the coastal plain makes the afternoon feel hotter than the thermometer says.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} °C, ${d.city} carries the highest apparent temperature in Israel — the figure that folds humidity into the heat. Along the coastal plain, damp air off the Mediterranean keeps sweat from evaporating, so Tel Aviv and Haifa often feel heavier than drier inland towns. All ${d.count} cities are re-sorted every hour.`
          : "Humidity decides how the coast actually feels. Once the first readings land, this page ranks Ashdod, Netanya, Ashkelon, Herzliya and Nahariya by apparent temperature, highest first, with the order redrawn each hour.",
      },
    },
  },
  // ══ Jordan — whole-country heat ranking (country "JO") ════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-jordan", kind: "heat", country: "JO", wholeCountry: true, regionSlug: "jordan", regionEn: "Jordan", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Jordan — Live Heat Ranking",
        label: "Jordan",
        metaTitle: "Heatwave in Jordan — from the Rift to the Badia",
        metaDesc: "Live heat ranking for Jordan: which cities sit highest, from the Wadi Araba floor to the basalt Badia in the east, with the list rebuilt hourly.",
        lead: (d) => d.city
          ? `Jordan's highest temperature this hour stands at ${round(d.value!)} °C, in ${d.city}. The country divides between the highlands around Amman and Ajloun, which shed their heat after dark, and the low ground of Wadi Araba and the eastern Badia, where a khamsin can hold the temperature up all day. ${d.count} cities, re-ranked hourly.`
          : "Jordan's extremes sit far apart: the rift floor, the southern desert near Wadi Rum, the northern plateau. When readings arrive, this ranking places Aqaba, Ma'an, Zarqa, Mafraq and Karak in order of temperature, refreshed once an hour.",
      },
    },
  },
  // ══ Lebanon — whole-country heat ranking (country "LB") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-lebanon", kind: "heat", country: "LB", wholeCountry: true, regionSlug: "lebanon", regionEn: "Lebanon", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Lebanon — Hottest Cities Live",
        label: "Lebanon",
        metaTitle: "Heatwave in Lebanon — live temperatures, hottest first",
        metaDesc: "Temperature ranking for Lebanon's cities, from the Bekaa Valley and the Litani corridor to the western slopes of Mount Lebanon, updated hour by hour.",
        lead: (d) => d.city
          ? `${d.city} now reads ${round(d.value!)} °C, the highest of any Lebanese city today. Penned between Mount Lebanon and the Anti-Lebanon range, the Bekaa Valley climbs hard through the afternoon and cools fast once the sun is off it, while the shore stays milder and far stickier. The full list runs to ${d.count} cities, re-sorted hourly.`
          : "Between the shore and the Bekaa, Lebanon runs two climates at once. When the first readings land, this ranking orders Zahle, Baalbek, Hermel, Chtaura and Aley by air temperature, hottest first, rebuilt every hour.",
      },
    },
  },
  // ══ Lebanon — whole-country sea-temperature ranking (country "LB") ════════════════════════════════════════════════════
  {
    slug: "sea-temperature-lebanon", kind: "sea", country: "LB", wholeCountry: true, regionSlug: "lebanon", regionEn: "Lebanon", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Lebanon — Live Ranking",
        label: "Lebanon",
        metaTitle: "Sea temperature in Lebanon — the warmest water today",
        metaDesc: "Bathing-water temperatures along Lebanon's Mediterranean shore, ranked warmest first for swimmers from Tripoli down to Tyre, and updated every hour.",
        lead: (d) => d.city
          ? `The warmest bathing water in Lebanon is off ${d.city}, at ${round(d.value!)} °C. This is the Levantine basin, the far eastern end of the Mediterranean, where the sea warms slowly through spring and then holds that warmth deep into autumn. Sea-surface temperatures for ${d.count} coastal cities, with a new order each hour.`
          : "Swimming conditions shift along the coast road from north to south. Once sea-surface readings arrive, this page ranks Batroun, Byblos, Jounieh, Damour and Sidon by water temperature, warmest first, checked hourly.",
      },
    },
  },
  // ══ Syria — whole-country heat ranking (country "SY") ═════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-syria", kind: "heat", country: "SY", wholeCountry: true, regionSlug: "syria", regionEn: "Syria", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Syria — Live Temperature Ranking",
        label: "Syria",
        metaTitle: "Heatwave in Syria — steppe heat against coastal air",
        metaDesc: "Live temperature ranking for Syria: where the day's extremes sit, from the Euphrates valley and the Badiya steppe to the cooler slopes above the coast.",
        lead: (d) => d.city
          ? `Of the ${d.count} Syrian cities on this list, ${d.city} sits at the top with ${round(d.value!)} °C. The low, dry ground of the Euphrates lowlands and the open Badiya steppe usually holds the day's extremes while the coastal range stays milder, and the order here changes hour by hour.`
          : "Syria's heat splits at the Jebel Ansariyah, sea air on one side and steppe on the other. Nothing can be ranked until the first observations land; after that Damascus, Aleppo, Homs, Deir ez-Zor and Latakia settle into temperature order.",
      },
    },
  },
  // ══ Colombia — whole-country rain ranking (country "CO") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-colombia", kind: "rain", country: "CO", wholeCountry: true, regionSlug: "colombia", regionEn: "Colombia", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Colombia — Live Nowcast",
        label: "Colombia",
        metaTitle: "Heavy rain in Colombia — where it is falling hardest",
        metaDesc: "Rainfall across Colombia's largest cities, ranked wettest first for the hours ahead: a quick read on where the downpours are landing, with hourly updates.",
        lead: (d) => d.city
          ? `Colombia's heaviest rain right now is over ${d.city}, where ${round(d.value!)} mm is forecast for the next couple of hours. Between the Chocó, where Quibdó ranks among the wettest inhabited places on Earth, and the storm-fed valleys of the interior, this live ranking lists the country's ${d.count} wettest cities, refreshed each hour.`
          : "Rain in Colombia comes in two wet seasons either side of the Intertropical Convergence Zone. This live ranking will order Quibdó, Buenaventura, Cali, Medellín and Villavicencio by the rain the nowcast expects.",
      },
    },
  },
  // ══ Colombia — whole-country heat ranking (country "CO") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-colombia", kind: "heat", country: "CO", wholeCountry: true, regionSlug: "colombia", regionEn: "Colombia", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Colombia — Live Temperatures",
        label: "Colombia",
        metaTitle: "Heatwave in Colombia — live ranking of the hottest cities",
        metaDesc: "A live temperature ranking of Colombia's biggest cities, sorted hottest first, so the day's real extreme is clear at a glance and tracked hour by hour.",
        lead: (d) => d.city
          ? `Nowhere in Colombia is warmer than ${d.city} at this hour, with the air at ${round(d.value!)} °C. Heat here belongs to the Caribbean plain and the Magdalena valley, from La Guajira down to the Tatacoa desert, not to the cool cities of the Cordillera Oriental. The ${d.count} hottest cities are re-sorted every hour.`
          : "Before the first readings arrive, nothing is ranked. Colombia's hottest air gathers in the Cesar and Sinú lowlands rather than on the plateaus, so watch Barranquilla, Santa Marta, Valledupar, Montería and Neiva.",
      },
    },
  },
  // ══ Venezuela — whole-country heat ranking (country "VE") ═════════════════════════════════════════════════════════════
  {
    slug: "heatwave-venezuela", kind: "heat", country: "VE", wholeCountry: true, regionSlug: "venezuela", regionEn: "Venezuela", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Venezuela — Live Heat Ranking",
        label: "Venezuela",
        metaTitle: "Heatwave in Venezuela — where the air is hottest now",
        metaDesc: "A live temperature ranking for anyone following Venezuela's dry-season heat, sorted hottest first across the country's main cities and updated every hour.",
        lead: (d) => d.city
          ? `${d.city} sits at the top of Venezuela's heat ranking, at ${round(d.value!)} °C. The heat pools in the Maracaibo basin, shut in by the Sierra de Perijá, and spreads east over the llanos towards the Orinoco. This live ranking covers the ${d.count} hottest cities and refreshes hourly.`
          : "Venezuela's dry season runs from December to April under the trade winds, and that is when the lowlands bake hardest. As soon as readings come in, Maracaibo, Barquisimeto, Barinas, Maturín and Ciudad Guayana will be listed hottest first.",
      },
    },
  },
  // ══ Ecuador — whole-country UV ranking (country "EC") ═════════════════════════════════════════════════════════════════
  {
    slug: "uv-index-ecuador", kind: "uv", country: "EC", wholeCountry: true, regionSlug: "ecuador", regionEn: "Ecuador", inSitemap: true,
    copy: {
      en: {
        title: "Equatorial Sun in Ecuador — Live UV Index",
        label: "Ecuador",
        metaTitle: "UV index in Ecuador — the strongest sun, city by city",
        metaDesc: "Live UV ranking for Ecuador, where the midday sun stands almost overhead all year and the sierra sits far above the haze; the order is redrawn each hour.",
        lead: (d) => d.city
          ? `Ecuador's UV peaks in ${d.city} right now, with a UV index of ${round(d.value!)}. On the equator the sun climbs close to vertical at midday in every month, and in the inter-Andean corridor above 2'500 m there is little atmosphere left to filter it. The ${d.count} strongest readings are listed here, refreshed hourly.`
          : "How hard is the sun working over the sierra today? As soon as readings arrive, this live page sorts Quito, Ambato, Riobamba, Cuenca, Loja and other cities by UV index, strongest at the top.",
      },
    },
  },
  // ══ Ecuador — whole-country rain ranking (country "EC") ═══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-ecuador", kind: "rain", country: "EC", wholeCountry: true, regionSlug: "ecuador", regionEn: "Ecuador", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Ecuador — Live Nowcast",
        label: "Ecuador",
        metaTitle: "Heavy rain in Ecuador — the wettest cities right now",
        metaDesc: "Live rainfall ranking for Ecuador: which cities are taking the heaviest downpours at this moment, from the Guayas plain to the Oriente, with hourly updates.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} mm in the nowcast window, ${d.city} is taking Ecuador's heaviest rain. The coastal plain has its wet months either side of the new year, while the Amazon slope of the Oriente stays damp the year round, so the two flanks rarely soak at the same time. The ${d.count} wettest cities are re-sorted every hour.`
          : "Coast or Amazon — where is it pouring hardest? Once the nowcast fills in, this page ranks Guayaquil, Esmeraldas, Santo Domingo, Machala, Nueva Loja and further cities by the rainfall expected next.",
      },
    },
  },
  // ══ Bolivia — whole-country UV ranking (country "BO") ═════════════════════════════════════════════════════════════════
  {
    slug: "uv-index-bolivia", kind: "uv", country: "BO", wholeCountry: true, regionSlug: "bolivia", regionEn: "Bolivia", inSitemap: true,
    copy: {
      en: {
        title: "UV at Altitude in Bolivia — Live Ranking",
        label: "Bolivia",
        metaTitle: "UV index in Bolivia — the high-altitude sun ranked live",
        metaDesc: "Which Bolivian cities stand under the harshest sun at this moment, and how much higher the altiplano reads than the eastern lowlands — re-checked every hour.",
        lead: (d) => d.city
          ? `Thin, dry altiplano air stops far less ultraviolet than air at sea level, and ${d.city} leads Bolivia with a UV index of ${round(d.value!)}. El Alto and Potosí stand near 4'000 m, each kilometre of altitude removing air that would otherwise absorb it, and the salares reflect it back up. The ranking runs to ${d.count} cities, rewritten hourly.`
          : "Few inhabited places sit as high as the Bolivian altiplano, and above the Cordillera Occidental there is less air still to blunt the sun. El Alto, La Paz, Potosí, Sucre and Tarija fill this page as soon as readings begin, fiercest sun first.",
      },
    },
  },
  // ══ Bolivia — whole-country cold ranking (country "BO") ═══════════════════════════════════════════════════════════════
  {
    slug: "cold-snap-bolivia", kind: "cold", country: "BO", wholeCountry: true, regionSlug: "bolivia", regionEn: "Bolivia", inSitemap: true,
    copy: {
      en: {
        title: "Altiplano Cold in Bolivia — Live Temperatures",
        label: "Bolivia",
        metaTitle: "Cold snap in Bolivia — where the thermometer sits lowest",
        metaDesc: "Live temperature ranking for Bolivia: clear nights on the high plateau and a surazo running north off the Chaco decide who is coldest, re-listed each hour.",
        lead: (d) => d.city
          ? `${d.city} tops Bolivia's cold ranking at ${round(d.value!)} °C. Cold here is altitude rather than winter in the European sense: the altiplano gives back its heat within hours of sunset, and when a surazo pushes north the chill reaches the Chaco and the llanos as well. The ${d.count} coldest cities are re-ordered as fresh readings come in.`
          : "Bolivia's cold sits high and arrives fast after dark. The moment observations come in, this page places Oruro, Cochabamba, Santa Cruz de la Sierra, Trinidad, Yacuiba and more in order of temperature, coldest first.",
      },
    },
  },
  // ══ Uruguay — whole-country heat ranking (country "UY") ═══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-uruguay", kind: "heat", country: "UY", wholeCountry: true, regionSlug: "uruguay", regionEn: "Uruguay", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Uruguay — Live City Ranking",
        label: "Uruguay",
        metaTitle: "Heatwave in Uruguay — live temperatures, hottest first",
        metaDesc: "Built for anyone tracking Uruguay's summer heat: the country's main cities placed in order of current temperature, sorted afresh every hour.",
        lead: (d) => d.city
          ? `Salto and Paysandú, on the Uruguay River littoral, usually hold the hottest air of the southern summer, and this hour ${d.city} comes first at ${round(d.value!)} °C. The heat there holds until a pampero pushes up from the south-west. The list runs to ${d.count} cities and is drawn up again each hour.`
          : "Uruguay's summer runs from December to February, and the heat gathers inland rather than on the shore. As soon as the first temperatures come in, Artigas, Rivera, Tacuarembó, Durazno and Montevideo are listed hottest first.",
      },
    },
  },
  // ══ Paraguay — whole-country heat ranking (country "PY") ══════════════════════════════════════════════════════════════
  {
    slug: "heatwave-paraguay", kind: "heat", country: "PY", wholeCountry: true, regionSlug: "paraguay", regionEn: "Paraguay", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Paraguay — Live Temperature Ranking",
        label: "Paraguay",
        metaTitle: "Heatwave in Paraguay — which cities are hottest today",
        metaDesc: "A live read on Paraguayan heat, from the dry Chaco to the Paraná valley in the east, with every major city placed in temperature order and updated hourly.",
        lead: (d) => d.city
          ? `Summer in Paraguay runs from December to February, and ${d.city} now records the country's highest temperature, ${round(d.value!)} °C. The Chaco, west of the Paraguay River, bakes harder than the humid east, and a hot, humid viento norte lifts readings until a cold front breaks it. A new hour brings a new order for all ${d.count} cities.`
          : "Which half of the country is hotter today, the dry Chaco or the humid east? The moment temperatures arrive, this page lists Asunción, Filadelfia, Mariscal Estigarribia, Concepción and Encarnación, hottest at the top.",
      },
    },
  },
  // ══ Costa Rica — whole-country rain ranking (country "CR") ════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-costa-rica", kind: "rain", country: "CR", wholeCountry: true, regionSlug: "costa-rica", regionEn: "Costa Rica", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Costa Rica — Live Ranking",
        label: "Costa Rica",
        metaTitle: "Heavy rain in Costa Rica — the wettest cities live",
        metaDesc: "The Costa Rican city due the most rain in the couple of hours ahead sits at the top here, with the rest of the ranking behind it and a new order every hour.",
        lead: (d) => d.city
          ? `${round(d.value!)} mm of rain is heading for ${d.city} before two hours are out, the highest figure in Costa Rica. The heaviest falls land on the southern Pacific, around the Osa peninsula and Golfo Dulce, where a temporal can hold for days, while the Valle Central shelters in the Talamanca's lee. The ${d.count}-city table reorders once an hour.`
          : "Costa Rica packs two rainfall regimes into a few hundred kilometres of mountains, which is why San José, Alajuela, Heredia, Puntarenas and Pérez Zeledón can end up in almost any order here. The table starts as soon as the data does.",
      },
    },
  },
  // ══ Panama — whole-country rain ranking (country "PA") ════════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-panama", kind: "rain", country: "PA", wholeCountry: true, regionSlug: "panama", regionEn: "Panama", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Panama — Live Tracker",
        label: "Panama",
        metaTitle: "Rain in Panama — where the downpours are heaviest now",
        metaDesc: "A short-range look at which Panamanian cities are under the heaviest rain for the hours ahead, not a seasonal picture, with the order checked again every hour.",
        lead: (d) => d.city
          ? `The wettest reading on Panama's board belongs to ${d.city}, at ${round(d.value!)} mm in the two hours the nowcast covers. Rain on the Chagres basin does more than wet the streets: it fills Gatún Lake, and the Canal's locks run on that water. The wet season runs from May to mid-December. ${d.count} cities, and the order turns over with the hour.`
          : "The Caribbean side of Panama barely knows a dry season, while the Pacific plains get a firm one from January. Colón, Changuinola, David, Santiago and La Chorrera take their places in the ranking below once the first millimetres are in.",
      },
    },
  },
  // ══ Panama — whole-country mugginess ranking (country "PA") ═══════════════════════════════════════════════════════════
  {
    slug: "mugginess-panama", kind: "mugginess", country: "PA", wholeCountry: true, regionSlug: "panama", regionEn: "Panama", inSitemap: true,
    copy: {
      en: {
        title: "Muggy Air in Panama — Live Dew Point Ranking",
        label: "Panama",
        metaTitle: "Dew point in Panama — where the air feels heaviest",
        metaDesc: "Live dew point ranking for Panama: where the air feels most oppressive right now, from the Gulf of Panama shore to the Azuero lowlands, refreshed each hour.",
        lead: (d) => d.city
          ? `Panama's air is at its heaviest in ${d.city}, with a dew point of ${round(d.value!)} °C. Dew point measures the moisture the air really holds — the clammy feel that relative humidity hides — and it eases only when dry-season trade winds sweep the Arco Seco. This ranking covers the ${d.count} muggiest cities, refreshed each hour.`
          : "Which coast feels heavier — the shore of the Gulf of Panama or the drier Azuero lowlands? As soon as readings arrive, this ranking sorts Panama City, Chitré, Las Tablas, Aguadulce and Penonomé by dew point.",
      },
    },
  },
  // ══ Guatemala — whole-country rain ranking (country "GT") ═════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-guatemala", kind: "rain", country: "GT", wholeCountry: true, regionSlug: "guatemala", regionEn: "Guatemala", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Guatemala — Live Rainfall Ranking",
        label: "Guatemala",
        metaTitle: "Heavy rain in Guatemala — the hours just ahead, ranked",
        metaDesc: "For anyone heading out shortly: Guatemalan cities placed in order of the rain the nowcast expects, wettest at the top, and re-ranked every hour.",
        lead: (d) => d.city
          ? `The nowcast puts ${round(d.value!)} mm over ${d.city}, more than anywhere else in Guatemala. Between May and October the wet season loads the Pacific piedmont above Escuintla and the Caribbean slope behind Izabal, while afternoon storms pile along the Sierra Madre. ${d.count} cities, and the ranking is remade each hour.`
          : "Guatemala's rains run from May to October, pausing mid-season for the canícula. Once the nowcast fills in, Guatemala City, Mixco, Quetzaltenango, Cobán and Puerto Barrios are ordered by the millimetres expected next.",
      },
    },
  },
  // ══ Cuba — whole-country heat ranking (country "CU") ══════════════════════════════════════════════════════════════════
  {
    slug: "heatwave-cuba", kind: "heat", country: "CU", wholeCountry: true, regionSlug: "cuba", regionEn: "Cuba", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Cuba — Live City Temperatures",
        label: "Cuba",
        metaTitle: "Heatwave in Cuba — the hottest cities right now",
        metaDesc: "Live heat ranking for Cuba: the Camagüey plains and the arid Guantánamo basin usually hold the day's highest readings, and the ranking is rebuilt every hour.",
        lead: (d) => d.city
          ? `The sea breeze cools Cuba's coasts through the afternoon while the interior slowly bakes, and at this hour it is ${d.city} that holds the highest reading, ${round(d.value!)} °C. Heat builds first over the Cauto valley and the low central plains. The ${d.count} hottest cities are listed here, re-ordered every hour.`
          : "Cuba's highest temperatures usually turn up inland or on the sheltered south coast rather than on the windward north. Havana, Holguín, Las Tunas and Bayamo are ranked here by air temperature, hottest first, with the order set again each hour.",
      },
    },
  },
  // ══ Cuba — whole-country wind ranking (country "CU") ══════════════════════════════════════════════════════════════════
  {
    slug: "storm-cuba", kind: "storm", country: "CU", wholeCountry: true, regionSlug: "cuba", regionEn: "Cuba", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Cuba — Live Wind Tracker",
        label: "Cuba",
        metaTitle: "Storms in Cuba — live wind speeds, city by city",
        metaDesc: "Current wind speed in each major Cuban city, strongest first, from the northern cays to the Windward Passage, with the ranking redone each hour.",
        lead: (d) => d.city
          ? `Every figure here is a measured wind speed, not a warning: ${d.city} leads at ${round(d.value!)} km/h. On a long, narrow island both coasts feel the easterly trades, though the Sierra Maestra shelters the south-eastern shore while Cabo San Antonio stands open to the Gulf. The ${d.count} windiest cities are re-sorted once an hour.`
          : "From June to November the tropics drive Cuba's wind; in winter it is the nortes, the cold fronts arriving from the north-west. As readings come in, this live board ranks Santiago de Cuba, Pinar del Río, Cienfuegos and Matanzas by wind speed.",
      },
    },
  },
  // ══ Dominican Republic — whole-country heat ranking (country "DO") ════════════════════════════════════════════════════
  {
    slug: "heatwave-dominican-republic", kind: "heat", country: "DO", wholeCountry: true, regionSlug: "dominican-republic", regionEn: "Dominican Republic", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in the Dominican Republic — Live Ranking",
        label: "Dominican Republic",
        metaTitle: "Heat in the Dominican Republic — hottest cities live",
        metaDesc: "Where the Dominican Republic's heat is concentrated right now: sheltered inland valleys usually beat the breezy coast, and the order is recalculated hourly.",
        lead: (d) => d.city
          ? `${round(d.value!)} °C puts ${d.city} at the head of the Dominican Republic's heat ranking right now. Heat gathers in the sheltered Cibao valley and in the semi-arid Hoya de Enriquillo, the basin around Lake Enriquillo that lies below sea level. The ${d.count} hottest cities are ranked here, with hourly updates.`
          : "Inland heat and coastal breeze rarely agree in the Dominican Republic. Once the first readings are in, the table below fills with Santiago, San Francisco de Macorís, San Juan de la Maguana and Barahona, hottest first.",
      },
    },
  },
  // ══ Dominican Republic — whole-country wind ranking (country "DO") ════════════════════════════════════════════════════
  {
    slug: "storm-dominican-republic", kind: "storm", country: "DO", wholeCountry: true, regionSlug: "dominican-republic", regionEn: "Dominican Republic", inSitemap: true,
    copy: {
      en: {
        title: "Storms in the Dominican Republic — Live Winds",
        label: "Dominican Republic",
        metaTitle: "Wind in the Dominican Republic — where it's blowing hardest",
        metaDesc: "Live wind ranking for the Dominican Republic: a plain reading of how hard the wind is blowing in each city, ordered from windiest down and rebuilt each hour.",
        lead: (d) => d.city
          ? `Right now the windiest city in the Dominican Republic is ${d.city}, at ${round(d.value!)} km/h. The hurricane season runs from June to November, and in winter cold fronts reach the north coast, while the Cordillera Central breaks up the flow inland. The ${d.count} windiest cities appear below, with a fresh sort every hour.`
          : "The Dominican Republic's wind comes mostly from the east, off the Atlantic either side of the Samaná peninsula. Once measurements land, this page will place Santo Domingo, Puerto Plata, La Romana and Higüey in order of wind speed.",
      },
    },
  },
  // ══ Jamaica — whole-country wind ranking (country "JM") ═══════════════════════════════════════════════════════════════
  {
    slug: "storm-jamaica", kind: "storm", country: "JM", wholeCountry: true, regionSlug: "jamaica", regionEn: "Jamaica", inSitemap: true,
    copy: {
      en: {
        title: "High Winds in Jamaica — Live Ranking",
        label: "Jamaica",
        metaTitle: "Wind in Jamaica — the windiest cities hour by hour",
        metaDesc: "A live look at where Jamaica's wind is strongest: the north-east trades, the summer tropics and the winter fronts, city by city, updated on the hour.",
        lead: (d) => d.city
          ? `Top of Jamaica's wind ranking is ${d.city}, where the air is moving at ${round(d.value!)} km/h. The north-east trades reach the Blue Mountains first and spill down towards the drier southern plains; the tropics add their own weather between June and November. The wind order across all ${d.count} cities reshuffles hour by hour.`
          : "Jamaica's breezes have names of their own — the Doctor Breeze off the sea by day, the Undertaker's Breeze off the hills at night. When readings arrive, this live list puts Kingston, Montego Bay, Spanish Town, Portmore and Mandeville in wind order.",
      },
    },
  },
  // ══ Honduras — whole-country rain ranking (country "HN") ══════════════════════════════════════════════════════════════
  {
    slug: "heavy-rain-honduras", kind: "rain", country: "HN", wholeCountry: true, regionSlug: "honduras", regionEn: "Honduras", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Honduras — Live Rainfall Ranking",
        label: "Honduras",
        metaTitle: "Rainfall in Honduras — live ranking of the wettest towns",
        metaDesc: "Honduras city by city as each nowcast lands: which places are getting soaked, which are staying dry, and by how much, with an hourly re-sort.",
        lead: (d) => d.city
          ? `The heaviest nowcast in Honduras covers ${d.city}, where ${round(d.value!)} mm is due inside two hours. The rain stays on the Caribbean flank — the Sula plain Mitch flooded in 1998, the Aguán valley behind it — where winter nortes keep it falling long after November closes the hurricane season. ${d.count} cities, changing places hour to hour.`
          : "Roatán and the Islas de la Bahía catch the same Caribbean moisture as the mainland coast, while Tegucigalpa sits high in a mountain basin. The first figures will rank San Pedro Sula, La Ceiba, El Progreso, Choluteca and the capital by rainfall.",
      },
    },
  },
  // ══ Denmark — whole-country WIND ranking (country "DK", kind storm, en) ══
  {
    slug: "storm-denmark", kind: "storm", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Denmark — Live Wind Ranking",
        label: "Denmark",
        metaTitle: "Storms in Denmark — the windiest towns live",
        metaDesc: "Live wind ranking for Denmark: which towns are taking the strongest wind as North Sea lows track across, from the Jutland dunes to the Sound, updated hourly.",
        lead: (d) => d.city
          ? `Denmark's strongest wind right now is at ${d.city}, ${round(d.value!)} km/h. Nothing on this coast breaks the fetch: a low crossing the North Sea meets the Jutland dunes head-on and carries straight through to the Sound. ${d.count} towns, re-sorted every hour.`
          : "Skagen, where the Skagerrak meets the Kattegat, usually wins a Danish blow — but a westerly reaches Esbjerg and Hvide Sande first. The ranking sorts them by wind speed as soon as the readings land.",
      },
      da: {
        title: "Storm i Danmark – live-vindrangliste",
        label: "Danmark",
        metaTitle: "Storm i Danmark – de mest blæsende byer live",
        metaDesc: "Live-vindrangliste for Danmark: hvor det blæser hårdest, når lavtrykkene trækker ind over Nordsøen, fra klitterne i Vestjylland til Øresund, opdateret hver time.",
        lead: (d) => d.city
          ? `Det blæser hårdest i Danmark ved ${d.city} lige nu, ${round(d.value!)} km/t. Intet afbryder strygelængden ud for den kyst: et lavtryk over Nordsøen rammer de jyske klitter direkte og fortsætter tværs over landet til Øresund. ${d.count} byer, sorteret på ny hver time.`
          : "Skagen, hvor Skagerrak møder Kattegat, plejer at vinde en dansk storm – men en vestenvind når Esbjerg og Hvide Sande først. Ranglisten sorterer dem efter vindhastighed, så snart målingerne er inde.",
      },
    },
  },
  // ══ Denmark — whole-country RAIN ranking (country "DK", kind rain, en) ══
  {
    slug: "heavy-rain-denmark", kind: "rain", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Denmark — Live Ranking",
        label: "Denmark",
        metaTitle: "Heavy rain in Denmark — the wettest towns live",
        metaDesc: "Live rain ranking for Denmark: where the next two hours bring the most rain, from a Jutland cloudburst to the drains of Copenhagen, updated hourly.",
        lead: (d) => d.city
          ? `${d.city} is taking Denmark's heaviest rain right now — ${round(d.value!)} mm due inside two hours. A skybrud does its damage in minutes here: the land is flat, so what falls has to go down the drains rather than run off somewhere else. ${d.count} towns ranked by rainfall, hour by hour.`
          : "Denmark's rain problem is drainage, not slope — the cloudburst of 2 July 2011 put roughly 150 mm on Copenhagen in about two hours. Once the nowcast arrives, this ranking sorts Aarhus, Odense, Aalborg, Copenhagen and the rest by millimetres.",
      },
      da: {
        title: "Kraftig regn i Danmark – live-rangliste",
        label: "Danmark",
        metaTitle: "Kraftig regn i Danmark – de vådeste byer live",
        metaDesc: "Live-regnrangliste for Danmark: hvor de næste to timer giver mest regn, fra et jysk skybrud til kloakkerne i København, opdateret hver time.",
        lead: (d) => d.city
          ? `${d.city} får Danmarks kraftigste regn lige nu – ${round(d.value!)} mm ventes inden for to timer. Et skybrud når at gøre skade på minutter her: landet er fladt, så det, der falder, skal ned gennem kloakkerne i stedet for at løbe væk et andet sted hen. ${d.count} byer efter nedbør, time for time.`
          : "Danmarks regnproblem er afvanding, ikke hældning – skybruddet den 2. juli 2011 lagde omkring 150 mm over København på cirka to timer. Så snart nowcastet er inde, sorterer ranglisten Aarhus, Odense, Aalborg, København og resten efter millimeter.",
      },
    },
  },
  // ══ Denmark — whole-country COLD ranking (country "DK", kind cold, en) ══
  {
    slug: "cold-snap-denmark", kind: "cold", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Denmark — Live Ranking",
        label: "Denmark",
        metaTitle: "Cold snap in Denmark — the coldest towns live",
        metaDesc: "Live cold ranking for Denmark: where the air is coldest as easterly air crosses the Baltic, from inland Jutland to the islands, updated hourly.",
        lead: (d) => d.city
          ? `${d.city} is Denmark's coldest town right now, at ${round(d.value!)} °C. Danish cold comes from the east, and the sea decides who feels it: inland Jutland gives up its warmth quickly, while the islands hold the water's heat a while longer. ${d.count} towns, sorted by temperature and updated hourly.`
          : "No part of Denmark lies more than about 52 km from salt water, so a cold snap here is really a question of how long the sea can hold out. The ranking places Karup, Billund, Aalborg, Copenhagen and the others once readings arrive.",
      },
      da: {
        title: "Kuldeperiode i Danmark – live-rangliste",
        label: "Danmark",
        metaTitle: "Kuldeperiode i Danmark – de koldeste byer live",
        metaDesc: "Live-kulderangliste for Danmark: hvor luften er koldest, når østenvinden kommer over Østersøen, fra det indre Jylland til øerne, opdateret hver time.",
        lead: (d) => d.city
          ? `${d.city} er Danmarks koldeste by lige nu med ${round(d.value!)} °C. Dansk kulde kommer østfra, og havet afgør, hvem der mærker den: det indre Jylland slipper hurtigt sin varme, mens øerne holder på vandets varme lidt længere. ${d.count} byer, sorteret efter temperatur og opdateret hver time.`
          : "Ingen del af Danmark ligger mere end omkring 52 km fra saltvand, så en kuldeperiode her er i virkeligheden et spørgsmål om, hvor længe havet kan holde stand. Ranglisten placerer Karup, Billund, Aalborg, København og de øvrige, når målingerne kommer ind.",
      },
    },
  },
  // ══ Denmark — whole-country SNOW ranking (country "DK", kind snow, en) ══
  {
    slug: "snow-denmark", kind: "snow", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Snow in Denmark — Live Ranking",
        label: "Denmark",
        metaTitle: "Snow in Denmark — the snowiest towns live",
        metaDesc: "Live snow ranking for Denmark: where the most fresh snow is falling, from Bornholm out in the Baltic to the open fields of Jutland, updated hourly.",
        lead: (d) => d.city
          ? `Most of Denmark's fresh snow is falling on ${d.city} — ${round(d.value!)} cm in the week ahead. Depth is only half the story on open Danish farmland: with no shelter to stop it, the wind rebuilds the drifts about as fast as the ploughs clear them. ${d.count} towns ranked by snowfall.`
          : "Bornholm sits far enough into the Baltic to take the full weight of an easterly snowfall — drifts closed it off for days in early 2010 — while Jutland usually gets the milder Atlantic version. Totals will rank the towns as soon as they land.",
      },
      da: {
        title: "Sne i Danmark – live-rangliste",
        label: "Danmark",
        metaTitle: "Sne i Danmark – de mest snefyldte byer live",
        metaDesc: "Live-snerangliste for Danmark: hvor der falder mest frisk sne, fra Bornholm ude i Østersøen til de åbne marker i Jylland, opdateret hver time.",
        lead: (d) => d.city
          ? `Mest nysne i Danmark falder over ${d.city} – ${round(d.value!)} cm i den kommende uge. Dybden er kun det halve af historien på åbent dansk landbrugsland: uden læ bygger vinden snedriverne op igen omtrent lige så hurtigt, som plovene rydder dem. ${d.count} byer efter snefald.`
          : "Bornholm ligger langt nok ude i Østersøen til at tage den fulde vægt af et snefald fra øst – fygningen lukkede øen af i dagevis i begyndelsen af 2010 – mens Jylland som regel får den mildere atlantiske udgave. Tallene rangordner byerne, så snart de er inde.",
      },
    },
  },
  // ══ Norway — whole-country WIND-CHILL ranking (country "NO", kind windChill, en) ══
  {
    slug: "wind-chill-norway", kind: "windChill", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Norway — Live Ranking",
        label: "Norway",
        metaTitle: "Wind chill in Norway — the coldest felt temperatures live",
        metaDesc: "Live wind-chill ranking for Norway: where it feels coldest once the wind is counted, from the Finnmark coast to the mountain plateaus, updated hourly.",
        lead: (d) => d.city
          ? `With the wind counted, the coldest place in Norway is ${d.city} at ${round(d.value!)} °C. On the Finnmark coast the thermometer is rarely the problem — it is the air coming off the Barents Sea that takes the last of the warmth with it. ${d.count} places, ranked by felt temperature and updated hourly.`
          : "The thermometer is the wrong instrument on an exposed Norwegian coast: −10 °C with a gale behind it empties a body faster than a still −30 °C inland ever will. This ranking sorts Norwegian places by felt temperature as soon as wind and temperature arrive together.",
      },
      nb: {
        title: "Vindavkjøling i Norge – sanntidsrangering",
        label: "Norge",
        metaTitle: "Vindavkjøling i Norge – de kaldeste følte temperaturene i sanntid",
        metaDesc: "Sanntidsrangering av vindavkjøling for Norge: hvor det kjennes kaldest når vinden er regnet med, fra Finnmarkskysten til fjellvidda, oppdatert hver time.",
        lead: (d) => d.city
          ? `Med vinden regnet med er ${d.city} det kaldeste stedet i Norge, ${round(d.value!)} °C. På Finnmarkskysten er det sjelden gradestokken som er problemet – det er lufta fra Barentshavet som tar med seg den siste varmen. ${d.count} steder, rangert etter følt temperatur og oppdatert hver time.`
          : "Gradestokken er feil måleinstrument på en utsatt norsk kyst: −10 °C med kuling bak seg tapper en kropp for varme fortere enn stille −30 °C i innlandet noen gang gjør. Denne rangeringen sorterer norske steder etter følt temperatur så snart vind og temperatur kommer inn sammen.",
      },
    },
  },
  // ══ Norway — whole-country RAIN ranking (country "NO", kind rain, en) ══
  {
    slug: "heavy-rain-norway", kind: "rain", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Norway — Live Ranking",
        label: "Norway",
        metaTitle: "Heavy rain in Norway — the wettest towns live",
        metaDesc: "Live rain ranking for Norway: where the next two hours bring the most rain as Atlantic moisture climbs the western slopes, updated hourly.",
        lead: (d) => d.city
          ? `Norway's wettest place this hour is ${d.city}, with ${round(d.value!)} mm expected inside two hours. The mechanism never changes on this coast: moist Atlantic air meets the first mountain wall, has nowhere to go but up, and up means rain. ${d.count} towns, re-ranked every hour.`
          : "Bergen takes around 2,250 mm a year and once went 85 straight days without a dry one — the western slopes wring out every Atlantic front that reaches them. The ranking sorts Bergen, Ålesund, Florø, Stavanger and the rest by millimetres once the nowcast lands.",
      },
      nb: {
        title: "Kraftig regn i Norge – sanntidsrangering",
        label: "Norge",
        metaTitle: "Kraftig regn i Norge – de våteste stedene i sanntid",
        metaDesc: "Regnrangering i sanntid for Norge: hvor de neste to timene gir mest regn når atlantisk fuktighet presses opp mot fjellene i vest, oppdatert hver time.",
        lead: (d) => d.city
          ? `Det våteste stedet i Norge denne timen er ${d.city}, med ${round(d.value!)} mm ventet innen to timer. Mekanismen er alltid den samme på denne kysten: fuktig atlanterhavsluft møter den første fjellveggen, har ingen annen vei enn opp, og opp betyr regn. ${d.count} steder, rangert på nytt hver time.`
          : "Bergen får rundt 2 250 mm i året og hadde en gang 85 dager på rad uten en tørr dag – vestsiden vrir ut hver atlantisk front som når fram. Rangeringen sorterer Bergen, Ålesund, Florø, Stavanger og resten etter millimeter så snart nowcastet er inne.",
      },
    },
  },
  // ══ Norway — whole-country FROST ranking (country "NO", kind frost, en) ══
  {
    slug: "frost-norway", kind: "frost", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Norway — Live Ranking",
        label: "Norway",
        metaTitle: "Frost in Norway — the coldest nights live",
        metaDesc: "Live frost ranking for Norway: where tonight's low is deepest, from the inland valleys where cold air pools to the northern plateaus, updated hourly.",
        lead: (d) => d.city
          ? `Tonight's hardest frost in Norway is at ${d.city}, where the low reaches ${round(d.value!)} °C. Cold air is heavy and Norway is built of valleys: on a clear, calm night it drains off the slopes and settles on the valley floor, which is why the records are inland and never on the coast. ${d.count} places ranked by overnight low.`
          : "Norway's cold record, −51.4 °C, was set at Karasjok on New Year's Day 1886 in exactly this way — a clear night, no wind, and a valley floor for the cold to collect in. Tonight's lows will be ranked as soon as the forecasts arrive.",
      },
      nb: {
        title: "Frost i Norge – sanntidsrangering",
        label: "Norge",
        metaTitle: "Frost i Norge – de kaldeste nettene i sanntid",
        metaDesc: "Frostrangering i sanntid for Norge: hvor natta blir kaldest, fra innlandsdalene der kaldlufta samler seg til viddene i nord, oppdatert hver time.",
        lead: (d) => d.city
          ? `Den hardeste frosten i Norge i natt får ${d.city}, der minimumet når ${round(d.value!)} °C. Kald luft er tung og Norge er bygd av daler: en klar, vindstille natt renner den nedover liene og legger seg i bunnen, og det er derfor rekordene står i innlandet og aldri på kysten. ${d.count} steder rangert etter nattens minimum.`
          : "Norges kulderekord, −51,4 °C, ble satt i Karasjok nyttårsdag 1886 på nøyaktig denne måten – klar natt, vindstille, og en dalbunn for kulda å samle seg i. Nattens minimumer rangeres så snart varslene er inne.",
      },
    },
  },
  // ══ Sweden — whole-country WIND ranking (country "SE", kind storm, en) ══
  {
    slug: "storm-sweden", kind: "storm", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Sweden — Live Wind Ranking",
        label: "Sweden",
        metaTitle: "Storms in Sweden — the windiest towns live",
        metaDesc: "Live wind ranking for Sweden: which towns are taking the strongest wind as Atlantic lows cross, from the Skåne coast to the Bothnian shore, updated hourly.",
        lead: (d) => d.city
          ? `${d.city} is taking Sweden's strongest wind at ${round(d.value!)} km/h. Sweden's damaging storms arrive from the south-west and reach the forest belt before anything else — Gudrun felled some 75 million cubic metres of timber in a single January night in 2005. ${d.count} towns, sorted by wind speed.`
          : "The exposed west coast around Gothenburg usually posts the highest numbers, but it is Småland's forests that pay for a south-westerly. Once readings arrive, this ranking sorts Sweden's towns by wind speed.",
      },
      sv: {
        title: "Storm i Sverige – vindranking i realtid",
        label: "Sverige",
        metaTitle: "Storm i Sverige – de blåsigaste orterna live",
        metaDesc: "Liveranking efter vind för Sverige: var det blåser hårdast när atlantiska lågtryck drar in, från Skånes kust till Bottenvikens stränder, uppdaterad varje hel timme.",
        lead: (d) => d.city
          ? `Just nu blåser det hårdast i Sverige i ${d.city}, ${round(d.value!)} km/h. De svenska stormar som gör skada kommer sydvästifrån och når skogsbältet före allt annat – Gudrun fällde omkring 75 miljoner kubikmeter virke på en enda januarinatt 2005. ${d.count} orter, sorterade efter vindhastighet.`
          : "Den utsatta västkusten kring Göteborg brukar visa de högsta siffrorna, men det är Smålands skogar som får betala för en sydvästlig storm. Så snart mätvärdena finns sorterar rankingen de svenska orterna efter vindhastighet.",
      },
    },
  },
  // ══ Sweden — whole-country HEAT ranking (country "SE", kind heat, en) ══
  {
    slug: "heatwave-sweden", kind: "heat", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Heatwave in Sweden — Live Temperatures",
        label: "Sweden",
        metaTitle: "Heatwave in Sweden — the hottest towns live",
        metaDesc: "Live heat ranking for Sweden: the warmest towns from the Skåne plains to the Mälaren valley — and how far north the heat is reaching, updated hourly.",
        lead: (d) => d.city
          ? `Sweden's warmest town right now is ${d.city} at ${round(d.value!)} °C. Swedish heat is a long-daylight business: at this latitude midsummer gives Stockholm more than eighteen hours of sun, and the short nights never quite hand the warmth back. ${d.count} towns ranked by temperature, updated hourly.`
          : "The summer of 2018 pushed 30 °C past the Arctic Circle and set the forests alight — Swedish heat has not been only a southern story for some time. The ranking sorts Malmö, Växjö, Stockholm, Uppsala and towns a good deal further north once readings arrive.",
      },
      sv: {
        title: "Värmebölja i Sverige – temperaturer i realtid",
        label: "Sverige",
        metaTitle: "Värmebölja i Sverige – de varmaste orterna live",
        metaDesc: "Liveranking efter värme för Sverige: de varmaste orterna från Skånes slätter till Mälardalen – och hur långt norrut värmen når, uppdaterad varje hel timme.",
        lead: (d) => d.city
          ? `Sveriges varmaste ort just nu är ${d.city} med ${round(d.value!)} °C. Svensk värme handlar om långt dagsljus: på den här breddgraden ger midsommaren Stockholm över arton timmars sol, och de korta nätterna hinner aldrig riktigt lämna tillbaka värmen. ${d.count} orter rangordnade efter temperatur, uppdaterade varje timme.`
          : "Sommaren 2018 gav 30 °C norr om polcirkeln och satte skogarna i brand – svensk värme har inte varit enbart en sydsvensk angelägenhet på länge. Rankingen sorterar Malmö, Växjö, Stockholm, Uppsala och orter en bra bit längre norrut så snart mätvärdena kommer in.",
      },
    },
  },
  // ══ Sweden — whole-country WIND-CHILL ranking (country "SE", kind windChill, en) ══
  {
    slug: "wind-chill-sweden", kind: "windChill", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Sweden — Live Ranking",
        label: "Sweden",
        metaTitle: "Wind chill in Sweden — the coldest felt temperatures live",
        metaDesc: "Live wind-chill ranking for Sweden: where it feels coldest once the wind is counted, from the Norrland interior to the exposed Bothnian coast, updated hourly.",
        lead: (d) => d.city
          ? `It feels coldest in Sweden at ${d.city} right now — ${round(d.value!)} °C once the wind is counted. Inland Norrland supplies the low numbers, but it is the open Bothnian coast that turns a merely cold day into one you cannot stand still in. ${d.count} places ranked by felt temperature.`
          : "Swedish winter has two quite different faces: the dry, still, very deep cold of the interior, and the wind off the Gulf of Bothnia that makes a milder reading feel far worse. This ranking measures the second one, as soon as wind and temperature land together.",
      },
      sv: {
        title: "Vindavkylning i Sverige – liveranking",
        label: "Sverige",
        metaTitle: "Vindavkylning i Sverige – de kallaste upplevda temperaturerna live",
        metaDesc: "Liveranking av vindavkylning för Sverige: var det känns kallast när vinden räknas in, från Norrlands inland till den öppna Bottenvikskusten, uppdaterad varje hel timme.",
        lead: (d) => d.city
          ? `Kallast känns det i Sverige vid ${d.city} just nu – ${round(d.value!)} °C med vinden inräknad. Norrlands inland levererar de låga talen, men det är den öppna Bottenvikskusten som gör en bara kall dag till en man inte kan stå stilla i. ${d.count} platser rangordnade efter upplevd temperatur.`
          : "Den svenska vintern har två helt olika ansikten: inlandets torra, stilla och mycket djupa kyla, och vinden från Bottniska viken som får ett mildare värde att kännas långt värre. Den här rankingen mäter det andra, så snart både vind- och temperaturvärdena har kommit in.",
      },
    },
  },
  // ══ Sweden — whole-country RAIN ranking (country "SE", kind rain, en) ══
  {
    slug: "heavy-rain-sweden", kind: "rain", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Sweden — Live Ranking",
        label: "Sweden",
        metaTitle: "Heavy rain in Sweden — the wettest towns live",
        metaDesc: "Live rain ranking for Sweden: where the next two hours bring the most rain, from stalled summer storms inland to Atlantic fronts on the west coast, updated hourly.",
        lead: (d) => d.city
          ? `The nowcast puts Sweden's heaviest rain on ${d.city}: ${round(d.value!)} mm within two hours. Sweden's worst rain is not the frontal kind that soaks the west coast for a day — it is the summer storm that stops moving over one town, as Gävle found in August 2021 with over 160 mm in a night. ${d.count} towns, re-sorted hourly.`
          : "A stalled thunderstorm can put a month of rain on one Swedish town while the next one stays dry — which is why this is ranked town by town rather than by region. Figures follow as soon as the nowcast lands.",
      },
      sv: {
        title: "Kraftigt regn i Sverige – liveranking",
        label: "Sverige",
        metaTitle: "Kraftigt regn i Sverige – de blötaste orterna live",
        metaDesc: "Liveranking efter regn för Sverige: var de närmaste två timmarna ger mest regn, från stillastående sommaråskväder i inlandet till atlantiska fronter på västkusten, uppdaterad varje hel timme.",
        lead: (d) => d.city
          ? `Nowcasten lägger Sveriges kraftigaste regn på ${d.city}: ${round(d.value!)} mm inom två timmar. Sveriges värsta regn är inte den frontala sorten som blöter ner västkusten en hel dag – det är sommarovädret som slutar röra sig över en enda ort, som Gävle fick erfara i augusti 2021 med över 160 mm på en natt. ${d.count} orter, omsorterade varje timme.`
          : "Ett stillastående åskväder kan lägga en månads regn på en svensk ort medan grannorten förblir torr – därför rangordnas det här ort för ort och inte länsvis. Siffrorna följer så snart nowcasten är inne.",
      },
    },
  },
  // ══ Iceland — whole-country COLD ranking (country "IS", kind cold, en) ══
  {
    slug: "cold-snap-iceland", kind: "cold", country: "IS", wholeCountry: true, regionSlug: "iceland", regionEn: "Iceland", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Iceland — Live Ranking",
        label: "Iceland",
        metaTitle: "Cold snap in Iceland — the coldest places live",
        metaDesc: "Live cold ranking for Iceland: where the air is coldest right now, from the inland highlands to the current-warmed coast, updated hourly.",
        lead: (d) => d.city
          ? `The coldest air in Iceland is sitting over ${d.city} at ${round(d.value!)} °C. Iceland reaches 66° north and ought to be far colder than it is — the Irminger Current keeps the coast unreasonably mild, so the real cold lives inland, away from the water. ${d.count} places sorted by temperature.`
          : "Reykjavík's January average is milder than Warsaw's, a city twelve degrees of latitude further south — that is the ocean's doing. Away from the coast the arithmetic changes completely, and the ranking will show by how much once readings arrive.",
      },
      is: {
        title: "Kuldakast á Íslandi – rauntímaröðun",
        label: "Ísland",
        metaTitle: "Kuldakast á Íslandi – köldustu staðirnir í rauntíma",
        metaDesc: "Rauntímaröðun eftir kulda fyrir Ísland: hvar loftið er kaldast núna, frá hálendinu inn til landsins að ströndinni sem hafstraumurinn heldur mildri, uppfært á klukkustundar fresti.",
        lead: (d) => d.city
          ? `Kaldasta loftið á Íslandi liggur núna yfir ${d.city}, ${round(d.value!)} °C. Ísland nær 66. breiddargráðu og ætti að vera miklu kaldara en það er – Irmingerstraumurinn heldur ströndinni ósanngjarnlega mildri, svo raunverulegi kuldinn býr inn til landsins, fjarri sjónum. ${d.count} staðir raðað eftir hita.`
          : "Janúarmeðaltalið í Reykjavík er mildara en í Varsjá, borg tólf breiddargráðum sunnar – það er verk hafsins. Fjarri ströndinni breytist reikningsdæmið algjörlega, og listinn sýnir hversu mikið um leið og mælingar berast.",
      },
    },
  },
  // ══ Iceland — whole-country SNOW ranking (country "IS", kind snow, en) ══
  {
    slug: "snow-iceland", kind: "snow", country: "IS", wholeCountry: true, regionSlug: "iceland", regionEn: "Iceland", inSitemap: true,
    copy: {
      en: {
        title: "Snow in Iceland — Live Ranking",
        label: "Iceland",
        metaTitle: "Snow in Iceland — the snowiest places live",
        metaDesc: "Live snow ranking for Iceland: where the most fresh snow is falling, from the Tröllaskagi peninsula in the north to the mountain passes, updated hourly.",
        lead: (d) => d.city
          ? `Iceland's heaviest snowfall is at ${d.city} — ${round(d.value!)} cm in the week ahead. The north takes most of it: the fjords of Tröllaskagi hold snow into summer, while Reykjavík on the mild south-west shore spends the winter switching between rain and slush. ${d.count} places ranked by snowfall.`
          : "In Iceland the question is rarely how deep the snow is but which road it closes — Öxnadalsheiði and the northern passes shut on a snowfall the capital would barely notice. Totals will rank the places as soon as they land.",
      },
      is: {
        title: "Snjór á Íslandi – rauntímaröðun",
        label: "Ísland",
        metaTitle: "Snjór á Íslandi – snjóþyngstu staðirnir í rauntíma",
        metaDesc: "Rauntímaröðun eftir snjó fyrir Ísland: hvar mestur nýsnjór fellur, frá Tröllaskaga norðanlands að fjallvegunum, uppfært á klukkustundar fresti.",
        lead: (d) => d.city
          ? `Mesta snjókoman á Íslandi er við ${d.city} – ${round(d.value!)} cm í komandi viku. Norðrið fær bróðurpartinn: firðirnir á Tröllaskaga halda snjó fram á sumar, meðan Reykjavík á mildri suðvesturströndinni skiptist á rigningu og krapa allan veturinn. ${d.count} staðir raðað eftir snjókomu.`
          : "Á Íslandi snýst spurningin sjaldan um dýptina heldur um hvaða veg snjórinn lokar – Öxnadalsheiði og norðanverðir fjallvegir loka í snjókomu sem höfuðborgin tæki varla eftir. Tölurnar raða stöðunum um leið og þær berast.",
      },
    },
  },
  // ══ Iceland — whole-country WIND-CHILL ranking (country "IS", kind windChill, en) ══
  {
    slug: "wind-chill-iceland", kind: "windChill", country: "IS", wholeCountry: true, regionSlug: "iceland", regionEn: "Iceland", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Iceland — Live Ranking",
        label: "Iceland",
        metaTitle: "Wind chill in Iceland — the coldest felt temperatures live",
        metaDesc: "Live wind-chill ranking for Iceland: where it feels coldest once the wind is counted — the figure that matters more here than the thermometer, updated hourly.",
        lead: (d) => d.city
          ? `${d.city} has Iceland's harshest wind chill at the moment: ${round(d.value!)} °C. Temperature alone tells you very little on this island — a mild 2 °C with a full gale behind it strips warmth faster than a still −10 °C in shelter. ${d.count} places, ranked by what it actually feels like.`
          : "Icelandic forecasts lead with the wind for a reason: the thermometer rarely goes very low, and the wind almost always does the damage. This ranking puts the two together, as soon as both readings arrive.",
      },
      is: {
        title: "Vindkæling á Íslandi – rauntímaröðun",
        label: "Ísland",
        metaTitle: "Vindkæling á Íslandi – kaldasta upplifaða hitastigið í rauntíma",
        metaDesc: "Rauntímaröðun eftir vindkælingu fyrir Ísland: hvar kaldast er þegar vindurinn er talinn með – talan sem skiptir hér meira máli en hitamælirinn, uppfært á klukkustundar fresti.",
        lead: (d) => d.city
          ? `${d.city} býr við hörðustu vindkælingu landsins núna: ${round(d.value!)} °C. Hitinn einn og sér segir sáralítið á þessari eyju – mild 2 °C með fullum stormi á eftir sér ná hlýjunni af manni hraðar en logn og −10 °C í skjóli. ${d.count} staðir, raðað eftir því hvernig það er í raun.`
          : "Íslenskar veðurspár byrja á vindinum af ástæðu: hitamælirinn fer sjaldan mjög lágt, en vindurinn veldur nánast alltaf skaðanum. Þessi listi leggur tvennt saman um leið og báðar mælingar berast.",
      },
    },
  },
  // ══ Iceland — whole-country RAIN ranking (country "IS", kind rain, en) ══
  {
    slug: "heavy-rain-iceland", kind: "rain", country: "IS", wholeCountry: true, regionSlug: "iceland", regionEn: "Iceland", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Iceland — Live Ranking",
        label: "Iceland",
        metaTitle: "Heavy rain in Iceland — the wettest places live",
        metaDesc: "Live rain ranking for Iceland: where the next two hours bring the most rain, from the south coast under the ice caps to the drier north, updated hourly.",
        lead: (d) => d.city
          ? `Right now the rain is heaviest at ${d.city} in Iceland — ${round(d.value!)} mm inside two hours. The south coast catches nearly all of it: Atlantic air runs straight into Mýrdalsjökull and Vatnajökull and drops its water climbing over them, which leaves the north in the rain shadow behind. ${d.count} places, updated hourly.`
          : "Vík í Mýrdal takes well over 2,000 mm a year while Akureyri, a few hundred kilometres north behind the ice caps, gets a small fraction of it. The ranking will show today's split once the nowcast lands.",
      },
      is: {
        title: "Úrhelli á Íslandi – rauntímaröðun",
        label: "Ísland",
        metaTitle: "Úrhelli á Íslandi – blautustu staðirnir í rauntíma",
        metaDesc: "Rauntímaröðun eftir úrkomu fyrir Ísland: hvar næstu tvær klukkustundir gefa mesta rigningu, frá suðurströndinni undir jöklunum að þurrara norðrinu, uppfært á klukkustundar fresti.",
        lead: (d) => d.city
          ? `Núna rignir mest við ${d.city} – ${round(d.value!)} mm innan tveggja klukkustunda. Suðurströndin fær nánast allt: Atlantshafsloft gengur beint á Mýrdalsjökul og Vatnajökul og fellir vatnið á leiðinni upp, sem skilur norðrið eftir í regnskugganum. ${d.count} staðir, uppfært á klukkustundar fresti.`
          : "Vík í Mýrdal fær vel yfir 2.000 mm á ári meðan Akureyri, nokkur hundruð kílómetrum norðar bak við jöklana, fær brot af því. Listinn sýnir skiptinguna í dag um leið og spáin berst.",
      },
    },
  },
  // ══ China — whole-country RAIN ranking (country "CN", kind rain, en) ══
  {
    slug: "heavy-rain-china", kind: "rain", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in China — Live Ranking",
        label: "China",
        metaTitle: "Heavy rain in China — the wettest cities live",
        metaDesc: "Live rain ranking for China: where the next two hours bring the most rain, from the Yangtze basin under the meiyu front to the southern coast, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in China right now is over ${d.city}, with ${round(d.value!)} mm due inside two hours. From June the meiyu front stalls across the Yangtze — a band of rain that can sit over the same provinces for weeks, which is why the country's worst floods are a summer story. ${d.count} cities, re-sorted every hour.`
          : "The plum-rain front parks itself along the Yangtze each June and barely moves, while the far south is already into typhoon season. Once the nowcast lands, this ranking sorts Shanghai, Wuhan, Chongqing, Guangzhou and the rest by millimetres.",
      },
      zh: {
        title: "中国强降雨——实时排行",
        label: "中国",
        metaTitle: "中国强降雨：雨量最大的城市实时排行",
        metaDesc: "中国实时降雨排行：未来两小时哪里雨最大，从梅雨锋下的长江流域到南方沿海，每小时更新。",
        lead: (d) => d.city
          ? `此刻中国雨势最强的是${d.city}，未来两小时预计 ${round(d.value!)} mm。入梅之后，梅雨锋常常横亘长江一线滞留不动——同一片省份可以连下数周，这也是全国最严重的洪涝多发生在夏天的原因。${d.count} 座城市，每小时重新排序。`
          : "每年六月梅雨锋在长江沿线停住几乎不挪窝，而华南早已进入台风季。临近预报一到，这份排行就把上海、武汉、重庆、广州等按毫米排开。",
      },
    },
  },
  // ══ China — whole-country WIND ranking (country "CN", kind storm, en) ══
  {
    slug: "storm-china", kind: "storm", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Typhoons and Storms in China — Live Wind Ranking",
        label: "China",
        metaTitle: "Typhoons and storms in China — the windiest cities live",
        metaDesc: "Live wind ranking for China: which cities are taking the strongest wind as typhoons come ashore on the south-east coast, from Hainan to the Yangtze delta, updated hourly.",
        lead: (d) => d.city
          ? `China's strongest wind right now is at ${d.city}, ${round(d.value!)} km/h. The south-east coast takes seven or eight landfalling typhoons in an average year, and the warm water that feeds them runs the whole way from Hainan up to the Yangtze delta. ${d.count} cities, sorted by wind speed.`
          : "Guangdong, Fujian and Zhejiang face the open Pacific and take most of what a season sends; Hainan sits furthest out in it. Readings will rank them by wind speed as soon as they arrive.",
      },
      zh: {
        title: "中国台风与大风——实时风速排行",
        label: "中国",
        metaTitle: "中国台风与大风：风力最强的城市实时排行",
        metaDesc: "中国实时风速排行：台风在东南沿海登陆时哪里风最猛，从海南到长江三角洲，每小时更新。",
        lead: (d) => d.city
          ? `中国此刻风最猛的是${d.city}，${round(d.value!)} km/h。常年有七八个台风在东南沿海登陆，而给它们供能的暖水一路从海南延伸到长江三角洲。${d.count} 座城市按风速排序。`
          : "广东、福建、浙江正对开阔的太平洋，一个台风季的大部分都由它们承受，海南则挺在最外面。实测值一到，就按风速把它们排开。",
      },
    },
  },
  // ══ China — whole-country COLD ranking (country "CN", kind cold, en) ══
  {
    slug: "cold-snap-china", kind: "cold", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Cold Wave in China — Live Ranking",
        label: "China",
        metaTitle: "Cold wave in China — the coldest cities live",
        metaDesc: "Live cold ranking for China: where the air is coldest as Siberian air pushes south, from Heilongjiang to the Yangtze, updated hourly.",
        lead: (d) => d.city
          ? `The coldest city in China right now is ${d.city} at ${round(d.value!)} °C. A cold wave pushes down out of Siberia and crosses the whole country in a few days: Harbin feels it first and hardest, and the line where it finally stalls is usually somewhere near the Yangtze. ${d.count} cities, sorted by temperature and updated hourly.`
          : "China's heating line follows the Qinling mountains and the Huai river — north of it buildings have central heating, south of it they do not, which is why the same cold wave is lived so differently on either side. The ranking will place Harbin, Shenyang, Beijing, Shanghai and more once readings arrive.",
      },
      zh: {
        title: "中国寒潮——实时排行",
        label: "中国",
        metaTitle: "中国寒潮：最冷的城市实时排行",
        metaDesc: "中国实时低温排行：西伯利亚冷空气南下时哪里最冷，从黑龙江到长江，每小时更新。",
        lead: (d) => d.city
          ? `中国此刻最冷的城市是${d.city}，${round(d.value!)} °C。一股寒潮从西伯利亚压下来，几天之内就能纵贯全国：哈尔滨最先也最重地挨上，而它最终停住的那条线，通常落在长江附近。${d.count} 座城市按气温排序，每小时更新。`
          : "中国的供暖线沿着秦岭和淮河：以北的楼房有集中供暖，以南没有——同一股寒潮跨过这条线，两边过的日子完全不一样。实测值一到，排行就会给出哈尔滨、沈阳、北京、上海等城市的名次。",
      },
    },
  },
  // ══ China — whole-country DUST ranking (country "CN", kind dust, en) ══
  {
    slug: "dust-storm-china", kind: "dust", country: "CN", wholeCountry: true, regionSlug: "china", regionEn: "China", inSitemap: true,
    copy: {
      en: {
        title: "Sandstorms in China — Live Ranking",
        label: "China",
        metaTitle: "Sandstorms in China — where the dust is thickest live",
        metaDesc: "Live desert-dust ranking for China: where the air carries the most sand as spring winds lift the Gobi, from Inner Mongolia to Beijing, updated hourly.",
        lead: (d) => d.city
          ? `The thickest dust in China right now is over ${d.city}, at ${round(d.value!)} µg/m³. Spring is sandstorm season: a cold front crossing the Gobi and the Taklamakan lifts the surface and carries it east, and Beijing has woken under an orange sky more than once in April. ${d.count} cities ranked by desert-dust concentration.`
          : "This ranks the sand itself rather than general pollution — the CAMS desert-dust field, so a spring storm off the Gobi shows up as what it is instead of being folded into the AQI. Figures follow as soon as the model run lands.",
      },
      zh: {
        title: "中国沙尘暴——实时排行",
        label: "中国",
        metaTitle: "中国沙尘暴：沙尘最浓的城市实时排行",
        metaDesc: "中国实时沙尘排行：春季大风扬起戈壁沙源时哪里空气里的沙最多，从内蒙古到北京，每小时更新。",
        lead: (d) => d.city
          ? `中国此刻沙尘最浓的是${d.city}，${round(d.value!)} µg/m³。春天是沙尘暴的季节：冷锋扫过戈壁和塔克拉玛干，把地表的沙扬起来一路东送，北京不止一次在四月的橙色天空下醒来。${d.count} 座城市按沙尘浓度排序。`
          : "这里排的是沙本身，不是笼统的污染——用的是 CAMS 的沙尘场，所以一场戈壁来的春季沙暴会以它本来的样子出现，而不是被并进 AQI 里。模式一跑完，数字就跟上。",
      },
    },
  },
  // ══ Brazil — whole-country STORM ranking (country "BR") ══
  {
    slug: "storm-brazil", kind: "storm", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Brazil — Live Wind Ranking",
        label: "Brazil",
        metaTitle: "Storms in Brazil — the windiest cities live",
        metaDesc: "Live wind ranking for Brazil: which cities are taking the strongest wind as southern cyclones spin up off the coast, from Rio Grande do Sul to the São Paulo seaboard, updated hourly.",
        lead: (d) => d.city
          ? `Brazil's strongest wind right now is at ${d.city}, ${round(d.value!)} km/h. The damaging systems form in the south, where cold air off the Pampas meets warm Atlantic water — the same setup that produced Catarina in 2004, the only hurricane ever recorded in the South Atlantic. ${d.count} cities, sorted by wind speed.`
          : "The Amazon rarely blows hard; the south does. Santa Catarina and Rio Grande do Sul take the extratropical cyclones that spin up off this coast every winter. The ranking sorts Brazil's cities by wind speed once readings arrive.",
      },
    },
  },
  // ══ Brazil — whole-country FIRE ranking (country "BR") ══
  {
    slug: "fire-brazil", kind: "fire", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Fire Danger in Brazil — Live Ranking",
        label: "Brazil",
        metaTitle: "Fire danger in Brazil — where the risk is highest live",
        metaDesc: "Live fire-danger ranking for Brazil: where heat, dryness and wind combine into the highest risk right now, from the Cerrado to the southern Amazon, updated hourly.",
        lead: (d) => d.city
          ? `The highest fire danger in Brazil right now is at ${d.city}, scoring ${round(d.value!)}. The dangerous months are August and September, when the Cerrado has been dry for weeks and the wind picks up — and the arc of clearing along the southern Amazon burns in the same window. ${d.count} cities ranked by fire-danger score.`
          : "This combines temperature, humidity, wind and the days since rain into one number, because no single one of them starts a fire season. Figures follow for the Cerrado, the Pantanal and the southern Amazon as soon as readings land.",
      },
    },
  },
  // ══ Brazil — whole-country DROUGHT ranking (country "BR") ══
  {
    slug: "dry-spell-brazil", kind: "drought", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Brazil — Live Ranking",
        label: "Brazil",
        metaTitle: "Dry spell in Brazil — the longest run without rain live",
        metaDesc: "Live dry-spell ranking for Brazil: where it has gone longest without rain, from the semi-arid sertão of the Northeast to the southern plains, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Brazil is at ${d.city}, now ${round(d.value!)} days since the last real rain. The sertão of the Northeast lives with this: a semi-arid interior the size of France where the rains fail often enough that the whole region is built around the possibility. ${d.count} cities ranked by days since rain.`
          : "The Northeast's drought of 2012 to 2018 ran for six years and emptied reservoirs across nine states. This ranks the current run city by city, counting days since the last millimetre, as soon as the readings arrive.",
      },
    },
  },
  // ══ Mexico — whole-country RAIN ranking (country "MX") ══
  {
    slug: "heavy-rain-mexico", kind: "rain", country: "MX", wholeCountry: true, regionSlug: "mexico", regionEn: "Mexico", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Mexico — Live Ranking",
        label: "Mexico",
        metaTitle: "Heavy rain in Mexico — the wettest cities live",
        metaDesc: "Live rain ranking for Mexico: where the next two hours bring the most rain, from the Gulf coast to the Pacific slope under the summer monsoon, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Mexico right now is over ${d.city}, with ${round(d.value!)} mm due inside two hours. Most of the country's rain falls between June and October and almost none outside it — a wet season so concentrated that a single storm can deliver a month's total in an afternoon. ${d.count} cities, re-sorted every hour.`
          : "The Sierra Madre splits the country's rain in two: the Gulf side catches the easterly moisture, the Pacific slope waits for the monsoon and the tropical systems behind it. The ranking sorts Mexico City, Veracruz, Villahermosa, Acapulco and more by millimetres once the nowcast lands.",
      },
    },
  },
  // ══ Mexico — whole-country STORM ranking (country "MX") ══
  {
    slug: "storm-mexico", kind: "storm", country: "MX", wholeCountry: true, regionSlug: "mexico", regionEn: "Mexico", inSitemap: true,
    copy: {
      en: {
        title: "Hurricanes and Storms in Mexico — Live Wind Ranking",
        label: "Mexico",
        metaTitle: "Hurricanes and storms in Mexico — the windiest cities live",
        metaDesc: "Live wind ranking for Mexico: which cities are taking the strongest wind, from the Pacific hurricane coast to the Yucatán and the Gulf, updated hourly.",
        lead: (d) => d.city
          ? `Mexico's strongest wind right now is at ${d.city}, ${round(d.value!)} km/h. Few countries are exposed on two hurricane basins at once: the eastern Pacific is the busier of the two, and the Yucatán faces the Atlantic across open warm water. ${d.count} cities, sorted by wind speed.`
          : "Baja California Sur, the Guerrero coast and the Yucatán peninsula sit on three different approaches, and a season rarely spares all three. Readings will rank Mexico's cities by wind speed as soon as they arrive.",
      },
    },
  },
  // ══ Mexico — whole-country DROUGHT ranking (country "MX") ══
  {
    slug: "dry-spell-mexico", kind: "drought", country: "MX", wholeCountry: true, regionSlug: "mexico", regionEn: "Mexico", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Mexico — Live Ranking",
        label: "Mexico",
        metaTitle: "Dry spell in Mexico — the longest run without rain live",
        metaDesc: "Live dry-spell ranking for Mexico: where it has gone longest without rain, from the Chihuahuan desert to the central highlands, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Mexico is at ${d.city}, ${round(d.value!)} days since the last real rain. North of the Tropic of Cancer the country is desert, and the dry season there runs from November clean through to June — the question is not whether it will be dry but how far into the summer the wait goes. ${d.count} cities ranked by days since rain.`
          : "Two-thirds of Mexico is arid or semi-arid, and the reservoirs that supply Monterrey and the Bajío are refilled by a wet season that is only a few months long. This counts the days since the last millimetre, city by city, once readings arrive.",
      },
    },
  },
  // ══ Pakistan — whole-country RAIN ranking (country "PK") ══
  {
    slug: "heavy-rain-pakistan", kind: "rain", country: "PK", wholeCountry: true, regionSlug: "pakistan", regionEn: "Pakistan", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Pakistan — Live Ranking",
        label: "Pakistan",
        metaTitle: "Heavy rain in Pakistan — the wettest cities live",
        metaDesc: "Live rain ranking for Pakistan: where the next two hours bring the most rain, from the Punjab plains to the Sindh delta under the summer monsoon, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Pakistan right now is over ${d.city}, with ${round(d.value!)} mm due inside two hours. The monsoon reaches here in July and leaves in September, and what falls in those weeks decides the year — in 2022 it put a third of the country under water. ${d.count} cities, re-sorted every hour.`
          : "Rain in Pakistan is a matter of weeks, not months: the monsoon arrives from the south-east, breaks against the Himalayan foothills, and leaves Balochistan almost untouched. The ranking sorts Karachi, Lahore, Islamabad, Peshawar and more by millimetres once the nowcast lands.",
      },
    },
  },
  // ══ Pakistan — whole-country COLD ranking (country "PK") ══
  {
    slug: "cold-snap-pakistan", kind: "cold", country: "PK", wholeCountry: true, regionSlug: "pakistan", regionEn: "Pakistan", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Pakistan — Live Ranking",
        label: "Pakistan",
        metaTitle: "Cold snap in Pakistan — the coldest places live",
        metaDesc: "Live cold ranking for Pakistan: the coldest places right now, from the Karakoram valleys and the Quetta plateau to the winter fog of the Punjab, updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Pakistan right now is ${d.city} at ${round(d.value!)} °C. A country better known for its heat also holds some of the highest inhabited valleys on Earth: Skardu and Gilgit spend the winter well below freezing while Karachi, a thousand kilometres south, never has. ${d.count} places ranked by temperature.`
          : "Winter in Pakistan is a question of altitude, not latitude. The Karakoram valleys and the Quetta plateau go hard below zero; the Indus plain gets fog and a chill that rarely reaches frost. Figures follow as soon as readings arrive.",
      },
    },
  },
  // ══ Pakistan — whole-country DROUGHT ranking (country "PK") ══
  {
    slug: "dry-spell-pakistan", kind: "drought", country: "PK", wholeCountry: true, regionSlug: "pakistan", regionEn: "Pakistan", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Pakistan — Live Ranking",
        label: "Pakistan",
        metaTitle: "Dry spell in Pakistan — the longest run without rain live",
        metaDesc: "Live dry-spell ranking for Pakistan: where it has gone longest without rain, from the Thar desert to the Balochistan plateau, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Pakistan is at ${d.city}, ${round(d.value!)} days since the last real rain. Most of the country is arid: Balochistan alone is nearly half of Pakistan's land and receives less rain in a year than a single monsoon afternoon drops on Lahore. ${d.count} cities ranked by days since rain.`
          : "Pakistan farms on meltwater, not rainfall — the Indus and its tributaries carry the Karakoram snowpack down to fields that would otherwise be desert. This ranks the current run city by city, counting days since the last millimetre.",
      },
    },
  },
  // ══ Iran — whole-country DUST ranking (country "IR") ══
  {
    slug: "dust-storm-iran", kind: "dust", country: "IR", wholeCountry: true, regionSlug: "iran", regionEn: "Iran", inSitemap: true,
    copy: {
      en: {
        title: "Dust Storms in Iran — Live Ranking",
        label: "Iran",
        metaTitle: "Dust storms in Iran — where the air is thickest live",
        metaDesc: "Live desert-dust ranking for Iran: where airborne dust is thickest right now, from Khuzestan to the Sistan basin, updated hourly.",
        lead: (d) => d.city
          ? `The thickest dust in Iran right now is over ${d.city}, at ${round(d.value!)} µg/m³. Khuzestan takes it worst: dust lifted off the drained marshes of Iraq crosses the border on a west wind and shuts Ahvaz down for days at a time. ${d.count} cities ranked by dust concentration.`
          : "Sistan lives under the bād-e sad-o-bist-roz, the wind of 120 days, which blows through summer and lifts the bed of a lake that has largely dried. Once CAMS readings arrive, this ranks Iran's cities by desert-dust concentration.",
      },
      fa: {
        title: "توفان گردوغبار در ایران — رتبه‌بندی زنده",
        label: "ایران",
        metaTitle: "توفان گردوغبار در ایران — غلیظ‌ترین هوا به‌صورت زنده",
        metaDesc: "رتبه‌بندی زندهٔ گردوغبار برای ایران: هم‌اکنون غبار کجا غلیظ‌تر است، از خوزستان تا گودال سیستان، هر ساعت به‌روز می‌شود.",
        lead: (d) => d.city
          ? `غلیظ‌ترین گردوغبار ایران هم‌اکنون بر فراز ${d.city} است، با ${round(d.value!)} میکروگرم بر مترمکعب. خوزستان بیشترین سهم را می‌برد: غباری که از تالاب‌های خشکیدهٔ عراق برمی‌خیزد با باد غربی از مرز می‌گذرد و اهواز را روزها از کار می‌اندازد. ${d.count} شهر بر پایهٔ غلظت گردوغبار.`
          : "سیستان زیر باد صدوبیست‌روزه زندگی می‌کند؛ بادی که تابستان را می‌وزد و بستر دریاچه‌ای را که بیشترش خشکیده به هوا می‌برد. با رسیدن داده‌های CAMS، این رتبه‌بندی شهرهای ایران را بر پایهٔ غلظت گردوغبار مرتب می‌کند.",
      },
    },
  },
  // ══ Iran — whole-country COLD ranking (country "IR") ══
  {
    slug: "cold-snap-iran", kind: "cold", country: "IR", wholeCountry: true, regionSlug: "iran", regionEn: "Iran", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Iran — Live Ranking",
        label: "Iran",
        metaTitle: "Cold snap in Iran — the coldest places live",
        metaDesc: "Live cold ranking for Iran: the coldest places right now, from the Ardabil highlands and the Zagros to the north-eastern plateau, updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Iran right now is ${d.city} at ${round(d.value!)} °C. The north-west is the country's cold pole — Ardabil and the Sabalan foothills sit above 1,500 metres and take air straight off the Armenian highlands. ${d.count} places ranked by temperature.`
          : "Iran is a high country before it is a hot one: the plateau averages well over 1,000 metres, and the Zagros and Alborz ranges keep snow into spring. Once readings arrive, this ranking sorts Iran's places by temperature.",
      },
      fa: {
        title: "سرمای شدید در ایران — رتبه‌بندی زنده",
        label: "ایران",
        metaTitle: "سرمای شدید در ایران — سردترین نقاط به‌صورت زنده",
        metaDesc: "رتبه‌بندی زندهٔ سرما برای ایران: هم‌اکنون کجا سردتر است، از ارتفاعات اردبیل و زاگرس تا فلات شمال شرق، هر ساعت به‌روز می‌شود.",
        lead: (d) => d.city
          ? `سردترین نقطهٔ ایران هم‌اکنون ${d.city} است با ${round(d.value!)} °C. شمال غرب قطب سرمای کشور است؛ اردبیل و دامنه‌های سبلان بالای هزار و پانصد متر نشسته‌اند و هوا را یکراست از ارتفاعات ارمنستان می‌گیرند. ${d.count} نقطه بر پایهٔ دما.`
          : "ایران پیش از آنکه کشوری گرم باشد، کشوری مرتفع است: میانگین ارتفاع فلات بیش از هزار متر است و زاگرس و البرز برف را تا بهار نگه می‌دارند. با رسیدن داده‌ها، این رتبه‌بندی نقاط ایران را بر پایهٔ دما مرتب می‌کند.",
      },
    },
  },
  // ══ Iran — whole-country DROUGHT ranking (country "IR") ══
  {
    slug: "dry-spell-iran", kind: "drought", country: "IR", wholeCountry: true, regionSlug: "iran", regionEn: "Iran", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in Iran — Live Ranking",
        label: "Iran",
        metaTitle: "Dry spell in Iran — the longest run without rain live",
        metaDesc: "Live dry-spell ranking for Iran: where it has gone longest without rain, from the central deserts to the Urmia basin, updated hourly.",
        lead: (d) => d.city
          ? `The longest dry spell in Iran is at ${d.city}, ${round(d.value!)} days since the last real rain. Two deserts fill the middle of the country — the Dasht-e Kavir and the Dasht-e Lut — and around them the rain comes in a short winter window or not at all. ${d.count} cities ranked by days since rain.`
          : "Lake Urmia was once the largest lake in the Middle East and lost most of its surface within two decades. This ranks the current run city by city, counting days since the last millimetre, as soon as readings land.",
      },
      fa: {
        title: "خشکسالی در ایران — رتبه‌بندی زنده",
        label: "ایران",
        metaTitle: "خشکسالی در ایران — طولانی‌ترین دورهٔ بی‌باران، زنده",
        metaDesc: "رتبه‌بندی زندهٔ خشکسالی برای ایران: کجا بیشترین زمان بدون باران گذشته است، از کویرهای مرکزی تا حوضهٔ ارومیه، هر ساعت به‌روز می‌شود.",
        lead: (d) => d.city
          ? `طولانی‌ترین دورهٔ بی‌باران ایران در ${d.city} است؛ ${round(d.value!)} روز از آخرین باران واقعی گذشته. دو کویر میانهٔ کشور را پر کرده‌اند — دشت کویر و دشت لوت — و گرداگرد آنها باران یا در پنجرهٔ کوتاه زمستان می‌آید یا اصلاً نمی‌آید. ${d.count} شهر بر پایهٔ روزهای بی‌باران.`
          : "دریاچهٔ ارومیه روزگاری بزرگ‌ترین دریاچهٔ خاورمیانه بود و در دو دهه بیشتر پهنه‌اش را از دست داد. به‌محض رسیدن داده‌ها، این رتبه‌بندی دورهٔ جاری را شهر به شهر نشان می‌دهد و روزها را از آخرین میلی‌متر می‌شمارد.",
      },
    },
  },
  // ══ Argentina — whole-country STORM ranking (country "AR") ══
  {
    slug: "storm-argentina", kind: "storm", country: "AR", wholeCountry: true, regionSlug: "argentina", regionEn: "Argentina", inSitemap: true,
    copy: {
      en: {
        title: "Storms in Argentina — Live Wind Ranking",
        label: "Argentina",
        metaTitle: "Storms in Argentina — the windiest cities live",
        metaDesc: "Live wind ranking for Argentina: which cities are taking the strongest wind, from the Patagonian steppe to the Pampas storm belt, updated hourly.",
        lead: (d) => d.city
          ? `Argentina's strongest wind right now is at ${d.city}, ${round(d.value!)} km/h. The country runs two different kinds of wind: Patagonia blows hard almost as a baseline, while the Pampas get their violence in short bursts from some of the tallest thunderstorms measured anywhere on Earth. ${d.count} cities, sorted by wind speed.`
          : "The pampero arrives behind a cold front and can drop the temperature by fifteen degrees in an hour; the sudestada pushes the Río de la Plata back up against Buenos Aires. The ranking sorts Argentina's cities by wind speed once readings arrive.",
      },
      es: {
        title: "Tormentas de viento en Argentina — ranking en directo",
        label: "Argentina",
        metaTitle: "Tormentas de viento en Argentina — las ciudades más ventosas en directo",
        metaDesc: "Ranking de viento en directo para Argentina: qué ciudades reciben el viento más fuerte, de la estepa patagónica al corredor de tormentas pampeano, actualizado cada hora.",
        lead: (d) => d.city
          ? `El viento más fuerte de Argentina sopla ahora en ${d.city}, con ${round(d.value!)} km/h. El país tiene dos vientos distintos: en la Patagonia soplar fuerte es casi la norma, mientras que en la Pampa la violencia llega en ráfagas cortas, desde algunas de las tormentas más altas medidas en el planeta. ${d.count} ciudades, ordenadas por velocidad del viento.`
          : "El pampero entra detrás de un frente frío y puede hacer bajar la temperatura quince grados en una hora; la sudestada empuja el Río de la Plata contra Buenos Aires. En cuanto lleguen las mediciones, el ranking ordenará las ciudades argentinas por velocidad del viento.",
      },
    },
  },
  // ══ Argentina — whole-country RAIN ranking (country "AR") ══
  {
    slug: "heavy-rain-argentina", kind: "rain", country: "AR", wholeCountry: true, regionSlug: "argentina", regionEn: "Argentina", inSitemap: true,
    copy: {
      en: {
        title: "Heavy Rain in Argentina — Live Ranking",
        label: "Argentina",
        metaTitle: "Heavy rain in Argentina — the wettest cities live",
        metaDesc: "Live rain ranking for Argentina: where the next two hours bring the most rain, from the Litoral and the Pampas to the dry Cuyo, updated hourly.",
        lead: (d) => d.city
          ? `The heaviest rain in Argentina right now is over ${d.city}, with ${round(d.value!)} mm due inside two hours. Rainfall falls away from north-east to south-west across the country: Misiones takes nearly two metres a year, Mendoza barely a fifth of a metre. ${d.count} cities, re-sorted every hour.`
          : "The Pampas produce rain in quantity rather than in frequency — a summer storm line can deliver a hundred millimetres to one town and leave the next one dry. The ranking sorts Buenos Aires, Rosario, Córdoba, Posadas and more by millimetres once the nowcast lands.",
      },
      es: {
        title: "Lluvias intensas en Argentina — ranking en directo",
        label: "Argentina",
        metaTitle: "Lluvias intensas en Argentina — las ciudades más lluviosas en directo",
        metaDesc: "Ranking de lluvia en directo para Argentina: dónde dejan más agua las próximas dos horas, del Litoral y la Pampa al Cuyo seco, actualizado cada hora.",
        lead: (d) => d.city
          ? `La lluvia más intensa de Argentina cae ahora sobre ${d.city}, con ${round(d.value!)} mm previstos en dos horas. Las precipitaciones bajan del noreste al suroeste del país: Misiones recibe casi dos metros al año, Mendoza apenas la quinta parte de uno. ${d.count} ciudades, reordenadas cada hora.`
          : "La Pampa produce lluvia en cantidad más que en frecuencia: una línea de tormentas de verano puede dejar cien milímetros en un pueblo y pasar de largo por el siguiente. Cuando llegue el nowcast, el ranking ordenará Buenos Aires, Rosario, Córdoba, Posadas y más por milímetros.",
      },
    },
  },
  // ══ Argentina — whole-country COLD ranking (country "AR") ══
  {
    slug: "cold-snap-argentina", kind: "cold", country: "AR", wholeCountry: true, regionSlug: "argentina", regionEn: "Argentina", inSitemap: true,
    copy: {
      en: {
        title: "Cold Snap in Argentina — Live Ranking",
        label: "Argentina",
        metaTitle: "Cold snap in Argentina — the coldest places live",
        metaDesc: "Live cold ranking for Argentina: the coldest places right now, from Tierra del Fuego and the Patagonian steppe to the Andean altiplano, updated hourly.",
        lead: (d) => d.city
          ? `The coldest place in Argentina right now is ${d.city} at ${round(d.value!)} °C. The country reaches further south than any other mainland outside Chile, and its cold comes from two directions at once — up from the Southern Ocean and down off the Andes. ${d.count} places ranked by temperature.`
          : "Ushuaia is the usual answer, but a clear winter night on the Patagonian steppe or the Puna at four thousand metres will beat it. Once readings arrive, this ranking sorts Argentina's places by temperature.",
      },
      es: {
        title: "Ola de frío en Argentina — ranking en directo",
        label: "Argentina",
        metaTitle: "Ola de frío en Argentina — los lugares más fríos en directo",
        metaDesc: "Ranking de frío en directo para Argentina: dónde hace más frío ahora mismo, de Tierra del Fuego y la estepa patagónica al altiplano andino, actualizado cada hora.",
        lead: (d) => d.city
          ? `El lugar más frío de Argentina ahora mismo es ${d.city}, con ${round(d.value!)} °C. El país llega más al sur que cualquier otro territorio continental fuera de Chile, y su frío entra por dos lados a la vez: desde el océano Austral y bajando de los Andes. ${d.count} lugares ordenados por temperatura.`
          : "Ushuaia es la respuesta habitual, pero una noche despejada de invierno en la estepa patagónica o en la Puna, a cuatro mil metros, la supera. En cuanto lleguen las mediciones, el ranking ordenará los lugares de Argentina por temperatura.",
      },
    },
  },
  // ══ Japan — whole-country TROPICAL-NIGHTS ranking (country "JP", kind warmNight, en+ja) ═
  {
    slug: "tropical-nights-japan", kind: "warmNight", country: "JP", wholeCountry: true, regionSlug: "japan", regionEn: "Japan", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Japan — Live Ranking",
        label: "Japan",
        metaTitle: "Tropical nights in Japan — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Japan: where the overnight low stays highest right now, from Tokyo Bay to the southern islands, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Japan right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Japan's weather agency has a word for a night that never falls below 25 °C — nettaiya — and counts them every summer as a public-health figure. These are the ${d.count} places holding on to the most heat, updated hourly.`
          : "Where are Japan's nights warmest right now — the Kantō plain or the southern islands? Once readings arrive, this live ranking sorts Tokyo, Osaka, Nagoya, Fukuoka and more by overnight low.",
      },
      ja: {
        title: "日本の熱帯夜——ライブランキング",
        label: "日本",
        metaTitle: "日本の熱帯夜：夜が最も暑いのはどこか、ライブで",
        metaDesc: "日本の熱帯夜ライブランキング：いま夜間の最低気温が最も高いのはどこか。東京湾岸から南西諸島まで、1時間ごとに更新。",
        lead: (d) => d.city
          ? `いま日本でいちばん暑い夜は${d.city}で、最低気温は${round(d.value!)} °Cまでしか下がりません。最低気温が25 °C以上の夜を気象庁は熱帯夜と呼び、毎夏その日数を健康の指標として数えています。熱を最も抱え込んでいる${d.count}地点を、1時間ごとに更新して並べています。`
          : "いま日本で夜が最も暑いのは関東平野か、それとも南西諸島か。観測値が届き次第、このライブランキングが東京、大阪、名古屋、福岡などを夜間の最低気温の順に並べます。",
      },
    },
  },
  // ══ South Korea — whole-country TROPICAL-NIGHTS ranking (country "KR", kind warmNight, en+ko) ═
  {
    slug: "tropical-nights-south-korea", kind: "warmNight", country: "KR", wholeCountry: true, regionSlug: "south-korea", regionEn: "South Korea", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in South Korea — Live Ranking",
        label: "South Korea",
        metaTitle: "Tropical nights in South Korea — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for South Korea: where the overnight low stays highest right now, from Seoul's built-up core to the southern coast, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in South Korea right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Korean forecasters call a night that holds above 25 °C a yeoldaeya, and Seoul now records them in runs rather than one at a time. These are the ${d.count} places where sleep is hardest, updated hourly.`
          : "Where are South Korea's nights warmest right now — Seoul's built-up core or the southern coast? Once readings arrive, this live ranking sorts Seoul, Busan, Daegu, Incheon and more by overnight low.",
      },
      ko: {
        title: "대한민국의 열대야 — 실시간 순위",
        label: "대한민국",
        metaTitle: "대한민국의 열대야 — 밤이 가장 더운 곳은 어디인지 실시간으로",
        metaDesc: "대한민국 열대야 실시간 순위: 지금 밤사이 최저기온이 가장 높은 곳은 어디인지, 서울 도심에서 남해안까지 매시간 갱신합니다.",
        lead: (d) => d.city
          ? `지금 대한민국에서 밤이 가장 더운 곳은 ${d.city}이며, 최저기온이 ${round(d.value!)} °C까지밖에 내려가지 않습니다. 밤사이 25 °C 아래로 떨어지지 않는 밤을 기상청은 열대야로 봅니다. 서울에서는 이제 하루씩이 아니라 여러 날 이어져 나타납니다. 잠들기 가장 어려운 ${d.count}곳을 매시간 갱신해 보여 줍니다.`
          : "지금 대한민국에서 밤이 가장 더운 곳은 서울 도심일까요, 남해안일까요? 관측값이 들어오는 대로 이 실시간 순위가 서울, 부산, 대구, 인천 등을 밤사이 최저기온 순으로 정렬합니다.",
      },
    },
  },
  // ══ Greece — whole-country TROPICAL-NIGHTS ranking (country "GR", kind warmNight, en+el) ═
  {
    slug: "tropical-nights-greece", kind: "warmNight", country: "GR", wholeCountry: true, regionSlug: "greece", regionEn: "Greece", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Greece — Live Ranking",
        label: "Greece",
        metaTitle: "Tropical nights in Greece — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Greece: where the overnight low stays highest right now, from the Athens basin to the Aegean islands, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Greece right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. The Athens basin is ringed by mountains that keep the day's heat in long after dark, and the one thing that reliably clears it is the meltemi. These are the ${d.count} places with the hottest nights, updated hourly.`
          : "Where are Greece's nights warmest right now — the Athens basin or the Aegean islands? Once readings arrive, this live ranking sorts Athens, Thessaloniki, Heraklion, Patras and more by overnight low.",
      },
      el: {
        title: "Τροπικές νύχτες στην Ελλάδα — ζωντανή κατάταξη",
        label: "Ελλάδα",
        metaTitle: "Τροπικές νύχτες στην Ελλάδα — πού οι νύχτες μένουν πιο ζεστές τώρα",
        metaDesc: "Ζωντανή κατάταξη τροπικών νυχτών για την Ελλάδα: πού η ελάχιστη νυχτερινή θερμοκρασία μένει πιο ψηλά αυτή τη στιγμή, από το λεκανοπέδιο Αττικής ως τα νησιά του Αιγαίου, με ωριαία ενημέρωση.",
        lead: (d) => d.city
          ? `Η πιο ζεστή νύχτα στην Ελλάδα αυτή τη στιγμή είναι στην πόλη ${d.city}, όπου η ελάχιστη πέφτει μόλις στους ${round(d.value!)} °C. Το λεκανοπέδιο Αττικής περιβάλλεται από βουνά που κρατούν τη ζέστη της ημέρας πολύ μετά τη δύση, και το μόνο που τη διώχνει αξιόπιστα είναι τα μελτέμια. Αυτά είναι τα ${d.count} σημεία με τις πιο ζεστές νύχτες, με ωριαία ενημέρωση.`
          : "Πού είναι πιο ζεστές οι νύχτες στην Ελλάδα αυτή τη στιγμή — στο λεκανοπέδιο Αττικής ή στα νησιά του Αιγαίου; Μόλις φτάσουν οι μετρήσεις, αυτή η ζωντανή κατάταξη ταξινομεί Αθήνα, Θεσσαλονίκη, Ηράκλειο, Πάτρα και άλλες κατά ελάχιστη νυχτερινή θερμοκρασία.",
      },
    },
  },
  // ══ Türkiye — whole-country TROPICAL-NIGHTS ranking (country "TR", kind warmNight, en+tr) ═
  {
    slug: "tropical-nights-turkey", kind: "warmNight", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Türkiye — Live Ranking",
        label: "Türkiye",
        metaTitle: "Tropical nights in Türkiye — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Türkiye: where the overnight low stays highest right now, from the Aegean and Mediterranean coasts to the Anatolian plateau, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Türkiye right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Altitude decides this ranking more than latitude does: the Aegean and Mediterranean coasts hold their warmth, while the Anatolian plateau sits high enough to give it all back after dark. These are the ${d.count} warmest, updated hourly.`
          : "Where are Türkiye's nights warmest right now — the Mediterranean coast or the Anatolian plateau? Once readings arrive, this live ranking sorts İstanbul, İzmir, Antalya, Adana and more by overnight low.",
      },
      tr: {
        title: "Türkiye'de Tropikal Geceler – Canlı Sıralama",
        label: "Türkiye",
        metaTitle: "Türkiye'de tropikal geceler – gecelerin en sıcak kaldığı yerler canlı",
        metaDesc: "Türkiye için canlı tropikal gece sıralaması: gece en düşük sıcaklığın şu anda en yüksek kaldığı yerler, Ege ve Akdeniz kıyılarından Anadolu yaylasına, saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda en sıcak gece ${d.city} şehrinde; en düşük sıcaklık yalnızca ${round(d.value!)} °C'ye iniyor. Bu sıralamayı enlemden çok yükselti belirler: Ege ve Akdeniz kıyıları sıcaklığını korurken Anadolu yaylası, karanlıkla birlikte gün boyu aldığı ısıyı geri verecek kadar yüksektedir. En sıcak ${d.count} yer, saatlik güncellenir.`
          : "Türkiye'de geceler şu anda nerede en sıcak – Akdeniz kıyısında mı, Anadolu yaylasında mı? Ölçümler geldiğinde bu canlı sıralama İstanbul, İzmir, Antalya, Adana ve diğerlerini gece en düşük sıcaklığa göre sıralar.",
      },
    },
  },
  // ══ Portugal — whole-country TROPICAL-NIGHTS ranking (country "PT", kind warmNight, en+pt) ═
  {
    slug: "tropical-nights-portugal", kind: "warmNight", country: "PT", wholeCountry: true, regionSlug: "portugal", regionEn: "Portugal", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Portugal — Live Ranking",
        label: "Portugal",
        metaTitle: "Tropical nights in Portugal — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Portugal: where the overnight low stays highest right now, from the Alentejo interior to the Atlantic coast, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Portugal right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Portugal inverts the usual Mediterranean pattern: it is the interior that holds the heat, because the Atlantic and the nortada that blows down the coast cool the seaboard overnight. These are the ${d.count} warmest, updated hourly.`
          : "Where are Portugal's nights warmest right now — the Alentejo interior or the Atlantic coast? Once readings arrive, this live ranking sorts Lisbon, Porto, Braga, Faro and more by overnight low.",
      },
      pt: {
        title: "Noites tropicais em Portugal — classificação em direto",
        label: "Portugal",
        metaTitle: "Noites tropicais em Portugal — onde as noites estão mais quentes agora",
        metaDesc: "Classificação de noites tropicais em direto para Portugal: onde a mínima noturna se mantém mais alta agora, do interior alentejano à costa atlântica, atualizada de hora a hora.",
        lead: (d) => d.city
          ? `A noite mais quente em Portugal neste momento é em ${d.city}, onde a mínima só desce aos ${round(d.value!)} °C. Portugal inverte o padrão mediterrânico habitual: é o interior que retém o calor, porque o Atlântico e a nortada que sopra ao longo da costa arrefecem o litoral durante a noite. Estes são os ${d.count} lugares mais quentes, atualizados de hora a hora.`
          : "Onde são mais quentes as noites em Portugal neste momento — no interior alentejano ou na costa atlântica? Assim que chegarem os dados, esta classificação em direto ordena Lisboa, Porto, Braga, Faro e outros pela mínima noturna.",
      },
    },
  },
  // ══ France — whole-country TROPICAL-NIGHTS ranking (country "FR", kind warmNight, en+fr) ═
  {
    slug: "tropical-nights-france", kind: "warmNight", country: "FR", wholeCountry: true, regionSlug: "france", regionEn: "France", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in France — Live Ranking",
        label: "France",
        metaTitle: "Tropical nights in France — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for France: where the overnight low stays highest right now, from the Mediterranean coast to central Paris, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in France right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. French forecasters call a night that never drops below 20 °C a nuit tropicale, and it is as much a Paris problem as a Mediterranean one: dense stone and zinc give the day's heat back all night. These are the ${d.count} warmest, updated hourly.`
          : "Where are France's nights warmest right now — the Mediterranean coast or central Paris? Once readings arrive, this live ranking sorts Paris, Marseille, Lyon, Nice and more by overnight low.",
      },
      fr: {
        title: "Nuits tropicales en France — classement en direct",
        label: "France",
        metaTitle: "Nuits tropicales en France — où les nuits restent les plus chaudes en direct",
        metaDesc: "Classement des nuits tropicales en direct pour la France : où la température minimale nocturne reste la plus élevée en ce moment, du littoral méditerranéen au centre de Paris, actualisé toutes les heures.",
        lead: (d) => d.city
          ? `La nuit la plus chaude en France en ce moment est à ${d.city}, où le minimum ne descend qu'à ${round(d.value!)} °C. On parle de nuit tropicale lorsque la température ne passe jamais sous 20 °C, et c'est autant un problème parisien que méditerranéen : la pierre et le zinc restituent toute la nuit la chaleur emmagasinée dans la journée. Voici les ${d.count} endroits les plus chauds, actualisés toutes les heures.`
          : "Où les nuits sont-elles les plus chaudes en France en ce moment — sur le littoral méditerranéen ou dans le centre de Paris ? Dès que les relevés arrivent, ce classement en direct trie Paris, Marseille, Lyon, Nice et d'autres selon le minimum nocturne.",
      },
    },
  },
  // ══ United Arab Emirates — whole-country TROPICAL-NIGHTS ranking (country "AE", warmNight, en+ar) ═
  {
    slug: "tropical-nights-uae", kind: "warmNight", country: "AE", wholeCountry: true, regionSlug: "united-arab-emirates", regionEn: "United Arab Emirates", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in the UAE — Live Ranking",
        label: "United Arab Emirates",
        metaTitle: "Tropical nights in the UAE — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for the United Arab Emirates: where the overnight low stays highest right now, from the Gulf coast to the inland desert, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in the UAE right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. By late summer the Gulf itself is near 34 °C, and air sitting over water that warm has nothing to cool against — which is why the coast holds its nights up while the dry interior radiates its heat away under clear skies. These are the ${d.count} warmest, updated hourly.`
          : "Where are the Emirates' nights warmest right now — the humid Gulf coast or the desert interior? Once readings arrive, this live ranking sorts Dubai, Abu Dhabi, Sharjah, Al Ain and more by overnight low.",
      },
      ar: {
        title: "الليالي المدارية في الإمارات — ترتيب مباشر",
        label: "الإمارات العربية المتحدة",
        metaTitle: "الليالي المدارية في الإمارات — أين تبقى الليالي الأشد حرًّا مباشرة",
        metaDesc: "ترتيب مباشر لليالي المدارية في الإمارات العربية المتحدة: أين تبقى صغرى الليل الأعلى الآن، من ساحل الخليج إلى الداخل الصحراوي، يُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشد ليلة حرارةً في الإمارات الآن في ${d.city}، حيث لا تنزل الصغرى إلا إلى ${round(d.value!)} °C. في أواخر الصيف يقترب ماء الخليج نفسه من 34 °C، والهواء فوق ماء بهذه السخونة لا يجد ما يبرد عليه — ولهذا يبقي الساحل ليله مرتفعًا بينما يشعّ الداخل الجاف حرارته تحت سماء صافية. هذه ${d.count} أشد الأماكن دفئًا، يُحدَّث كل ساعة.`
          : "أين تكون الليالي أشد دفئًا في الإمارات الآن — على ساحل الخليج الرطب أم في الداخل الصحراوي؟ ما إن تصل القياسات، يرتّب هذا الترتيب المباشر دبي وأبوظبي والشارقة والعين وغيرها حسب صغرى الليل.",
      },
    },
  },
  // ══ Saudi Arabia — whole-country TROPICAL-NIGHTS ranking (country "SA", warmNight, en+ar) ═
  {
    slug: "tropical-nights-saudi-arabia", kind: "warmNight", country: "SA", wholeCountry: true, regionSlug: "saudi-arabia", regionEn: "Saudi Arabia", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Saudi Arabia — Live Ranking",
        label: "Saudi Arabia",
        metaTitle: "Tropical nights in Saudi Arabia — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Saudi Arabia: where the overnight low stays highest right now, from the Red Sea coast to the Najd plateau, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Saudi Arabia right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Riyadh reaches the higher afternoon temperature, but Jeddah keeps the higher night: dry desert air sheds its heat to a clear sky after dark, while humid Red Sea air cannot. These are the ${d.count} warmest, updated hourly.`
          : "Where are Saudi Arabia's nights warmest right now — the Red Sea coast or the Najd plateau? Once readings arrive, this live ranking sorts Riyadh, Jeddah, Mecca, Dammam and more by overnight low.",
      },
      ar: {
        title: "الليالي المدارية في السعودية — ترتيب مباشر",
        label: "السعودية",
        metaTitle: "الليالي المدارية في السعودية — أين تبقى الليالي الأشد حرًّا مباشرة",
        metaDesc: "ترتيب مباشر لليالي المدارية في السعودية: أين تبقى صغرى الليل الأعلى الآن، من ساحل البحر الأحمر إلى هضبة نجد، يُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشد ليلة حرارةً في السعودية الآن في ${d.city}، حيث لا تنزل الصغرى إلا إلى ${round(d.value!)} °C. تبلغ الرياض العظمى الأعلى بعد الظهر، لكن جدة تحتفظ بالليلة الأشد حرًّا: هواء الصحراء الجاف يفقد حرارته إلى سماء صافية بعد الغروب، وهواء البحر الأحمر الرطب لا يستطيع. هذه ${d.count} أشد الأماكن دفئًا، يُحدَّث كل ساعة.`
          : "أين تكون الليالي أشد دفئًا في السعودية الآن — على ساحل البحر الأحمر أم في هضبة نجد؟ ما إن تصل القياسات، يرتّب هذا الترتيب المباشر الرياض وجدة ومكة والدمام وغيرها حسب صغرى الليل.",
      },
    },
  },
  // ══ Iraq — whole-country TROPICAL-NIGHTS ranking (country "IQ", warmNight, en+ar) ═
  {
    slug: "tropical-nights-iraq", kind: "warmNight", country: "IQ", wholeCountry: true, regionSlug: "iraq", regionEn: "Iraq", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Iraq — Live Ranking",
        label: "Iraq",
        metaTitle: "Tropical nights in Iraq — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Iraq: where the overnight low stays highest right now, from the Shatt al-Arab to the northern hills, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Iraq right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. The south is the country's hard case: Basra sits on the Shatt al-Arab with the Gulf just downstream, and that water keeps the night from falling the way it does over the dry plains upriver. These are the ${d.count} warmest, updated hourly.`
          : "Where are Iraq's nights warmest right now — the Shatt al-Arab in the south or the plains around Baghdad? Once readings arrive, this live ranking sorts Baghdad, Basra, Mosul, Najaf and more by overnight low.",
      },
      ar: {
        title: "الليالي المدارية في العراق — ترتيب مباشر",
        label: "العراق",
        metaTitle: "الليالي المدارية في العراق — أين تبقى الليالي الأشد حرًّا مباشرة",
        metaDesc: "ترتيب مباشر لليالي المدارية في العراق: أين تبقى صغرى الليل الأعلى الآن، من شط العرب إلى التلال الشمالية، يُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشد ليلة حرارةً في العراق الآن في ${d.city}، حيث لا تنزل الصغرى إلا إلى ${round(d.value!)} °C. الجنوب هو الحالة الصعبة: تقع البصرة على شط العرب والخليج قريب في المصب، وذلك الماء يمنع الليل من الهبوط كما يهبط فوق السهول الجافة في الأعلى. هذه ${d.count} أشد الأماكن دفئًا، يُحدَّث كل ساعة.`
          : "أين تكون الليالي أشد دفئًا في العراق الآن — عند شط العرب في الجنوب أم في سهول بغداد؟ ما إن تصل القياسات، يرتّب هذا الترتيب المباشر بغداد والبصرة والموصل والنجف وغيرها حسب صغرى الليل.",
      },
    },
  },
  // ══ Egypt — whole-country TROPICAL-NIGHTS ranking (country "EG", warmNight, en+ar) ═
  {
    slug: "tropical-nights-egypt", kind: "warmNight", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Egypt — Live Ranking",
        label: "Egypt",
        metaTitle: "Tropical nights in Egypt — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Egypt: where the overnight low stays highest right now, from Greater Cairo to the Red Sea coast, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Egypt right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. Greater Cairo is the clearest urban heat island in the region — twenty million people, concrete and asphalt releasing the day's heat all night — while the open desert an hour away cools off sharply. These are the ${d.count} warmest, updated hourly.`
          : "Where are Egypt's nights warmest right now — Greater Cairo or the Red Sea coast? Once readings arrive, this live ranking sorts Cairo, Alexandria, Giza, Luxor and more by overnight low.",
      },
      ar: {
        title: "الليالي المدارية في مصر — ترتيب مباشر",
        label: "مصر",
        metaTitle: "الليالي المدارية في مصر — أين تبقى الليالي الأشد حرًّا مباشرة",
        metaDesc: "ترتيب مباشر لليالي المدارية في مصر: أين تبقى صغرى الليل الأعلى الآن، من القاهرة الكبرى إلى ساحل البحر الأحمر، يُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أشد ليلة حرارةً في مصر الآن في ${d.city}، حيث لا تنزل الصغرى إلا إلى ${round(d.value!)} °C. القاهرة الكبرى أوضح جزيرة حرارية حضرية في المنطقة — عشرون مليون نسمة، وخرسانة وأسفلت تطلق حرّ النهار طوال الليل — بينما تبرد الصحراء المفتوحة على بعد ساعة برودة حادة. هذه ${d.count} أشد الأماكن دفئًا، يُحدَّث كل ساعة.`
          : "أين تكون الليالي أشد دفئًا في مصر الآن — في القاهرة الكبرى أم على ساحل البحر الأحمر؟ ما إن تصل القياسات، يرتّب هذا الترتيب المباشر القاهرة والإسكندرية والجيزة والأقصر وغيرها حسب صغرى الليل.",
      },
    },
  },
  // ══ Israel — whole-country TROPICAL-NIGHTS ranking (country "IL", warmNight, en) ═
  {
    slug: "tropical-nights-israel", kind: "warmNight", country: "IL", wholeCountry: true, regionSlug: "israel", regionEn: "Israel", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Israel — Live Ranking",
        label: "Israel",
        metaTitle: "Tropical nights in Israel — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Israel: where the overnight low stays highest right now, from the Mediterranean coast to the Jordan Rift, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Israel right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. The country packs three climates into eighty kilometres: humid coast, Jerusalem eight hundred metres up where the night actually cools, and the Jordan Rift below sea level, where it does not. These are the ${d.count} warmest, updated hourly.`
          : "Where are Israel's nights warmest right now — the Mediterranean coast or the Jordan Rift? Once readings arrive, this live ranking sorts Tel Aviv, Jerusalem, Haifa, Eilat and more by overnight low.",
      },
    },
  },
  // ══ Cyprus — whole-country TROPICAL-NIGHTS ranking (country "CY", warmNight, en) ═
  {
    slug: "tropical-nights-cyprus", kind: "warmNight", country: "CY", wholeCountry: true, regionSlug: "cyprus", regionEn: "Cyprus", inSitemap: true,
    copy: {
      en: {
        title: "Tropical Nights in Cyprus — Live Ranking",
        label: "Cyprus",
        metaTitle: "Tropical nights in Cyprus — where nights stay hottest live",
        metaDesc: "Live tropical-night ranking for Cyprus: where the overnight low stays highest right now, from the Mesaoria plain to the Troodos mountains, updated hourly.",
        lead: (d) => d.city
          ? `The warmest night in Cyprus right now is in ${d.city}, where the low only reaches ${round(d.value!)} °C. On an island this small the sea should settle everything, but the Mesaoria plain around Nicosia sits far enough inland to escape the sea breeze, and only Troodos — high enough to hold snow in winter — reliably cools at night. These are the ${d.count} warmest, updated hourly.`
          : "Where are Cyprus's nights warmest right now — the Mesaoria plain or the coast? Once readings arrive, this live ranking sorts Nicosia, Limassol, Larnaca, Paphos and more by overnight low.",
      },
    },
  },
  // ══ Kazakhstan — whole-country WIND-CHILL ranking (country "KZ", kind windChill, en+ru) ═
  {
    slug: "wind-chill-kazakhstan", kind: "windChill", country: "KZ", wholeCountry: true, regionSlug: "kazakhstan", regionEn: "Kazakhstan", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Kazakhstan — Live Ranking",
        label: "Kazakhstan",
        metaTitle: "Wind chill in Kazakhstan — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Kazakhstan: where the air bites hardest on exposed skin right now, from the northern steppe to the south, updated hourly.",
        lead: (d) => d.city
          ? `The bitterest air in Kazakhstan right now is at ${d.city}, feeling like ${round(d.value!)} °C. Nothing between the Arctic and the northern steppe stands high enough to slow the wind down, which is why Astana ranks among the coldest capitals on Earth on a measure the thermometer alone never shows. ${d.count} cities, updated hourly.`
          : "Kazakhstan's cold is a wind problem more than a temperature one: the steppe offers no shelter, so an ordinary −20 °C night in Astana can strip heat from skin like −35 °C would in still air. The ranking sorts Almaty, Astana, Shymkent, Karaganda and more by apparent temperature once readings arrive.",
      },
      ru: {
        title: "Ветро-холодовой индекс в Казахстане — рейтинг в реальном времени",
        label: "Казахстан",
        metaTitle: "Ветро-холодовой индекс в Казахстане — где мороз ощущается сильнее всего",
        metaDesc: "Рейтинг ветро-холодового индекса для Казахстана в реальном времени: где мороз сейчас сильнее всего щиплет открытую кожу, от северной степи до юга, обновляется ежечасно.",
        lead: (d) => d.city
          ? `Злее всего мороз в Казахстане сейчас в городе ${d.city} — ощущается как ${round(d.value!)} °C. Между Арктикой и северной степью нет ничего достаточно высокого, чтобы притормозить ветер, и именно поэтому Астана входит в число самых холодных столиц мира по показателю, которого один термометр не покажет. ${d.count} городов, обновление ежечасно.`
          : "Холод в Казахстане — это скорее ветер, чем температура: степь не даёт укрытия, и обычная ночь при −20 °C в Астане отнимает тепло у кожи так же, как −35 °C в безветрие. Как только придут измерения, рейтинг выстроит Алматы, Астану, Шымкент, Караганду и другие города по ощущаемой температуре.",
      },
    },
  },
  // ══ Mongolia — whole-country WIND-CHILL ranking (country "MN", kind windChill, en) ═
  {
    slug: "wind-chill-mongolia", kind: "windChill", country: "MN", wholeCountry: true, regionSlug: "mongolia", regionEn: "Mongolia", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Mongolia — Live Ranking",
        label: "Mongolia",
        metaTitle: "Wind chill in Mongolia — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Mongolia: where the air bites hardest on exposed skin right now, from Ulaanbaatar to the steppe, updated hourly.",
        lead: (d) => d.city
          ? `The bitterest air in Mongolia right now is at ${d.city}, feeling like ${round(d.value!)} °C. Mongolia is the country where this ranking most often agrees with the plain cold one: the Siberian High that delivers the cold also delivers dead-calm air, so the thermometer is telling most of the truth here — until the wind returns, and the gap opens in hours. ${d.count} cities, updated hourly.`
          : "Ulaanbaatar is the coldest capital in the world, but its winters are usually still: high pressure parks over Mongolia for weeks and the air stops moving. That is what makes the windy days dangerous rather than merely cold. The ranking sorts Ulaanbaatar, Erdenet, Darkhan, Choibalsan and more by apparent temperature once readings arrive.",
      },
    },
  },
  // ══ Ukraine — whole-country WIND-CHILL ranking (country "UA", kind windChill, en) ═
  {
    slug: "wind-chill-ukraine", kind: "windChill", country: "UA", wholeCountry: true, regionSlug: "ukraine", regionEn: "Ukraine", inSitemap: true,
    copy: {
      en: {
        title: "Wind Chill in Ukraine — Live Ranking",
        label: "Ukraine",
        metaTitle: "Wind chill in Ukraine — where it feels coldest live",
        metaDesc: "Live wind-chill ranking for Ukraine: where the air bites hardest on exposed skin right now, from the eastern steppe to the Black Sea coast, updated hourly.",
        lead: (d) => d.city
          ? `The bitterest air in Ukraine right now is at ${d.city}, feeling like ${round(d.value!)} °C. Ukraine's hard cold arrives on a north-easterly, and the eastern steppe has nothing to break it — while the Black Sea coast, only a few degrees milder on the thermometer, can sit far further down this list because the wind there is doing less. ${d.count} cities, updated hourly.`
          : "The same winter night is a different night in Kharkiv and in Odesa: the cold arrives from the north-east across open steppe, and how much of it reaches skin depends on the wind rather than the reading. The ranking sorts Kyiv, Kharkiv, Odesa, Lviv and more by apparent temperature once readings arrive.",
      },
    },
  },
  // ══ Egypt — whole-country SEA-TEMPERATURE ranking (country "EG", kind sea, en+ar) ═
  {
    slug: "sea-temperature-egypt", kind: "sea", country: "EG", wholeCountry: true, regionSlug: "egypt", regionEn: "Egypt", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Egypt — Live Ranking",
        label: "Egypt",
        metaTitle: "Sea temperature in Egypt — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Egypt: where the water is warmest right now, across the Mediterranean and Red Sea coasts, updated hourly.",
        lead: (d) => d.city
          ? `The warmest water in Egypt right now is off ${d.city}, at ${round(d.value!)} °C. Egypt is a rare case of one country on two seas that behave differently: the Red Sea runs several degrees above the Mediterranean and barely cools in winter, which is why the diving season there never really closes. ${d.count} coastal cities, updated hourly.`
          : "Alexandria and Hurghada sit in the same country and in different waters — the Mediterranean cools through the winter, the Red Sea hardly does. Once readings arrive, this ranking sorts Egypt's coastal cities by water temperature; inland cities carry no marine value and drop out.",
      },
      ar: {
        title: "درجة حرارة البحر في مصر — ترتيب مباشر",
        label: "مصر",
        metaTitle: "درجة حرارة البحر في مصر — أدفأ مياه للسباحة مباشرة",
        metaDesc: "ترتيب مباشر لدرجة حرارة البحر في مصر: أين تكون المياه أدفأ الآن، على ساحلَي البحر المتوسط والبحر الأحمر، يُحدَّث كل ساعة.",
        lead: (d) => d.city
          ? `أدفأ مياه في مصر الآن قبالة ${d.city}، عند ${round(d.value!)} °C. مصر حالة نادرة: بلد واحد على بحرين يسلكان سلوكين مختلفين، إذ يزيد البحر الأحمر على المتوسط بعدة درجات ولا يكاد يبرد شتاءً، ولهذا لا ينغلق موسم الغوص هناك فعليًّا. ${d.count} مدينة ساحلية، يُحدَّث كل ساعة.`
          : "الإسكندرية والغردقة في بلد واحد وفي ماءين مختلفين — المتوسط يبرد خلال الشتاء، والبحر الأحمر بالكاد يفعل. ما إن تصل القياسات، يرتّب هذا الترتيب مدن مصر الساحلية حسب حرارة الماء؛ أما المدن الداخلية فلا تحمل قيمة بحرية وتخرج من القائمة.",
      },
    },
  },
  // ══ Thailand — whole-country SEA-TEMPERATURE ranking (country "TH", kind sea, en) ═
  {
    slug: "sea-temperature-thailand", kind: "sea", country: "TH", wholeCountry: true, regionSlug: "thailand", regionEn: "Thailand", inSitemap: true,
    copy: {
      en: {
        title: "Sea Temperature in Thailand — Live Ranking",
        label: "Thailand",
        metaTitle: "Sea temperature in Thailand — the warmest bathing water live",
        metaDesc: "Live sea-temperature ranking for Thailand: where the water is warmest right now, across the Gulf and Andaman coasts, updated hourly.",
        lead: (d) => d.city
          ? `The warmest water in Thailand right now is off ${d.city}, at ${round(d.value!)} °C. Thailand's two coasts face opposite ways and their monsoons are roughly half a year apart, so when one side is being churned the other is usually calm — but the water itself stays near 29 °C on both, which makes this ranking unusually tight. ${d.count} coastal cities, updated hourly.`
          : "Thai sea temperature barely moves through the year — it is the monsoon, not the water, that decides which coast to be on. Once readings arrive, this ranking sorts Thailand's coastal cities by water temperature; inland cities carry no marine value and drop out.",
      },
    },
  },
  // ══ Brazil — whole-country FROST ranking (country "BR", kind frost, en+pt) ═
  {
    slug: "frost-brazil", kind: "frost", country: "BR", wholeCountry: true, regionSlug: "brazil", regionEn: "Brazil", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Brazil — Live Ranking",
        label: "Brazil",
        metaTitle: "Frost in Brazil — the coldest nights live",
        metaDesc: "Live frost ranking for Brazil: where tonight's low falls furthest, across the southern states and the coffee belt, updated hourly.",
        lead: (d) => d.city
          ? `The coldest night in Brazil right now is at ${d.city}, with a low of ${round(d.value!)} °C. Frost in Brazil is an economic event as much as a weather one: cold air pushed up from Patagonia behind a front reaches the coffee belt of Paraná, São Paulo and Minas Gerais, and a hard geada there has moved the world coffee price more than once. ${d.count} cities, updated hourly.`
          : "Brazil is a tropical country with a frost problem: the plateau of the south sits high enough, and far enough from the equator, that a cold front from the south can put the coffee belt below zero. The ranking sorts Curitiba, Porto Alegre, São Paulo, Belo Horizonte and more by overnight low once readings arrive.",
      },
      pt: {
        title: "Geada no Brasil — classificação ao vivo",
        label: "Brasil",
        metaTitle: "Geada no Brasil — as noites mais frias ao vivo",
        metaDesc: "Classificação de geada ao vivo para o Brasil: onde a mínima desta noite cai mais, pelos estados do Sul e pelo cinturão cafeeiro, atualizada de hora em hora.",
        lead: (d) => d.city
          ? `A noite mais fria do Brasil neste momento é em ${d.city}, com mínima de ${round(d.value!)} °C. Geada aqui é tanto um evento económico quanto meteorológico: o ar frio empurrado da Patagónia atrás de uma frente alcança o cinturão cafeeiro do Paraná, de São Paulo e de Minas Gerais, e uma geada forte já mexeu mais de uma vez com o preço mundial do café. ${d.count} cidades, atualizado de hora em hora.`
          : "O Brasil é um país tropical com problema de geada: o planalto do Sul fica alto o bastante, e longe o bastante do equador, para que uma frente fria do sul leve o cinturão cafeeiro abaixo de zero. Assim que chegarem os dados, a classificação ordena Curitiba, Porto Alegre, São Paulo, Belo Horizonte e outras pela mínima da noite.",
      },
    },
  },
  // ══ France — whole-country FROST ranking (country "FR", kind frost, en+fr) ═
  {
    slug: "frost-france", kind: "frost", country: "FR", wholeCountry: true, regionSlug: "france", regionEn: "France", inSitemap: true,
    copy: {
      en: {
        title: "Frost in France — Live Ranking",
        label: "France",
        metaTitle: "Frost in France — the coldest nights live",
        metaDesc: "Live frost ranking for France: where tonight's low falls furthest, from the eastern valleys to the vineyards, updated hourly.",
        lead: (d) => d.city
          ? `The coldest night in France right now is at ${d.city}, with a low of ${round(d.value!)} °C. The frost that matters most here is the late one: an April night below zero after the vines have budded costs more than a whole winter of hard frosts, which is why growers light candles between the rows when a clear calm night is forecast. ${d.count} cities, updated hourly.`
          : "A French frost is judged by its timing, not its depth. January below zero is ordinary; the same reading in April, after budburst, is the difference between a vintage and a write-off. The ranking sorts Paris, Lyon, Strasbourg, Clermont-Ferrand and more by overnight low once readings arrive.",
      },
      fr: {
        title: "Gel en France — classement en direct",
        label: "France",
        metaTitle: "Gel en France — les nuits les plus froides en direct",
        metaDesc: "Classement du gel en direct pour la France : où le minimum de cette nuit descend le plus bas, des vallées de l'est aux vignobles, actualisé toutes les heures.",
        lead: (d) => d.city
          ? `La nuit la plus froide en France en ce moment est à ${d.city}, avec un minimum de ${round(d.value!)} °C. Le gel qui compte vraiment ici est le gel tardif : une nuit d'avril sous zéro, après le débourrement, coûte plus cher qu'un hiver entier de fortes gelées, et c'est pourquoi les vignerons allument des bougies entre les rangs quand une nuit claire et calme est annoncée. ${d.count} villes, actualisé toutes les heures.`
          : "Une gelée française se juge à sa date, pas à son intensité. Un janvier sous zéro n'a rien d'exceptionnel ; le même relevé en avril, après le débourrement, fait la différence entre un millésime et une perte sèche. Dès que les relevés arrivent, le classement trie Paris, Lyon, Strasbourg, Clermont-Ferrand et d'autres selon le minimum nocturne.",
      },
    },
  },
  // ══ Spain — whole-country FROST ranking (country "ES", kind frost, en+es) ═
  {
    slug: "frost-spain", kind: "frost", country: "ES", wholeCountry: true, regionSlug: "spain", regionEn: "Spain", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Spain — Live Ranking",
        label: "Spain",
        metaTitle: "Frost in Spain — the coldest nights live",
        metaDesc: "Live frost ranking for Spain: where tonight's low falls furthest, from the Meseta to the coast, updated hourly.",
        lead: (d) => d.city
          ? `The coldest night in Spain right now is at ${d.city}, with a low of ${round(d.value!)} °C. Spain's cold is a matter of altitude, not latitude: the Meseta that fills the middle of the country sits at six to seven hundred metres, and on a clear calm winter night it radiates its heat straight to space while the coast, on the same parallel, barely drops. ${d.count} cities, updated hourly.`
          : "The Spanish mainland is a high plateau with a rim of coast around it, and the two have different winters: Teruel and Molina de Aragón record the peninsula's lowest readings while Málaga sits ten degrees higher on the same night. The ranking sorts Madrid, Burgos, Zaragoza, Valladolid and more by overnight low once readings arrive.",
      },
      es: {
        title: "Heladas en España — clasificación en directo",
        label: "España",
        metaTitle: "Heladas en España — las noches más frías en directo",
        metaDesc: "Clasificación de heladas en directo para España: dónde cae más la mínima de esta noche, de la Meseta al litoral, actualizada cada hora.",
        lead: (d) => d.city
          ? `La noche más fría de España en este momento es en ${d.city}, con una mínima de ${round(d.value!)} °C. El frío español es cuestión de altitud, no de latitud: la Meseta que ocupa el centro del país está a seiscientos o setecientos metros, y en una noche de invierno despejada y en calma irradia su calor directamente al espacio mientras el litoral, en el mismo paralelo, apenas baja. ${d.count} ciudades, con actualización cada hora.`
          : "La España peninsular es una meseta alta con un reborde de costa alrededor, y las dos tienen inviernos distintos: Teruel y Molina de Aragón registran las mínimas más bajas de la península mientras Málaga se queda diez grados por encima esa misma noche. En cuanto llegan los datos, la clasificación ordena Madrid, Burgos, Zaragoza, Valladolid y más por la mínima nocturna.",
      },
    },
  },
  // ══ Türkiye — whole-country FROST ranking (country "TR", kind frost, en+tr) ═
  {
    slug: "frost-turkey", kind: "frost", country: "TR", wholeCountry: true, regionSlug: "turkey", regionEn: "Türkiye", inSitemap: true,
    copy: {
      en: {
        title: "Frost in Türkiye — Live Ranking",
        label: "Türkiye",
        metaTitle: "Frost in Türkiye — the coldest nights live",
        metaDesc: "Live frost ranking for Türkiye: where tonight's low falls furthest, from eastern Anatolia to the Aegean coast, updated hourly.",
        lead: (d) => d.city
          ? `The coldest night in Türkiye right now is at ${d.city}, with a low of ${round(d.value!)} °C. Eastern Anatolia is the surprise for anyone who pictures Türkiye as a Mediterranean country: Erzurum and Kars sit near two thousand metres and spend the winter in genuinely subarctic cold, while the Aegean coast rarely sees a frost at all. ${d.count} cities, updated hourly.`
          : "Türkiye holds a Mediterranean coast and a subarctic plateau inside one border, and in winter the two are barely the same country. The ranking sorts İstanbul, Ankara, Erzurum, Konya and more by overnight low once readings arrive.",
      },
      tr: {
        title: "Türkiye'de Don – Canlı Sıralama",
        label: "Türkiye",
        metaTitle: "Türkiye'de don – en soğuk geceler canlı",
        metaDesc: "Türkiye için canlı don sıralaması: bu gecenin en düşük sıcaklığının en aşağı indiği yerler, Doğu Anadolu'dan Ege kıyısına, saatlik güncellenir.",
        lead: (d) => d.city
          ? `Türkiye'de şu anda en soğuk gece ${d.city} şehrinde; en düşük sıcaklık ${round(d.value!)} °C. Türkiye'yi bir Akdeniz ülkesi olarak düşünenler için sürpriz Doğu Anadolu'dur: Erzurum ve Kars iki bin metreye yakın yükseltide yer alır ve kışı gerçek anlamda subarktik bir soğukta geçirir, oysa Ege kıyısı donu neredeyse hiç görmez. ${d.count} şehir, saatlik güncellenir.`
          : "Türkiye aynı sınırlar içinde hem bir Akdeniz kıyısı hem de subarktik bir yayla barındırır ve kışın bu ikisi sanki iki ayrı ülkedir. Ölçümler geldiğinde sıralama İstanbul, Ankara, Erzurum, Konya ve diğerlerini gece en düşük sıcaklığa göre dizer.",
      },
    },
  },
  // ══ Peru — whole-country UV ranking (country "PE") ═══════════════════════════════════════════════════════════════════
  {
    slug: "uv-index-peru", kind: "uv", country: "PE", wholeCountry: true, regionSlug: "peru", regionEn: "Peru", inSitemap: true,
    copy: {
      en: {
        title: "UV in the Peruvian Andes — Live Index",
        label: "Peru",
        metaTitle: "UV index in Peru — the sierra sun ranked live",
        metaDesc: "Live UV ranking for Peru: how much harder the sun works above 3'000 m than on the fog-bound coast, city by city, re-checked every hour.",
        lead: (d) => d.city
          ? `${d.city} stands under Peru's strongest ultraviolet right now, at UV ${round(d.value!)}. The country lies close enough to the equator that the midday sun is near-vertical in every month, and the sierra then takes a third of the atmosphere away on top of that: Cusco, Juliaca and Puno sit above 3'300 m in thin, dry air, with snowfields that throw the beam back up. On the coast the garúa stratus that greys Lima for months is the one thing that reliably takes the edge off. The ${d.count} highest readings are re-sorted hourly.`
          : "Peru holds three different suns: a coast under cloud, a sierra where the air runs out, and the Amazon east. Once readings arrive, Cusco, Juliaca, Puno, Arequipa, Huancayo, Lima and Iquitos are ranked here by UV index, strongest first.",
      },
    },
  },
  // ══ Hungary — whole-country POLLEN ranking (country "HU") ════════════════════════════════════════════════════════════
  {
    slug: "pollen-hungary", kind: "pollen", country: "HU", wholeCountry: true, regionSlug: "hungary", regionEn: "Hungary", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Hungary — Live Ragweed Ranking",
        label: "Hungary",
        metaTitle: "Pollen in Hungary — where the ragweed count is highest",
        metaDesc: "Live pollen ranking for Hungary: which towns on the Great Plain and across the Carpathian Basin carry the heaviest load right now, recounted hourly.",
        lead: (d) => d.city
          ? `At ${round(d.value!)} grains/m³, ${d.city} carries Hungary's heaviest pollen load right now. No country in Europe lives with ragweed the way this one does: the field margins of the Great Plain hold the densest common-ragweed stands on the continent, and from mid-August the Carpathian Basin — a bowl closed in by mountains on every side — keeps the load hanging over the towns instead of letting the wind clear it out. Alder and birch in March and grass in June fill in the rest of the calendar. The ${d.count} worst-affected cities are recounted every hour.`
          : "Ragweed sensitivity is more widespread in Hungary than almost anywhere else in Europe, and the plain that grows it starts releasing in August. As soon as counts arrive, Budapest, Szeged, Kecskemét, Debrecen, Pécs, Győr and Miskolc are ordered here from the heaviest load down.",
      },
    },
  },
  // ══ Poland — whole-country POLLEN ranking (country "PL") ═════════════════════════════════════════════════════════════
  {
    slug: "pollen-poland", kind: "pollen", country: "PL", wholeCountry: true, regionSlug: "poland", regionEn: "Poland", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Poland — Live Allergy Ranking",
        label: "Poland",
        metaTitle: "Pollen in Poland — the highest counts city by city",
        metaDesc: "Live pollen ranking for Poland: birch, grass and the continental wind that adds to both, ranked city by city and updated every hour.",
        lead: (d) => d.city
          ? `Poland's heaviest pollen right now is over ${d.city}, at ${round(d.value!)} grains/m³. This is a lowland season and it moves quickly: hazel and alder open in February, birch takes the whole country inside a fortnight in April, and grasses hold the Mazovian and Wielkopolska plains through June. Because nothing stands in the way to the east, a continental airstream can lay birch pollen carried in from beyond the border on top of whatever the local trees are releasing. The ${d.count} highest counts are refreshed each hour.`
          : "Polish springs arrive in a rush, and the birch arrives with them. Once counts come through, Warsaw, Kraków, Łódź, Wrocław, Poznań, Gdańsk and Lublin are ranked here from the heaviest pollen load down.",
      },
    },
  },
  // ══ Sweden — whole-country POLLEN ranking (country "SE") ═════════════════════════════════════════════════════════════
  {
    slug: "pollen-sweden", kind: "pollen", country: "SE", wholeCountry: true, regionSlug: "sweden", regionEn: "Sweden", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Sweden — Live Birch Season Ranking",
        label: "Sweden",
        metaTitle: "Pollen in Sweden — where the birch count is highest",
        metaDesc: "Live pollen ranking for Sweden: the birch wave travelling north from Skåne to Norrland, city by city, recounted every hour.",
        lead: (d) => d.city
          ? `${d.city} has Sweden's heaviest pollen load at the moment, ${round(d.value!)} grains/m³. Birch decides the Swedish season more than any other tree, and the country is long enough that the same flowering wave needs about six weeks to travel from Skåne to the birch forests of Norrland — the south can be finished while the north has not begun. Grass follows through midsummer, and a southerly over the Baltic can deliver a load that never grew here at all. The ${d.count} highest counts are re-sorted hourly.`
          : "Sweden's pollen season travels northwards, so where it hurts most depends on the week as much as on the place. As soon as counts arrive, Malmö, Gothenburg, Stockholm, Uppsala, Örebro, Sundsvall and Umeå are ordered here from the heaviest load down.",
      },
    },
  },
  // ══ Norway — whole-country POLLEN ranking (country "NO") ═════════════════════════════════════════════════════════════
  {
    slug: "pollen-norway", kind: "pollen", country: "NO", wholeCountry: true, regionSlug: "norway", regionEn: "Norway", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Norway — Live Count Ranking",
        label: "Norway",
        metaTitle: "Pollen in Norway — where the count is highest right now",
        metaDesc: "Live pollen ranking for Norway: how the birch season climbs the valley sides, and which places carry the heaviest load at this moment.",
        lead: (d) => d.city
          ? `Right now ${d.city} carries the heaviest pollen in Norway, ${round(d.value!)} grains/m³. Altitude does here what latitude does elsewhere: birch flowers first at the head of the Oslofjord, then climbs the valley sides week by week, so a town on the water can be past its peak while a village a few hundred metres higher in the same valley has yet to start. In the mountain-birch belt of the north the season runs on into July. The ${d.count} worst-hit places are recalculated each hour.`
          : "In Norway the pollen season is measured in metres of altitude as much as in weeks of the calendar. Once readings arrive, Oslo, Drammen, Kristiansand, Stavanger, Bergen, Trondheim and Tromsø are ranked here from the heaviest load down.",
      },
    },
  },
  // ══ Denmark — whole-country POLLEN ranking (country "DK") ════════════════════════════════════════════════════════════
  {
    slug: "pollen-denmark", kind: "pollen", country: "DK", wholeCountry: true, regionSlug: "denmark", regionEn: "Denmark", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Denmark — Live Allergy Ranking",
        label: "Denmark",
        metaTitle: "Pollen in Denmark — the heaviest counts live",
        metaDesc: "Live pollen ranking for Denmark: grass, birch and whatever the wind brings in across the belts, city by city and recounted every hour.",
        lead: (d) => d.city
          ? `${d.city} tops Denmark's pollen ranking at ${round(d.value!)} grains/m³. Nowhere here is far from open water and there is no high ground to shelter behind, so the wind decides a great deal: a good part of the birch pollen counted in a Danish spring never grew in Denmark at all but came across the belts from Sweden or up from Germany. Grass runs the summer, and mugwort closes the year out from August. All ${d.count} cities are recounted hourly.`
          : "Flat, windy and ringed by water, Denmark imports a fair share of the pollen it breathes. As soon as counts arrive, Copenhagen, Aarhus, Odense, Aalborg, Esbjerg, Randers and Roskilde are sorted here from the heaviest load down.",
      },
    },
  },
  // ══ Finland — whole-country POLLEN ranking (country "FI") ════════════════════════════════════════════════════════════
  {
    slug: "pollen-finland", kind: "pollen", country: "FI", wholeCountry: true, regionSlug: "finland", regionEn: "Finland", inSitemap: true,
    copy: {
      en: {
        title: "Pollen in Finland — Live Count Ranking",
        label: "Finland",
        metaTitle: "Pollen in Finland — where the birch count peaks live",
        metaDesc: "Live pollen ranking for Finland: the short, sharp northern season and the loads that blow in from the south-east, updated hourly.",
        lead: (d) => d.city
          ? `Finland's heaviest pollen right now is over ${d.city}, at ${round(d.value!)} grains/m³. The northern season starts late and then compresses: once the thaw is through, alder and birch can go from nothing to a peak within days, with none of the long, gentle build-up that further south gives people time to prepare for. Long-range transport counts for more here than almost anywhere — a southerly airstream can carry birch pollen up from the Baltic states or from Russia days before Finnish trees open at all. The ${d.count} highest counts are refreshed every hour.`
          : "A short northern spring gives Finland a short, sharp pollen season — and some years it arrives on the wind before the local trees are ready. Once counts come in, Helsinki, Espoo, Tampere, Turku, Jyväskylä, Kuopio and Oulu are ranked here from the heaviest load down.",
      },
    },
  },
  // ══ South Africa — whole-country DROUGHT ranking (country "ZA") ═══════════════════════════════════════════════════════
  {
    slug: "dry-spell-south-africa", kind: "drought", country: "ZA", wholeCountry: true, regionSlug: "south-africa", regionEn: "South Africa", inSitemap: true,
    copy: {
      en: {
        title: "Dry Spell in South Africa — Live Ranking",
        label: "South Africa",
        metaTitle: "Dry spell in South Africa — the longest run without rain",
        metaDesc: "Live dry-spell ranking for South Africa: where it has gone longest without rain, from the winter-rainfall Cape to the summer-rainfall Highveld, updated hourly.",
        lead: (d) => d.city
          ? `South Africa's longest dry spell is running at ${d.city}, ${round(d.value!)} days since the last real rain. The country keeps two rainfall calendars at once: the Western Cape fills its dams in winter off Atlantic fronts, while the Highveld and the east wait for summer thunderstorms, so the same dry fortnight means opposite things at either end. ${d.count} cities ranked by days since rain.`
          : "Cape Town spent the summer of 2018 counting down to Day Zero, the date the municipal taps were to be closed and the city sent to collection points; it came within about three months of it. This ranking follows the current run city by city, counting days since the last millimetre, as soon as readings land.",
      },
    },
  },
];

// ── Full-locale merge for the whole-country heat rankings ────────────────────
// Each whole-country topic authors its primary tongue(s) inline above; the generated
// WHOLE_COUNTRY_EXTRA (native-translator output, ./bundesland-news-extra-locales) fills EVERY
// remaining SEO language so all 34 render a native /<lang> twin + hreflang + sitemap entry. The
// inline copy always wins (never overwritten); token placeholders in the generated leads are
// interpolated into the same lead() shape the inline copy uses.
//
// `{value}` prints the raw metric the ranking sorts on; `{valueKm}` prints it converted from metres
// to kilometres to one decimal. The fog rankings need the second: their metric is visibility in
// metres, but every language writes the lead in km, so a `{value}` template would read "850 km".
function fillWcToken(s: string, d: BundeslandLead, lang?: string): string {
  // Das Wort VOR {city} verschmilzt im Franzoesischen mit dem Namen: "au-dessus de
  // {city}" muss "au-dessus d'Amsterdam" ergeben, "que {city}" -> "qu'Ankara".
  // Siehe seo/fr-liaison; alle anderen Sprachen ersetzen unveraendert.
  const v = {
    city: d.city ?? "",
    valueKm: String(Math.round((d.value ?? 0) / 100) / 10),
    value: String(round(d.value ?? 0)),
    count: String(d.count ?? 0),
  };
  if (lang === "fr") return frInterpolate(s, v, false);
  return s
    .split("{city}").join(v.city)
    .split("{valueKm}").join(v.valueKm)
    .split("{value}").join(v.value)
    .split("{count}").join(v.count);
}
for (const t of BUNDESLAND_TOPICS) {
  const extra = WHOLE_COUNTRY_EXTRA[t.slug];
  if (!extra) continue;
  const copy = t.copy as Record<string, BundeslandCopy>;
  for (const lang of Object.keys(extra)) {
    if (copy[lang]) continue; // inline-authored native copy wins
    const x = extra[lang];
    copy[lang] = {
      title: x.title,
      label: x.label,
      metaTitle: x.metaTitle,
      metaDesc: x.metaDesc,
      lead: (d) => (d.city ? fillWcToken(x.leadCity, d, lang) : x.leadEmpty),
    };
  }
}

// ── Lookups ──────────────────────────────────────────────────────────────────
const BY_SLUG = new Map(BUNDESLAND_TOPICS.map((t) => [t.slug, t]));

export const BUNDESLAND_SLUGS: string[] = BUNDESLAND_TOPICS.map((t) => t.slug);
/** Slugs safe to advertise in the sitemap (regions expected to clear the ≥5-city index gate). */
export const BUNDESLAND_SITEMAP_SLUGS: string[] = BUNDESLAND_TOPICS.filter((t) => t.inSitemap).map((t) => t.slug);

export function getBundeslandTopic(slug: string): BundeslandTopic | undefined {
  return BY_SLUG.get(slug);
}

export function isBundeslandNewsSlug(slug: string): boolean {
  return BY_SLUG.has(slug);
}

/** ISO-2 country of a topic (defaults to Germany). */
export function bundeslandCountry(topic: BundeslandTopic): NonNullable<BundeslandTopic["country"]> {
  return topic.country ?? "DE";
}

/** Copy for a topic in `lang`, falling back to English for any language the topic doesn't author. */
/** The decimal separator `lang` writes, asked of Intl rather than hard-coded per language. */
const decimalSep = (lang: string): string => {
  try {
    return new Intl.NumberFormat(lang).format(1.1).charAt(1);
  } catch {
    return ".";
  }
};

/**
 * The metaTitle as the translator wrote it — BEFORE the 49-unit body clamp.
 *
 * `bundeslandCopy` clamps to the body budget because the brand template appends 13 characters,
 * and that clamp deletes the descriptive tail rather than truncating. `weatherNewsMetadata`
 * budgets the title itself (see absoluteTitle) and therefore needs the unclamped source: passing
 * the clamped one would mean re-clamping an already-shortened string, which is exactly the
 * measurement trap that hid this for a fortnight — clamping twice is idempotent, so the loss
 * looked like it was not happening.
 */
export function bundeslandMetaTitleRaw(topic: BundeslandTopic, lang: string): string {
  const copy = (topic.copy as Record<string, BundeslandCopy>)[lang] ?? topic.copy.en;
  return copy.metaTitle;
}

export function bundeslandCopy(topic: BundeslandTopic, lang: string): BundeslandCopy {
  const copy = (topic.copy as Record<string, BundeslandCopy>)[lang] ?? topic.copy.en;
  // This accessor is the ONLY path to a whole-country title, and it was the only per-view locale
  // accessor that did not end in the clamp — its sibling branch in WeatherNewsView goes through
  // ps(), which clamps via maybeClampTitle because the key ends in ".metaTitle". These titles are
  // read straight off the object, so nothing shortened them and the separator question was moot:
  // a title with a perfect " — " shipped exactly as long as one without.
  //
  // Measured over all 10,601 templates (02.09.2026): 6,730 (63.5 %) exceeded the 49-character body
  // budget and 2,627 (24.8 %) exceeded the external 70-character threshold once Next appends
  // " — Weathervio" — French worst at 241 of 322. Clamping here takes those to 54 and 12; what
  // survives is the set that carries no separator to cut at, fixed in the copy itself.
  //
  // Built into a COPY, never assigned back onto `topic.copy`: an untranslated language falls back
  // to `topic.copy.en`, so writing through the reference would clamp the English original for
  // every other caller too.
  const metaTitle = clampTitle(copy.metaTitle);
  // The description half of the same gap. ps() sends every `*.metaDesc` through clampMeta; this
  // accessor sent none, so 3.772 of the 10.601 generated descriptions shipped longer than the 160
  // characters Google renders, the longest at 231. Only the META description is affected — the
  // VISIBLE lead on the page comes from `lead()`, which is deliberately left long.
  const metaDesc = clampMeta(copy.metaDesc);
  // The visibility leads compute their kilometres inline (`Math.round(v / 100) / 10`), and JS
  // number-to-string is locale-INDEPENDENT: every language printed "17.9 km", including the ones
  // that write a comma. Rewriting all ~660 templates to thread a formatter through would touch
  // every line of this file for one character, so the separator is applied once, here, where the
  // language is already known. Only digit-dot-digit is touched, so ordinals ("1."), abbreviations
  // and URLs inside a lead are left alone.
  const sep = decimalSep(lang);
  const clamped = metaTitle === copy.metaTitle && metaDesc === copy.metaDesc;
  if (sep === ".") return clamped ? copy : { ...copy, metaTitle, metaDesc };
  return { ...copy, metaTitle, metaDesc, lead: (d) => copy.lead(d).replace(/(\d)\.(\d)/g, `$1${sep}$2`) };
}

/** The non-English locales a topic authors natively (order = declaration order). These get a real
 *  indexable /<lang> twin + hreflang alternate; every other language canonicalises onto the EN URL. */
export function bundeslandNativeLocales(topic: BundeslandTopic): string[] {
  return Object.keys(topic.copy).filter((l) => l !== "en");
}

/** Does a topic author native copy for `lang` (i.e. should the /<lang> twin be advertised)? */
export function bundeslandHasLocale(topic: BundeslandTopic, lang: string): boolean {
  return lang !== "en" && Object.prototype.hasOwnProperty.call(topic.copy, lang);
}

/** Slug-keyed hreflang predicate for a Bundesland topic — for the sitemap + metadata clusters. An
 *  unknown slug yields a predicate that advertises no /<lang> twins (en + x-default only). */
export function bundeslandLocalePredicate(slug: string): (lang: string) => boolean {
  const topic = BY_SLUG.get(slug);
  return (lang: string) => (topic ? bundeslandHasLocale(topic, lang) : false);
}

/** Countries whose heat rankings roll up into the Europe-wide heatwave topic (for onward links). */
// European countries whose per-country rankings roll up into the Europe-wide national topic OF THE
// SAME METRIC (heatwave-europe, cold-snap-europe, …). Not every metric has a Europe-wide national
// topic — see KIND_EU_NATIONAL. Non-European countries interlink via siblingBundesland instead.
const EUROPE_HEAT_ROLLUP = new Set(["DE", "NL", "IT", "ES", "PT", "LU", "FR", "GR", "HR", "CH", "LI", "GB", "IE", "DK", "MT", "SE", "NO", "FI", "IS", "PL", "UA", "RO", "CZ", "BE", "HU", "SK", "BG", "RS", "SI", "LT", "LV", "EE", "BA", "CY", "AL", "MK", "BY", "MD"]);

/** Continent bucket per whole-country ISO-2 — groups the whole-country heat cluster so a topic links
 *  to its own continent's rankings first (the "national heat rankings" onward tier stays legible as
 *  the country set grows). Transcontinental RU/TR are bucketed with Europe for clustering. */
const WC_CONTINENT: Record<string, string> = {
  TN: "africa", MA: "africa", DZ: "africa", EG: "africa", ZA: "africa", NA: "africa", BW: "africa", ZW: "africa",
  NG: "africa", KE: "africa", ET: "africa", GH: "africa", TZ: "africa", UG: "africa", SN: "africa", CI: "africa", CM: "africa", AO: "africa", MZ: "africa", ZM: "africa", SD: "africa", LY: "africa",
  QA: "gulf", KW: "gulf", SA: "gulf", BH: "gulf", AE: "gulf", OM: "gulf", IQ: "gulf",
  IL: "gulf", JO: "gulf", LB: "gulf", SY: "gulf",
  IT: "europe", ES: "europe", PT: "europe", LU: "europe", FR: "europe", GR: "europe", HR: "europe", CH: "europe",
  PL: "europe", UA: "europe", RO: "europe", CZ: "europe", BE: "europe", HU: "europe", SK: "europe", BG: "europe", RS: "europe", SI: "europe", LT: "europe", LV: "europe", EE: "europe", BA: "europe", CY: "europe", AL: "europe", MK: "europe", BY: "europe", MD: "europe",
  LI: "europe", GB: "europe", IE: "europe", DK: "europe", MT: "europe", RU: "europe", TR: "europe",
  SE: "europe", NO: "europe", FI: "europe", IS: "europe", AT: "europe",
  CA: "americas", BR: "americas", AR: "americas", PE: "americas", MX: "americas", US: "americas", CL: "americas",
  CO: "americas", VE: "americas", EC: "americas", BO: "americas", UY: "americas", PY: "americas", CR: "americas", PA: "americas", GT: "americas", CU: "americas", DO: "americas", JM: "americas", HN: "americas",
  IN: "asia", CN: "asia", JP: "asia", KZ: "asia", ID: "asia", PH: "asia", PK: "asia", TH: "asia", IR: "asia",
  KR: "asia", VN: "asia", MY: "asia", SG: "asia", TW: "asia", HK: "asia", BD: "asia", LK: "asia", NP: "asia", MN: "asia", MM: "asia", KH: "asia", UZ: "asia", AF: "asia",
  AU: "oceania", NZ: "oceania",
};

/** The Europe-wide national topic per metric (for onward rollup links). Metrics without a Europe-wide
 *  national counterpart are absent: storm is DE-only (storm-germany), and snow/pollen are geo-specific
 *  (snow-alps / pollen-germany) rather than continent-wide. */
const KIND_EU_NATIONAL: Partial<Record<BundeslandKind, string>> = {
  heat: "heatwave-europe", cold: "cold-snap-europe", rain: "heavy-rain-europe", uv: "uv-index-europe",
  aqi: "air-quality-europe", warmNight: "tropical-nights-europe", feels: "feels-like-europe", mugginess: "mugginess-europe",
};

/** The national topic a region/country page rolls up into (for onward links), or null when none
 *  applies. European countries roll into the Europe-wide topic OF THEIR METRIC; German storm regions
 *  into storm-germany; everything else interlinks via siblingBundesland instead. */
export function nationalCounterpart(topic: BundeslandTopic): string | null {
  const cc = bundeslandCountry(topic);
  if (topic.kind === "storm") return cc === "DE" ? "storm-germany" : null;
  const nat = KIND_EU_NATIONAL[topic.kind];
  return nat && EUROPE_HEAT_ROLLUP.has(cc) ? nat : null;
}

/** Sibling topics of the same kind for the onward-links cluster (current excluded). A subnational
 *  region links to same-country regions — a German state to German states, a Dutch province to Dutch
 *  provinces, never across the border. A whole-country ranking has no same-country peer, so it forms
 *  a cross-border cluster with the OTHER whole-country rankings of its kind (the "national heat
 *  rankings" tier: Tunisia ↔ the Gulf states ↔ Italy/Spain/Portugal/…). */
export function siblingBundesland(topic: BundeslandTopic): BundeslandTopic[] {
  if (topic.wholeCountry) {
    // Same-continent whole-country rankings first, then the rest — capped so the onward cluster stays
    // legible as the country set grows past a couple of dozen.
    const cont = WC_CONTINENT[bundeslandCountry(topic)];
    const all = BUNDESLAND_TOPICS.filter((t) => t.wholeCountry && t.kind === topic.kind && t.slug !== topic.slug);
    const same = all.filter((t) => WC_CONTINENT[bundeslandCountry(t)] === cont);
    const other = all.filter((t) => WC_CONTINENT[bundeslandCountry(t)] !== cont);
    return [...same, ...other].slice(0, 12);
  }
  const cc = bundeslandCountry(topic);
  return BUNDESLAND_TOPICS.filter((t) => !t.wholeCountry && t.kind === topic.kind && bundeslandCountry(t) === cc && t.slug !== topic.slug);
}
