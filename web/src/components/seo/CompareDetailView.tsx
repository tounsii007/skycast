import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { comparePairSlug } from "@/lib/slug";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { getBriefsDirect, reverseGeocodeDirect } from "@/lib/forecast-server";
import { canonicalCityName, localizedCity } from "@/lib/place-i18n";
import { weatherScore } from "@/lib/seo/weather-score";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { isSeoLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { trailLd, faqLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SHOWCASE_PAIRS, SHOWCASE_CANONICAL, isIndexableComparePair, topHolidayComparePairs } from "@/lib/seo/compare-pairs";
import { compareSuggestLabels } from "@/lib/seo/compare-suggest-i18n";
import { CompareView, type CompareSide } from "@/components/seo/CompareView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

// Every comparison detail is localizable in all SEO languages — the `cmp.*` copy
// (metaTitle/metaDesc/verdict/tie/faq…) already ships in every language (i18n-extra),
// so the `/<lang>/weather-compare/<pair>` twin reuses those translations via `tstr`
// (no per-view translator batch). Only English is served bare; every other SEO
// language gets a `/<lang>/` variant, hence the predicate excludes "en".
export const hasCompareLocale = (l: string): boolean => l !== "en" && isSeoLang(l);

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// A compare token is either a legacy single city slug ("london") or a country-scoped
// "<countrySlug>_<citySlug>" ("germany_marburg") — the latter disambiguates same-name
// cities (Marburg DE vs Marburg AU) by resolving WITHIN the country.
function tokenToCity(token: string): Promise<City | null> {
  const segs = token.includes("_") ? token.split("_").filter(Boolean) : [token];
  return resolveCityServer(segs);
}

export async function parseComparePair(slug: string): Promise<[City, City] | null> {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  const [a, b] = await Promise.all([tokenToCity(parts[0]), tokenToCity(parts[1])]);
  if (!a || !b) return null;
  return [a, b];
}

/** Are live briefs available for BOTH cities? Used by the metadata thin-content gate so a
 *  comparison that would render only the "data unavailable" placeholder is not indexed. */
async function compareDataAvailable(a: City, b: City): Promise<boolean> {
  try {
    const briefs = await getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]);
    return !!briefs[0] && !!briefs[1];
  } catch {
    return false;
  }
}

export async function compareDetailMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const pair = await parseComparePair(slug);
  if (!pair) return { title: "Compare weather — not found" };
  const [a, b] = pair;
  const translated = lang !== "en" && hasCompareLocale(lang);
  const aLoc = localizedCity(a.name, lang);
  const bLoc = localizedCity(b.name, lang);
  const title = interp(tstr(lang, "cmp.metaTitle"), { a: aLoc, b: bLoc });
  const description = interp(tstr(lang, "cmp.metaDesc"), { a: aLoc, b: bLoc });
  const cmpImages = ogCityImage(`${aLoc} vs ${bLoc}`, "", translated ? lang : "en", title);
  // Canonicalize EVERY form of an indexable comparison (either order, bare or country-
  // scoped tokens) onto the ONE indexed bare-sorted URL so internal links + the sitemap
  // consolidate to a single page. Showcase pairs stay self-canonical.
  const bareSlug = comparePairSlug(citySlug(a), citySlug(b));
  const indexedSlug = SHOWCASE_PAIRS.includes(slug)
    ? slug
    : SHOWCASE_CANONICAL[bareSlug] ?? ((await isIndexableComparePair(bareSlug)) ? bareSlug : null);
  const enPath = `/weather-compare/${indexedSlug ?? slug}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  // Index ONLY the canonical direction. The reverse and any country-scoped form
  // canonicalize to it but are noindex, so a pair is never indexed in both directions.
  let indexThis = indexedSlug != null && slug === indexedSlug;
  if (indexThis && !SKIP_DETAIL_PRERENDER && !(await compareDataAvailable(a, b))) {
    indexThis = false;
  }
  return {
    title,
    description,
    robots: indexThis ? undefined : { index: false, follow: true },
    alternates: indexThis
      ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasCompareLocale) }
      : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images: cmpImages },
    twitter: { card: "summary_large_image", title, description, images: cmpImages },
  };
}

export async function CompareDetailView({ slug, lang }: { slug: string; lang: PageLang }) {
  const pair = await parseComparePair(slug);
  if (!pair) notFound();
  const [a, b] = pair;
  const translated = lang !== "en" && hasCompareLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const inLanguage = translated ? lang : "en";
  const aLoc = localizedCity(a.name, lang);
  const bLoc = localizedCity(b.name, lang);
  const viewLang = translated ? lang : undefined; // undefined → CompareView follows client locale (EN base)

  // Parent-city reverse-geocodes don't depend on the briefs, so fire them off NOW and
  // await them later — one network stage instead of two.
  const revPromise = Promise.all([
    reverseGeocodeDirect(a.lat, a.lon),
    reverseGeocodeDirect(b.lat, b.lon),
  ]).catch(() => [null, null] as [null, null]);

  let briefs: Awaited<ReturnType<typeof getBriefsDirect>> = [];
  try {
    briefs = await getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]);
  } catch {
    briefs = [];
  }
  const [ba, bb] = briefs;

  if (!ba || !bb) {
    const home = tstr(lang, "nav.home");
    return (
      <div className="space-y-4 pb-6">
        <SetPagePlace name={a.name} countryCode={a.countryCode} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript([
            trailLd([{ name: home, url: `${prefix}/` }, { name: `${aLoc} vs ${bLoc}`, url: `${prefix}/weather-compare/${slug}` }]),
            webPageLd({ path: `${prefix}/weather-compare/${slug}`, name: `${aLoc} vs ${bLoc}`, dateModified: new Date().toISOString(), inLanguage }),
          ]) }}
        />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href={`${prefix}/`} className="transition hover:text-ink">{home}</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">{aLoc} vs {bLoc}</span>
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{aLoc} vs {bLoc}</h1>
        <p className="text-sm text-ink-dim">{tstr(lang, "cmp.unavailable")}</p>
        <div className="flex gap-2">
          <Link href={cityPath(a)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aLoc}</Link>
          <Link href={cityPath(b)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{bLoc}</Link>
        </div>
      </div>
    );
  }

  const sa = weatherScore(ba);
  const sb = weatherScore(bb);

  // Parent city for a district / surrounding so it's clear WHICH same-name place is compared.
  const [ra, rb] = await revPromise;
  const parentOf = (city: City, rev: Awaited<ReturnType<typeof reverseGeocodeDirect>>): string | undefined => {
    const p = (rev?.city || rev?.locality || "").trim();
    if (!p) return undefined;
    const nl = city.name.toLowerCase(), pl = p.toLowerCase();
    if (pl === nl || nl.includes(pl) || pl.includes(nl)) return undefined;
    return canonicalCityName(p, { admin1: rev?.principalSubdivision, countryCode: city.countryCode, lon: city.lon });
  };

  const mkSide = (city: City, brief: typeof ba, score: number, context?: string): CompareSide => ({
    name: city.name, context, countryCode: city.countryCode, country: countryName(city.countryCode), path: cityPath(city),
    temp: brief.temperature, apparent: brief.apparentTemperature, tempMax: brief.tempMax, tempMin: brief.tempMin,
    code: brief.weatherCode, precip: brief.precipProbMax, wind: brief.windSpeed, humidity: brief.humidity, uv: brief.uvIndexMax, score,
  });

  // Localized FAQ + verdict for the JSON-LD — matches what the /<lang>/ page (and a crawler
  // requesting it) renders, via the shared `cmp.*` translations.
  const winner = Math.abs(sa - sb) < 4 ? null : sa > sb ? { loc: aLoc, city: a } : { loc: bLoc, city: b };
  const verdict = winner
    ? interp(tstr(lang, "cmp.verdict"), { winner: winner.loc, sw: String(Math.max(sa, sb)), sl: String(Math.min(sa, sb)) })
    : interp(tstr(lang, "cmp.tie"), { a: aLoc, b: bLoc, sa: String(sa), sb: String(sb) });
  const faqs = [
    { q: interp(tstr(lang, "cmp.faqQ1"), { a: aLoc, b: bLoc }), a: verdict },
    { q: interp(tstr(lang, "cmp.faqQ2"), { a: aLoc, b: bLoc }), a: interp(tstr(lang, "cmp.faqA2"), { a: aLoc, b: bLoc, ta: `${round(ba.temperature)}°C`, tb: `${round(bb.temperature)}°C` }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: tstr(lang, "nav.home"), url: `${prefix}/` }, { name: `${aLoc} vs ${bLoc}`, url: `${prefix}/weather-compare/${slug}` }]),
    webPageLd({ path: `${prefix}/weather-compare/${slug}`, name: `${aLoc} vs ${bLoc}`, dateModified: new Date().toISOString(), inLanguage }),
    faqLd(faqs),
  ]);

  // Major cities of the PRIMARY city's country (population-ranked), for the third
  // suggestion list. Computed server-side so the place dataset never reaches the client.
  const skip = new Set([a.name.toLowerCase(), b.name.toLowerCase()]);
  const seen = new Set<string>();
  const countryCities: Array<[string, string]> = [];
  for (const c of await topCitiesOf(a.countryCode, 30)) {
    const k = c.name.toLowerCase();
    if (skip.has(k) || seen.has(k)) continue;
    seen.add(k);
    countryCities.push([c.name, c.countryCode]);
    if (countryCities.length >= 14) break;
  }

  // Ad monetizability mirrors the page's own index decision (compareDetailMetadata):
  // only the canonical showcase/indexable pair carries ads; the reverse direction,
  // country-scoped forms and non-curated pairs are noindex → ad-free. Data is known
  // available here (the !ba||!bb branch returned above).
  const adBareSlug = comparePairSlug(citySlug(a), citySlug(b));
  const adIndexedSlug = SHOWCASE_PAIRS.includes(slug)
    ? slug
    : SHOWCASE_CANONICAL[adBareSlug] ?? ((await isIndexableComparePair(adBareSlug)) ? adBareSlug : null);
  const compareIndexable = adIndexedSlug != null && slug === adIndexedSlug;

  // "Urlaubsvergleiche" — a rotating window of indexable holiday destination-vs-destination
  // comparisons (replaces the retired World Cup 2026 strip). Server-rendered so the rotation is
  // deterministic per ISR bucket; over successive revalidations it cycles the whole holiday
  // corpus, feeding Google fresh internal links each crawl.
  const cmpLabels = compareSuggestLabels(lang);
  const holidayCmp = await topHolidayComparePairs(14, Math.floor(Date.now() / (30 * 60 * 1000)));
  const prettyPlace = (s: string) => s.replace(/-/g, " ").replace(/(^|\s)\S/g, (ch) => ch.toUpperCase());

  return (
    <AdsAllowedProvider value={compareIndexable}>
    <>
      <SetPagePlace name={a.name} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CompareView a={mkSide(a, ba, sa, parentOf(a, ra))} b={mkSide(b, bb, sb, parentOf(b, rb))} countryCities={countryCities} lang={viewLang} />
      {holidayCmp.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={cmpLabels.holiday}>
          <h2 className="text-sm font-semibold text-ink">{cmpLabels.holiday}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {holidayCmp.map(({ pair, a: x, b: y }) => (
              <Link key={pair} href={`${prefix}/weather-compare/${pair}`} className="inset-surface inline-flex items-center rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink">
                {prettyPlace(x)} vs {prettyPlace(y)}
              </Link>
            ))}
          </div>
        </section>
      )}
      <FreshnessNote lang={inLanguage} />
    </>
    </AdsAllowedProvider>
  );
}
