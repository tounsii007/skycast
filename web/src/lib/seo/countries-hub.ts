// <head> + JSON-LD for the /weather-countries hub, shared by the bare route and its /<lang>/ twin.
// The country list + live temps are still built in the page (heavy DB + briefs); this module only
// localizes the metadata and structured data from countries-hub-i18n (title/desc/heading/FAQ × 33).
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, itemListLd, webPageLd, faqLd } from "@/lib/seo/jsonld";
import { tstr } from "@/lib/i18n-server";
import { ogCityImage } from "@/lib/seo/og-url";
import { countriesHubStrings, COUNTRIES_HUB_L10N } from "@/lib/seo/countries-hub-i18n";
import { allCountriesDetailed } from "@/lib/db/seo";
import { localizedCountry } from "@/lib/place-i18n";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";

const PATH = "/weather-countries";

/** The country list + a precomputed live today min/max per country (one chunked, met.no-backed
 *  batch, cached in shared Redis so it runs at most once per window across replicas). Shared by
 *  the bare route and its /<lang>/ twin — kept out of the page files so neither exports a
 *  non-Next symbol. */
export async function loadCountries() {
  const countries = await allCountriesDetailed();
  const briefs = await cachedJson(`grid:countries:${countries.length}`, RANK_BRIEFS_TTL, () =>
    getBriefsSparse(countries.map((c) => ({ lat: c.lat, lon: c.lon }))),
  );
  const temps: Record<string, { min: number; max: number; code: number; isDay: boolean }> = {};
  countries.forEach((c, i) => {
    const b = briefs[i];
    if (b) temps[c.cc] = { min: b.tempMin, max: b.tempMax, code: b.weatherCode, isDay: b.isDay };
  });
  return { countries, temps };
}

/** What the server rendered for the countries grid: the label per country AND the alphabetical
 *  position it put them in, for one language.
 *
 *  The explorer is a CLIENT component that renders, buckets and SORTS its grid by these names,
 *  and neither half of that is runtime-independent:
 *
 *    • `Intl.DisplayNames` — four codes are spelled differently by every browser (pinned in
 *      lib/region-names.ts), and a browser with no region data for the language at all falls
 *      back to English for all 255 (Electron ships none for `is`, so /is/ rendered Icelandic
 *      on the server and English in the browser);
 *    • `String.localeCompare(…, tag)` — collation is ICU data too. Even with identical labels,
 *      a browser without Icelandic collation sorts "Álandseyjar" before "Albanía" where Node
 *      sorts it after, and the whole grid shifts by one from there.
 *
 *  A reorder is not something suppressHydrationWarning can absorb — the cards at that index
 *  are genuinely different countries, with different flags and different weather icons. So the
 *  server sends both halves and the client reuses them verbatim for the pre-hydration render,
 *  which makes the two identical BY CONSTRUCTION rather than by hoping two ICUs agree. After
 *  mount the explorer re-localizes and re-sorts freely; hydration is over by then. */
export interface CountriesSsr {
  /** The language these were rendered in — the client only reuses them while it still shows it. */
  lang: string;
  /** cc → localized country name. */
  labels: Record<string, string>;
  /** cc → alphabetical rank, so the client can reproduce the order without collating. */
  order: Record<string, number>;
}

export function countriesSsr(countries: { cc: string; name: string }[], lang: string): CountriesSsr {
  const labels: Record<string, string> = {};
  for (const c of countries) labels[c.cc] = localizedCountry(c.cc, lang, c.name);
  const order: Record<string, number> = {};
  [...countries]
    .sort((a, b) => labels[a.cc].localeCompare(labels[b.cc], lang))
    .forEach((c, i) => { order[c.cc] = i; });
  return { lang, labels, order };
}

/** True when the countries hub has native copy for this language (drives the self-canonical). */
export function countriesTranslated(lang: string): boolean {
  return lang !== "en" && Object.prototype.hasOwnProperty.call(COUNTRIES_HUB_L10N, lang);
}

/** Localized <head>. A translated language gets a self-canonical + reciprocal hreflang cluster;
 *  anything else canonicalises back to the English /weather-countries. */
export function countriesHubMetadata(lang: string): Metadata {
  const s = countriesHubStrings(lang);
  const translated = countriesTranslated(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${PATH}`;
  const images = ogCityImage(s.heading, "", translated ? lang : "en", s.metaTitle, { kind: "country" });
  return {
    title: s.metaTitle,
    description: s.metaDesc,
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, countriesTranslated) },
    openGraph: { title: s.metaTitle, description: s.metaDesc, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title: s.metaTitle, description: s.metaDesc, images },
  };
}

/** Server-rendered JSON-LD (Breadcrumb + country ItemList + WebPage + FAQ) in the route language. */
export function countriesHubLd(lang: string, countries: Array<{ name: string; slug: string }>): string {
  const s = countriesHubStrings(lang);
  const translated = countriesTranslated(lang);
  const prefix = translated ? `/${lang}` : "";
  return jsonLdScript([
    trailLd([{ name: tstr(lang, "nav.home"), url: prefix ? `${prefix}/` : "" }, { name: s.heading, url: `${prefix}${PATH}` }]),
    itemListLd(s.heading, countries.map((c) => ({ name: c.name, url: `${prefix}/country/${c.slug}` }))),
    webPageLd({ path: `${prefix}${PATH}`, name: s.heading, description: s.metaDesc, dateModified: new Date().toISOString(), inLanguage: translated ? lang : "en" }),
    faqLd(s.faq),
  ]);
}
