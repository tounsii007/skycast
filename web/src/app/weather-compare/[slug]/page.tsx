import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { comparePairSlug } from "@/lib/slug";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { getBriefsDirect, reverseGeocodeDirect } from "@/lib/forecast-server";
import { canonicalCityName } from "@/lib/place-i18n";
import { weatherScore } from "@/lib/seo/weather-score";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SHOWCASE_PAIRS, SHOWCASE_CANONICAL, isIndexableComparePair } from "@/lib/seo/compare-pairs";
import { EXTRA } from "@/lib/i18n-extra";
import { CompareView, type CompareSide } from "@/components/seo/CompareView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

// Prerender only the established showcase pairs at build (cheap). The bounded indexable set
// (POOL=100 pairwise + tightly bounded country/curated tiers, see compare-pairs.ts) is indexable
// (robots below) + listed in the sitemap, so Google crawls them and they render on-demand via
// ISR. Pairs whose live data is unavailable are held out of the index (data gate below).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return SHOWCASE_PAIRS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const EN = EXTRA["en"];
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// A compare token is either a legacy single city slug ("london") or a country-scoped
// "<countrySlug>_<citySlug>" ("germany_marburg") — the latter disambiguates same-name
// cities (Marburg DE vs Marburg AU) by resolving WITHIN the country. We FIRST try the
// curated SEO dataset (fast, canonical). If the token names a place NOT in it — e.g. a
// reverse-geocoded admin division like "tunisia_delegation-de-djerba-midoun" — we fall
// back to a live geocode so the compare page resolves ANY real location instead of 404ing.
function tokenToCity(token: string): Promise<City | null> {
  const segs = token.includes("_") ? token.split("_").filter(Boolean) : [token];
  return resolveCityServer(segs); // dataset-first, live-geocode fallback for non-dataset places
}

async function parsePair(slug: string): Promise<[City, City] | null> {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  const [a, b] = await Promise.all([tokenToCity(parts[0]), tokenToCity(parts[1])]);
  if (!a || !b) return null;
  return [a, b];
}

/** Are live briefs available for BOTH cities? Used by the metadata thin-content gate so a
 *  comparison that would render only the "data unavailable" placeholder is not indexed. Reuses
 *  getBriefsDirect (same call the body makes → deduped by Next fetch memoization); any failure
 *  or a missing side counts as unavailable → noindex (fail-safe). */
async function compareDataAvailable(a: City, b: City): Promise<boolean> {
  try {
    const briefs = await getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]);
    return !!briefs[0] && !!briefs[1];
  } catch {
    return false;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pair = await parsePair(slug);
  if (!pair) return { title: "Compare weather — not found" };
  const [a, b] = pair;
  const title = `${a.name} vs ${b.name} Weather — Side-by-Side Comparison`;
  const cmpImages = ogCityImage(`${a.name} vs ${b.name}`, "", "en", title);
  const description = `Compare the weather in ${a.name} and ${b.name} right now: temperature, feels-like, wind, humidity, UV and rain — see which has the better conditions today.`;
  // Canonicalize EVERY form of an indexable comparison (either order, bare or country-
  // scoped tokens) onto the ONE indexed bare-sorted URL — so internal links + the sitemap
  // all consolidate to a single page (no duplicates). Showcase pairs stay self-canonical;
  // the alphabetical TWIN of a non-alphabetical showcase pair consolidates onto the showcase
  // URL (SHOWCASE_CANONICAL), so a showcase comparison is never indexed under two URLs.
  const bareSlug = comparePairSlug(citySlug(a), citySlug(b));
  const indexedSlug = SHOWCASE_PAIRS.includes(slug)
    ? slug
    : SHOWCASE_CANONICAL[bareSlug] ?? ((await isIndexableComparePair(bareSlug)) ? bareSlug : null);
  const canonical = `${SITE_URL}/weather-compare/${indexedSlug ?? slug}`;
  // Index ONLY the canonical direction. "berlin-vs-hamburg" indexes; the reverse
  // "hamburg-vs-berlin" and any country-scoped form canonicalize to it but are noindex,
  // so a pair is never indexed in both directions (Google sees one URL per comparison).
  let indexThis = indexedSlug != null && slug === indexedSlug;
  // Thin-content data gate: never index a comparison whose live briefs are unavailable —
  // such a page renders ONLY the "data unavailable" placeholder (below), which must stay out
  // of the index (it self-heals on the next revalidation once briefs return). The probe reuses
  // the SAME getBriefsDirect(a,b) call the body makes, so Next's per-request fetch memoization
  // dedupes it — no extra upstream round trip. Skipped during the constrained build (where
  // getBriefsDirect returns [] by design) so the prerendered showcase pairs stay indexable.
  if (indexThis && !SKIP_DETAIL_PRERENDER && !(await compareDataAvailable(a, b))) {
    indexThis = false;
  }
  return {
    title,
    description,
    robots: indexThis ? undefined : { index: false, follow: true },
    alternates: indexThis ? { canonical, languages: selfHreflang(canonical, SITE_URL) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: cmpImages },
    twitter: { card: "summary_large_image", title, description, images: cmpImages },
  };
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const pair = await parsePair(slug);
  if (!pair) notFound();
  const [a, b] = pair;

  // Parent-city reverse-geocodes don't depend on the briefs, so fire them off NOW and
  // await them later — one network stage instead of two. Pre-caught so a failure (or the
  // early "briefs unavailable" return that never awaits this) can't reject unhandled.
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
    return (
      <div className="space-y-4 pb-6">
        <SetPagePlace name={a.name} countryCode={a.countryCode} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript([
            trailLd([{ name: "Home", url: "/" }, { name: `${a.name} vs ${b.name}`, url: `/weather-compare/${slug}` }]),
            webPageLd({ path: `/weather-compare/${slug}`, name: `${a.name} vs ${b.name} Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
          ]) }}
        />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">{a.name} vs {b.name}</span>
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{a.name} vs {b.name} Weather</h1>
        <p className="max-w-2xl text-sm text-ink-dim">{EN["cmp.unavailable"]}</p>
        <div className="flex gap-2">
          <Link href={cityPath(a)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{a.name}</Link>
          <Link href={cityPath(b)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{b.name}</Link>
        </div>
      </div>
    );
  }

  const sa = weatherScore(ba);
  const sb = weatherScore(bb);

  // Parent city for a district / surrounding (e.g. "Höchst" → "Frankfurt am Main") so
  // it's clear WHICH same-name place is compared. The reverse-geocodes were kicked off
  // above (in parallel with the briefs); we just await them here. Long-cached (parent of
  // a fixed coordinate is static); parentOf skips when the parent is the place itself or
  // one name contains the other (avoids "Höchst im Odenwald, Höchst").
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

  // English FAQ for the JSON-LD (matches what a default-'en' crawler renders).
  const winner = Math.abs(sa - sb) < 4 ? null : sa > sb ? a : b;
  const enVerdict = winner
    ? interp(EN["cmp.verdict"], { winner: winner.name, sw: String(Math.max(sa, sb)), sl: String(Math.min(sa, sb)) })
    : interp(EN["cmp.tie"], { a: a.name, b: b.name, sa: String(sa), sb: String(sb) });
  const faqs = [
    { q: interp(EN["cmp.faqQ1"], { a: a.name, b: b.name }), a: enVerdict },
    { q: interp(EN["cmp.faqQ2"], { a: a.name, b: b.name }), a: interp(EN["cmp.faqA2"], { a: a.name, b: b.name, ta: `${round(ba.temperature)}°C`, tb: `${round(bb.temperature)}°C` }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: `${a.name} vs ${b.name}`, url: `/weather-compare/${slug}` }]),
    webPageLd({ path: `/weather-compare/${slug}`, name: `${a.name} vs ${b.name} Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  // Major cities of the PRIMARY city's country (population-ranked), for the third
  // suggestion list ("more cities in <country>"). Computed server-side so the 230k-place
  // dataset never reaches the client bundle. Exclude the two compared cities + dedupe by
  // name; the client also de-dupes these out of the Europe / World-Cup lists.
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

  return (
    <>
      <SetPagePlace name={a.name} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CompareView a={mkSide(a, ba, sa, parentOf(a, ra))} b={mkSide(b, bb, sb, parentOf(b, rb))} countryCities={countryCities} />
      <FreshnessNote lang="en" />
    </>
  );
}
