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
      features: ["Live current conditions & radar", "Hourly and 15-day forecast", "Air quality, pollen & UV", "Weather map, alerts & climate records"],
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
  const seed = await homeAnchorSeed();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeLd }} />
      <HomeBody lang={l} seedPlace={seed?.place} seedForecast={seed?.forecast} />
      <HomeExplore lang={l} />
    </>
  );
}
