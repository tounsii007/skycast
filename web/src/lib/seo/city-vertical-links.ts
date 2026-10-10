// ── Per-city SPECIALIST-VERTICAL link set ────────────────────────────────────────────────────
// Every one of these verticals renders a real, data-backed page for any city
// (/heat-stress/<country>/<city>, /fire-weather/…, /soaring-weather/…, …), but until now not one
// of them was linked from anywhere in the UI: the city page's "More for <city>" cluster only knew
// air-quality · pollen · best-time · weather-history · climate, and the vertical HUBS only link
// their own 24 popular world cities. A visitor in a mid-sized city therefore had no path at all to
// their own heat-stress / fire / soaring page — the page existed and worked, but was unreachable
// except by typing the URL. This module is the missing backbone, shared so the city page and any
// future fan-out surface emit the SAME set under the SAME gates.
//
// Gates mirror each target's own robots meta exactly, so a link is never emitted to a noindex page:
//   • "secondary"  → cityDataRobots / SECONDARY_CITY_MIN_POP (50k + admin-seat exemption)
//   • "microNiche" → microNicheRobots / MICRO_NICHE_MIN_POP (300k, no admin-seat exemption)
//
// Deliberately NOT included:
//   • river-weather — cross-canonicalises to its /flood-risk twin, so linking both would just point
//     two chips at one canonical. RiverFlood.tsx links the twin itself, auf beiden Varianten.
//   • surf-weather and beach-weather — both gate on a MARINE data check (hasSurfData / the beach
//     payload), so for an inland city like Marburg the chip would point at a page with nothing on
//     it. Dieser Grund steht unberuehrt: er haengt am Meer, nicht an einer Bevoelkerungszahl, und
//     die Messung unten sagt ueber ihn nichts.
//
// `/flood-risk/` STAND BIS ZUM 10.10.2026 IN DIESER LISTE, mit der Begruendung, seine
// Indexierbarkeit haenge an hasFloodData (ein echter GloFAS-Wasserlauf, keine Landzelle), das
// brauche einen Upstream-Abruf, und blind zu verlinken schicke Besucher auf „hier ist kein
// Fluss"-Seiten. Beide Haelften sind gegen die Produktion nachgemessen worden, und beide treffen
// in dem Band, in dem der Chip ueberhaupt entsteht, NICHT zu:
//
//   60 von 60 Sitemap-Eintraegen (flood-risk-0.xml)                        indexierbar
//   28 von 28 Orten aus cities-2 (27 davon nachweislich ueber der 50k-      indexierbar
//      Schranke, geprueft am /uv-index-Zwilling)
//   25 von 25 Orten aus cities-6 (unter 50k)                               noindex
//
// Die dritte Zeile ist der Punkt: unterhalb der Schranke antwortet die Seite ohnehin noindex, und
// dort emittiert `cityMoreForLinks` wegen `tier: "secondary"` gar keinen Chip. Im Band darueber
// waren es 88 von 88. Der Inhalt zweier Binnenorte (Upland/Kalifornien, Tschechow/Russland) trug
// je 321 Abflusswerte in m³/s — keine „kein Fluss"-Hinweise. Die GloFAS-Landzelle liefert also
// auch abseits grosser Stroeme eine Reihe.
//
// Dazu kommt das Argument, das keine Messung braucht: die Sitemap bewirbt 4.302 flood-risk-URLs
// schon heute. Google wird auf sie gezeigt, nur die interne Verlinkung fehlte — das ist keine
// Vorsicht, sondern ein Widerspruch zwischen zwei Oberflaechen derselben Seite.
//
// `/climate-risk/` fehlte hier ohne jede Begruendung — es stand nicht einmal in dieser Liste.
// Es gattert wie `/climate/` (dieselbe Einsegment-Form, derselbe Floor in
// LOCALIZED_FLOOR_SLUG_VERTICAL), steht mit 3.914 URLs in der Sitemap und kam im Sitemap-Audit
// vom 10.10.2026 mit 15 von 15 sauber durch. `climate` war verlinkt, `climate-risk` nicht.
import type { City } from "@/lib/world-cities";
import type { PageLang } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { cityPath } from "./place-format";
import { viewCityTarget } from "./internal-links";
import { viewPath, withLangPrefix } from "./view-path";
import { citySecondaryIndexable, citySecondaryIndexableLang, cityMicroNicheIndexableLang } from "./robots";
import { isRetiredView } from "./retired-views";

/** view key (as used by viewCityTarget + the "<key>.breadcrumb" label, translated in all 34
 *  languages) → which population gate its per-city page applies. Ordered most- to least-universal;
 *  the city page renders them in this order. */
const CITY_VERTICALS: { view: string; tier: "secondary" | "microNiche" }[] = [
  { view: "uv", tier: "secondary" },
  { view: "heatstress", tier: "secondary" },
  { view: "nowcast", tier: "secondary" },
  { view: "fire", tier: "secondary" },
  { view: "mountain", tier: "secondary" },
  { view: "solar", tier: "secondary" },
  { view: "farming", tier: "secondary" },
  { view: "windenergy", tier: "secondary" },
  { view: "soaring", tier: "microNiche" },
  { view: "confidence", tier: "microNiche" },
];

export interface CityVerticalLink {
  view: string;
  href: string;
  label: string;
}

/**
 * The specialist-vertical links for one city, already localized and prefixed for `lang`.
 * Returns only the verticals whose per-city page is actually indexable for this city, so link
 * emission stays in lockstep with the robots meta (never fanning Googlebot into the noindex tail).
 */
export function cityVerticalLinks(city: City, lang: PageLang): CityVerticalLink[] {
  const secondary = citySecondaryIndexableLang(city, lang);
  const micro = cityMicroNicheIndexableLang(city, lang);
  const prefix = withLangPrefix("", lang);
  const base = cityPath(city);
  return CITY_VERTICALS.filter((v) => !isRetiredView(v.view) && (v.tier === "secondary" ? secondary : micro)).map((v) => ({
    view: v.view,
    href: `${prefix}${viewCityTarget(v.view, base)}`,
    label: ps(lang, `${v.view}.breadcrumb`),
  }));
}

// ── The FULL "More for <city>" cluster ───────────────────────────────────────────────────────
//
// WHY THIS EXISTS. cityVerticalLinks above covers the ten specialist verticals, but only the
// PRIMARY /weather page ever rendered the complete cluster (air-quality · pollen · best-time ·
// history · climate + those ten). Every specialist vertical hand-rolled its own "More for <city>"
// with two or three chips, each picked by hand and each different — measured live on 03.09.2026:
//
//   /rain-nowcast/germany/marburg-an-der-lahn  → 3 chips (weather · mountain · solar)
//   /weather/germany/marburg-an-der-lahn       → 16 chips
//
// Same city, same language, same indexability — 13 crawlable internal links present on one page
// and missing on the sibling that continues its intent. Multiply by ten verticals × 34 languages
// and that is the bulk of the site's internal-link surface simply not emitted. This builder is the
// one list they all render, so a vertical can never again silently carry a thinner cluster than
// its neighbour, and adding a view here reaches every surface at once.
//
// GATE. Both tiers ask "indexable in THIS language" (citySecondaryIndexableLang /
// cityMicroNicheIndexableLang), the same gate CityWeather uses, so a vertical page still shows
// exactly the cluster its own city page shows. This used to be the ENGLISH gate, on the theory that
// linking a localized noindex sibling costs no crawl budget because the city page already links it.
// GSC refuted that on 16.09.2026: 60,721 URLs "Excluded by noindex", 169 of 180 samples localized
// twins crawled on 14.–15.09. — the city page linked them with the same English gate, so both
// surfaces were feeding the tail. A localized page of a city below the 500k floor now simply
// carries fewer chips.
interface MoreForEntry {
  /** Stable key — also what a caller passes as `exclude` to drop its own view. */
  key: string;
  /** The URL's view segment, fed to viewPath so shadowed twins get their region-qualified URL. */
  slug: string;
  /** Optional trailing segment (the /hourly forecast variant). */
  sub?: string;
  tier: "primary" | "secondary" | "microNiche";
  /** English-only targets: /outdoor-weather and /faq hold their per-city ×33 index surface back,
   *  so linking them from a localized page would be a de→en cross-language link. */
  enOnly?: boolean;
  label: (lang: PageLang) => string;
}

/**
 * The cluster, in render order: the two PRIMARY-tier pages first (they clear a far lower
 * population bar, so they are the exits that exist even for the smallest town), then the
 * high-demand secondary verticals, then the specialist ten, then the English-only pair.
 */
const MORE_FOR: MoreForEntry[] = [
  { key: "weather", slug: "weather", tier: "primary", label: (l) => ps(l, "common.weatherForecast") },
  { key: "hourly", slug: "weather", sub: "hourly", tier: "primary", label: (l) => tstr(l, "page.hourlyTitle") },
  { key: "air-quality", slug: "air-quality", tier: "secondary", label: (l) => ps(l, "common.airQuality") },
  // Pollen is emitted on the population gate alone. CityWeather additionally checks that the air
  // payload carries grains (outside CAMS the page is a "no data" notice), but a vertical page has
  // no air fetch and must not add one just to decide a chip — the same call /air-quality already
  // makes for this link.
  { key: "pollen", slug: "pollen", tier: "secondary", label: (l) => ps(l, "common.pollenForecast") },
  { key: "best-time", slug: "best-time-to-visit", tier: "secondary", label: (l) => tstr(l, "nav.bestTime") },
  // Measured 03.09.2026: /long-range-forecast/<country>/<city> was linked from exactly ONE
  // surface in the whole site — the English /faq page. Not even the city page carried it. It
  // gates like every other secondary vertical (cityDataRobotsLang), so it belongs here.
  { key: "longrange", slug: "long-range-forecast", tier: "secondary", label: (l) => tstr(l, "nav.longrange") },
  { key: "history", slug: "weather-history", tier: "secondary", label: (l) => tstr(l, "nav.history") },
  { key: "climate", slug: "climate", tier: "secondary", label: (l) => tstr(l, "nav.climate") },
  // Direkt hinter `climate`, weil es dieselbe Einsegment-URL und denselben Floor traegt — und
  // weil die beiden Seiten einander fortsetzen: /climate/<ort> ist der Normalzustand,
  // /climate-risk/<ort> seine Projektion.
  { key: "climate-risk", slug: "climate-risk", tier: "secondary", label: (l) => tstr(l, "nav.climateRisk") },
  { key: "uv", slug: "uv-index", tier: "secondary", label: (l) => ps(l, "uv.breadcrumb") },
  { key: "heatstress", slug: "heat-stress", tier: "secondary", label: (l) => ps(l, "heatstress.breadcrumb") },
  { key: "nowcast", slug: "rain-nowcast", tier: "secondary", label: (l) => ps(l, "nowcast.breadcrumb") },
  { key: "fire", slug: "fire-weather", tier: "secondary", label: (l) => ps(l, "fire.breadcrumb") },
  { key: "mountain", slug: "mountain-weather", tier: "secondary", label: (l) => ps(l, "mountain.breadcrumb") },
  { key: "solar", slug: "solar-weather", tier: "secondary", label: (l) => ps(l, "solar.breadcrumb") },
  { key: "farming", slug: "farming-weather", tier: "secondary", label: (l) => ps(l, "farming.breadcrumb") },
  { key: "windenergy", slug: "wind-energy", tier: "secondary", label: (l) => ps(l, "windenergy.breadcrumb") },
  // Die Hydrologie-Seite. NUR /flood-risk, nie /river-weather: die beiden teilen sich ein
  // Canonical, und zwei Chips auf ein Canonical sind ein Chip zu viel. RiverFlood.tsx schliesst
  // diesen Schluessel auf BEIDEN Varianten aus — es verlinkt den Zwilling selbst.
  { key: "flood-risk", slug: "flood-risk", tier: "secondary", label: (l) => ps(l, "common.floodRisk") },
  { key: "soaring", slug: "soaring-weather", tier: "microNiche", label: (l) => ps(l, "soaring.breadcrumb") },
  { key: "confidence", slug: "forecast-confidence", tier: "microNiche", label: (l) => ps(l, "confidence.breadcrumb") },
  { key: "outdoor", slug: "outdoor-weather", tier: "secondary", enOnly: true, label: () => "Outdoor activity weather" },
  { key: "faq", slug: "faq", tier: "secondary", enOnly: true, label: () => "Weather FAQ" },
];

/** Every key MORE_FOR knows — the vocabulary `exclude` accepts, exported so the test can pin that
 *  each view page excludes a key that actually exists (a typo would silently self-link). */
export const MORE_FOR_KEYS: readonly string[] = MORE_FOR.map((e) => e.key);

/**
 * The complete, localized "More for <city>" cluster for one city — the same set the primary
 * /weather page renders, minus the caller's own view.
 *
 * `exclude` is the view's own key (or several), so a page never links to itself. Paths come from
 * viewPath, not from a string replace on the city path: it is the single canonical-URL rule, so a
 * shadowed twin gets its region-qualified URL and a place with no publishable slug yields `null`
 * and is dropped rather than pointed at the view's hub.
 */
export function cityMoreForLinks(
  city: City,
  lang: PageLang,
  exclude: string | readonly string[] = [],
): CityVerticalLink[] {
  const skip = new Set(typeof exclude === "string" ? [exclude] : exclude);
  const secondary = citySecondaryIndexableLang(city, lang);
  const micro = cityMicroNicheIndexableLang(city, lang);
  // withLangPrefix, not a local `lang === "en"` test: it is the one rule that also knows "en-US"
  // (climate-risk still carries that code), which a hand-rolled test turns into "/en-US/…".
  const prefix = withLangPrefix("", lang);
  const out: CityVerticalLink[] = [];
  for (const e of MORE_FOR) {
    if (skip.has(e.key) || isRetiredView(e.key)) continue;
    if (e.enOnly && lang !== "en") continue;
    if (e.tier === "secondary" && !secondary) continue;
    if (e.tier === "microNiche" && !micro) continue;
    const path = viewPath(e.slug, city, e.sub);
    if (!path) continue;
    out.push({ view: e.key, href: `${prefix}${path}`, label: e.label(lang) });
  }
  return out;
}
