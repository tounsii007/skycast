import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { BCP47, OG_LOCALE, localizedHreflang, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { HomeExplore, homeExploreItems } from "@/components/seo/HomeExplore";
import { jsonLdScript, itemListLd, webPageLd, softwareAppLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { HomeBody } from "@/components/home/HomeBody";
import { homeAnchorSeed } from "@/lib/home-anchor";
import { controlledWeatherUi } from "@/lib/server/controlled-weather";

// Localized twin of the homepage.
//
// /<lang> used to be REWRITTEN to `/`, so every localized home URL served the English metadata:
// title, description, OG and the sr-only H1 all read "Weathervio — Live Weather, Radar & 15-Day
// Forecast Worldwide" on /de, /fr, /ja and 31 others. That is the exact text a search result
// shows, so the site's most authoritative page competed for no non-English search terms at all,
// and an English title under hreflang="de" contradicts our own language signal.
//
// The dashboard itself is unchanged — it is client-rendered and localizes after hydration. What
// this route adds is the SSR layer around it: metadata, the hreflang cluster, the sr-only heading
// and the JSON-LD graph, all in the route's language. The body is shared with `/` (HomeBody) so
// the two cannot drift.
export const revalidate = 1800;

/**
 * WITHOUT this export the `revalidate` above is decoration.
 *
 * This page sits behind a DYNAMIC segment, and a route whose dynamic segment declares no
 * `generateStaticParams` is rendered ON REQUEST: Next's own build table calls it `ƒ (Dynamic)`
 * while the English twin — same body, no dynamic segment — is `○ (Static)`. Nothing reaches the
 * ISR cache, the answer carries `Cache-Control: private, no-cache, no-store, …` and no
 * `x-nextjs-cache` header, and there is no ETag for deploy/nginx.conf to turn into a 304.
 *
 * The part that cost SEO is downstream of that. A dynamic render is STREAMED: React flushes the
 * shell first and appends whatever was still awaiting data to the END of the document, inside a
 * `<div hidden id="S:n">`, leaving an empty `<template id="P:n">` where it belongs; an inline
 * `$RS(…)` script moves it back afterwards. So on all 33 localized home pages the HomeExplore
 * grid — the ONLY deep links these URLs set into the /weather tree themselves — was `hidden` at
 * parse time and arrived at its position only by running script. Measured against production on
 * 04.09.2026 (v1.25.5), same 32 links on both sides, delivered differently:
 *
 *     /       32 city links, in the document flow,        0 postponed slots, x-nextjs-cache: HIT
 *     /de     32 city links, hidden div at document end, 11 postponed slots, no ISR at all
 *
 * EMPTY ON PURPOSE. The export is what flips the route to ISR; the params are a separate
 * question, and prerendering the 33 twins at build time would be a downgrade. `docker build`
 * passes no WEATHERVIO_BACKEND_ORIGIN (it is a RUNTIME env, not a build arg), so the place store
 * is unreachable there and `homeExploreCities()` returns [] — the grid would bake EMPTY and be
 * served from that frozen entry, which is the very bug this fixes. Locally reproduced: with the
 * store unreachable at build, `/` serves 0 city links out of a warm ISR entry while the
 * on-demand `/de` renders all of them. Emitting no params keeps generation at REQUEST time,
 * where the store answers, and the result is then ISR-cached for the window above. Same shape as
 * app/(intl)/[lang]/weather/[...slug], which is ISR in production today.
 */
export function generateStaticParams(): Array<{ lang: string }> {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: SITE_NAME };
  const l = lang as PageLang;
  const title = ps(l, "home.metaTitle");
  const description = ps(l, "home.metaDesc");
  const url = `${SITE_URL}/${lang}`;
  const images = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(SITE_NAME)}&title=${encodeURIComponent(title)}&k=brand`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    // The title already opens with the brand; the root layout's template would append it
    // a second time, which it did on all 33 localized home pages until now.
    title: { absolute: title },
    description,
    // Self-canonical: this IS the language's home page, not a variant of the English one.
    // hasLocale: every SEO language now has a native home page, so the cluster is complete.
    alternates: { canonical: url, languages: localizedHreflang("", SITE_URL, () => true) },
    // Declaring `openGraph` here OVERRIDES the app/opengraph-image.tsx file convention, so the
    // localized twins shipped with no share image at all while `/` had one. Build the card
    // explicitly, in the route's own language — same /og/view endpoint the other localized views
    // use, so every language shares one rendering path.
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: OG_LOCALE[l],
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function LocalizedHomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = lang as PageLang;

  const title = ps(l, "home.metaTitle");
  const homeLd = jsonLdScript([
    softwareAppLd({
      name: SITE_NAME,
      description: ps(l, "home.metaDesc"),
      path: `/${lang}`,
      features: ["Live current conditions & radar", "Hourly and 16-day forecast", "Air quality, pollen & UV", "Weather map, alerts & climate records"],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    webPageLd({
      name: title,
      description: ps(l, "home.metaDesc"),
      path: `/${lang}`,
      inLanguage: BCP47[l],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    itemListLd(ps(l, "home.h1"), await homeExploreItems()),
  ]);
  const seed = controlledWeatherUi ? null : await homeAnchorSeed();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeLd }} />
      <HomeBody lang={l} seedPlace={seed?.place} seedForecast={seed?.forecast} />
      <HomeExplore lang={l} />
    </>
  );
}
