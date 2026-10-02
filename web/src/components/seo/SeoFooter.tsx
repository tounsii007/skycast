// Site-wide SEO footer + crawl bridge into the ~1.15M-page weather tree — the SERVER half.
//
// It resolves every label and href for the ROUTE language and hands the result to
// SeoFooterView (the client half), which does nothing but rotate which slice of each pool is
// shown. That split is the whole point of this file: the four helpers used below —
// hubStrings, bestTimeStrings, legalT and localizedCity/Country — are thin functions over very
// fat per-language tables (~1.5 MB of source between them), and importing them from a
// "use client" module put all of it in the client bundle of EVERY page, because the footer is
// on every page. Measured on the live site before the split: 1.19 MB of compressed JS per city
// page, the three largest chunks being the beach-hub locale table, the exonym table and the
// country-name table. On the server these tables cost nothing per request — they are already
// resident, and only the ~100 resolved strings travel.
//
// Light by design — NO import from locations.ts (the 50MB dataset).
import { legalT } from "@/lib/legal-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { tstr } from "@/lib/i18n-server";
import { bestTimeStrings } from "@/lib/seo/best-time-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { airportHubStr } from "@/lib/seo/airport-hub-locales";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { SeoFooterView, type FooterLink, type SeoFooterData } from "./SeoFooterView";
import { frInterpolate } from "@/lib/seo/fr-liaison";

// City pool — {English name (for localizedCity), canonical EN path}. Rotated 10-at-a-time,
// so a bigger pool means more of the tree surfaces across refreshes/crawls.
const CITY_POOL: Array<[string, string]> = [
  ["London", "/weather/united-kingdom/london"], ["New York", "/weather/united-states/new-york-city"],
  ["Paris", "/weather/france/paris"], ["Tokyo", "/weather/japan/tokyo"], ["Berlin", "/weather/germany/berlin"],
  ["Sydney", "/weather/australia/sydney"], ["Madrid", "/weather/spain/madrid"], ["Rome", "/weather/italy/rome"],
  ["Toronto", "/weather/canada/toronto"], ["Amsterdam", "/weather/netherlands/amsterdam"],
  ["Dubai", "/weather/united-arab-emirates/dubai"], ["Singapore", "/weather/singapore/singapore"],
  ["Istanbul", "/weather/turkiye/istanbul"], ["Barcelona", "/weather/spain/barcelona"],
  ["Vienna", "/weather/austria/vienna"], ["Munich", "/weather/germany/munich"],
  ["Los Angeles", "/weather/united-states/los-angeles"], ["Hong Kong", "/weather/hong-kong/hong-kong"],
  ["Lisbon", "/weather/portugal/lisbon"], ["Prague", "/weather/czechia/prague"],
  ["Bangkok", "/weather/thailand/bangkok"], ["Cairo", "/weather/egypt/cairo"],
  ["Stockholm", "/weather/sweden/stockholm"], ["Athens", "/weather/greece/athens"],
  ["Seoul", "/weather/south-korea/seoul"], ["Shanghai", "/weather/china/shanghai"],
  ["Mumbai", "/weather/india/mumbai"], ["Rio de Janeiro", "/weather/brazil/rio-de-janeiro"],
  ["San Francisco", "/weather/united-states/san-francisco"], ["Miami", "/weather/united-states/miami"],
  ["Copenhagen", "/weather/denmark/copenhagen"], ["Zurich", "/weather/switzerland/zurich"],
  ["Brussels", "/weather/belgium/brussels"], ["Warsaw", "/weather/poland/warsaw"],
  ["Budapest", "/weather/hungary/budapest"], ["Dublin", "/weather/ireland/dublin"],
  ["Venice", "/weather/italy/venice"], ["Milan", "/weather/italy/milan"],
  ["Nice", "/weather/france/nice"], ["Kyoto", "/weather/japan/kyoto"],
  ["Buenos Aires", "/weather/argentina/buenos-aires"], ["Cape Town", "/weather/south-africa/cape-town"],
  ["Mexico City", "/weather/mexico/mexico-city"], ["Auckland", "/weather/new-zealand/auckland"],
];
// Country pool — {ISO-2 (for localizedCountry), English name, slug}.
const COUNTRY_POOL: Array<[string, string, string]> = [
  ["US", "United States", "united-states"], ["DE", "Germany", "germany"], ["GB", "United Kingdom", "united-kingdom"],
  ["FR", "France", "france"], ["ES", "Spain", "spain"], ["IT", "Italy", "italy"], ["CA", "Canada", "canada"],
  ["AU", "Australia", "australia"], ["JP", "Japan", "japan"], ["NL", "Netherlands", "netherlands"],
  ["BR", "Brazil", "brazil"], ["IN", "India", "india"], ["MX", "Mexico", "mexico"], ["TR", "Turkey", "turkey"],
  ["AE", "United Arab Emirates", "united-arab-emirates"], ["ZA", "South Africa", "south-africa"],
  ["GR", "Greece", "greece"], ["PT", "Portugal", "portugal"], ["TH", "Thailand", "thailand"],
  ["EG", "Egypt", "egypt"], ["MA", "Morocco", "morocco"], ["ID", "Indonesia", "indonesia"],
  ["CH", "Switzerland", "switzerland"], ["AT", "Austria", "austria"], ["IE", "Ireland", "ireland"],
  ["SE", "Sweden", "sweden"], ["NO", "Norway", "norway"], ["PL", "Poland", "poland"],
  ["AR", "Argentina", "argentina"], ["KR", "South Korea", "south-korea"], ["VN", "Vietnam", "vietnam"],
];
// Best-time-to-visit example pool (countries + famous islands), rotated into the Explore
// column. Labels reuse the localized best-time crumb ("Best time to visit · {name}"). `cc`
// set → localize as a country name; empty → localize as a city/island exonym.
// All three pools below call localizedCity with TWO arguments, which is safe only because they
// are curated: every name in them is bound to the country it actually names (London->GB,
// Bali->ID, Sydney->AU, all 42 bound entries of CITY_POOL and 14 of COMPARE_POOL check out).
// A caller without a country gets an exonym even when EXONYM_CC binds it elsewhere, so a NEW
// entry whose name also exists in another country (Kochi IN/JP, Worcester GB/US) must not be
// added here without carrying its country.
const BESTTIME_POOL: Array<[string, string, string]> = [
  ["ES", "Spain", "spain"], ["IT", "Italy", "italy"], ["JP", "Japan", "japan"], ["TH", "Thailand", "thailand"],
  ["GR", "Greece", "greece"], ["PT", "Portugal", "portugal"], ["MX", "Mexico", "mexico"], ["TR", "Turkey", "turkey"],
  ["MA", "Morocco", "morocco"], ["FR", "France", "france"],
  ["", "Bali", "bali"], ["", "Tenerife", "tenerife"], ["", "Maldives", "maldives"], ["", "Mallorca", "mallorca"],
  ["", "Santorini", "santorini"], ["", "Phuket", "phuket"], ["", "Dubai", "dubai"], ["", "Djerba", "djerba"],
];
// City comparison pool (self-labelled "A vs. B"), rotated into the Explore column.
const COMPARE_POOL: Array<[string, string, string]> = [
  ["London", "Paris", "london-vs-paris"], ["New York", "Tokyo", "new-york-city-vs-tokyo"], ["Dubai", "Singapore", "dubai-vs-singapore"],
  ["Rome", "Barcelona", "rome-vs-barcelona"], ["Madrid", "Barcelona", "madrid-vs-barcelona"], ["Sydney", "Melbourne", "sydney-vs-melbourne"],
  ["Berlin", "Munich", "berlin-vs-munich"], ["Los Angeles", "Miami", "los-angeles-vs-miami"],
];

const interp = (s: string, p: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

/** How many entries each column shows — the Explore column's length, which the others match. */
const EXPLORE_STATIC = 8;

/**
 * Build the footer's link data for one language. Exported so a test can assert the invariants
 * that used to be implicit in the JSX: English never gets a language prefix (it IS the
 * x-default surface), an SEO language prefixes every link, and no label is a raw i18n key.
 */
export function seoFooterData(code: string, off = 0): SeoFooterData {
  const t = (k: string) => tstr(code, k);
  // Localized routes exist only for the SEO languages; otherwise link the EN route. English is
  // the un-prefixed x-default, so it deliberately gets no prefix here — see lib/seo-url.
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";
  const hub = hubStrings(code);
  const bt = bestTimeStrings(code);
  const cityWeather = t("foot.cityWeather");

  const rot = <T,>(pool: T[], n: number): T[] => {
    const o = ((off % pool.length) + pool.length) % pool.length;
    return pool.slice(o).concat(pool.slice(0, o)).slice(0, n);
  };

  const btLinks: FooterLink[] = rot(BESTTIME_POOL, 4).map(([cc, name, slug]) => ({
    l: bt("crumb", { name: cc ? localizedCountry(cc, code, name) : localizedCity(name, code) }),
    h: `${seoPrefix}/best-time-to-visit/${(cc && countrySlugFromCode(cc)) || slug}`,
  }));
  const cmpLinks: FooterLink[] = rot(COMPARE_POOL, 2).map(([a, b, slug]) => ({
    l: `${localizedCity(a, code)} vs. ${localizedCity(b, code)}`,
    h: `${seoPrefix}/weather-compare/${slug}`,
  }));

  const explore: FooterLink[] = [
    { l: t("foot.bestHiking"), h: "/best-weather-for-hiking" },
    { l: t("foot.bestCycling"), h: "/best-weather-for-cycling" },
    { l: t("foot.rainMap"), h: "/weather-maps/rain" },
    { l: t("foot.tempMap"), h: "/weather-maps/temperature" },
    { l: t("foot.windMap"), h: "/weather-maps/wind" },
    { l: t("foot.cloudMap"), h: "/weather-maps/clouds" },
    { l: t("foot.stormMap"), h: "/weather-maps/lightning" },
    // The news HUB, not a single topic. It used to point at /weather-news/weather, which is the
    // one topic `rankable` excludes by name — so the site's only footer entry into the news
    // vertical was a permanently noindex page.
    { l: t("foot.news"), h: "/weather-news" },
    // The airport directory — the entry point for ~8,600 detail pages that the country hubs
    // only sample six at a time.
    { l: airportHubStr(code, "hubMetaTitle"), h: "/airport-weather" },
  ]
    .map((x) => ({ l: x.l, h: `${seoPrefix}${x.h}` }))
    .concat(btLinks, cmpLinks, [
      { l: t("evh.heading"), h: `${seoPrefix}/event-weather` },
      // The vertical index hubs (list ALL curated destinations) — better link targets
      // than a single example slug, and localized per language.
      { l: hub("beach.crumb"), h: `${seoPrefix}/beach-weather` },
      { l: hub("ski.crumb"), h: `${seoPrefix}/ski-weather` },
      { l: hub("bt.crumb"), h: `${seoPrefix}/best-time-to-visit` },
    ]);

  // Both pools are larger than the column length, so the rotation still surfaces a fresh
  // slice on the next crawl — the client half re-picks the offset after mount.
  const colCount = explore.length;
  const cities: FooterLink[] = CITY_POOL.map(([name, path]) => ({
    l: interp(cityWeather, { city: localizedCity(name, code) }, code),
    h: `${seoPrefix}${path}`,
  }));
  const countries: FooterLink[] = COUNTRY_POOL.map(([cc, name, slug]) => ({
    l: localizedCountry(cc, code, name),
    h: `${seoPrefix}/country/${countrySlugFromCode(cc) || slug}`,
  }));

  const bottom: FooterLink[] = [
    { l: t("foot.allCountries"), h: `${seoPrefix}/weather-countries` },
    { l: hub("dir.crumb"), h: `${seoPrefix}/weather-cities` },
    { l: hub("cmp.crumb"), h: `${seoPrefix}/weather-compare` },
    { l: t("foot.about"), h: `${seoPrefix}/about` },
    { l: legalT(code, "foot.imprint"), h: `${seoPrefix}/imprint` },
    { l: legalT(code, "foot.privacy"), h: `${seoPrefix}/privacy` },
    { l: legalT(code, "foot.contact"), h: `${seoPrefix}/contact` },
  ];

  return {
    titles: { cities: t("foot.popularCities"), countries: t("foot.topCountries"), explore: t("foot.explore") },
    // Hand the client the FULL pools so rotation has something to rotate; `colCount` decides
    // how many it renders at a time.
    cities,
    countries,
    explore: explore.slice(0, Math.max(EXPLORE_STATIC, colCount)),
    bottom,
  };
}

/** `lang` is the ROUTE language ("en" on the un-prefixed x-default tree). */
export function SeoFooter({ lang = "en" }: { lang?: string }) {
  return <SeoFooterView data={seoFooterData(lang)} />;
}
