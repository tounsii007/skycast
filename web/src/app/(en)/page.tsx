import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { HomeExplore, homeExploreItems } from "@/components/seo/HomeExplore";
import { jsonLdScript, itemListLd, webPageLd, softwareAppLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { HomeBody } from "@/components/home/HomeBody";
import { homeAnchorSeed } from "@/lib/home-anchor";

// The forecast seed (getForecastDirect) is ISR-cached per its own revalidate; the page stays
// statically generated with that hourly-fresh anchor data — matching the /<lang> twin.
export const revalidate = 1800;

// Intent first, brand last. The old title opened with the brand ("Weathervio — Live Weather, …"),
// which put the words nobody searches for in the position the SERP is guaranteed to show, and at
// 63 characters it overran the 62-wide budget the rest of the site is held to. The localized
// twins in home-locales.ts follow the same shape, so all 34 homepages read alike.
const HOME_TITLE = "Weather Today, 15-Day Forecast & Rain Radar — Weathervio";
// Under clampMeta's 160 so Google shows the whole line instead of cutting it mid-list.
const HOME_DESC =
  "Current weather, hourly and 15-day forecast, rain radar, wind, air quality, pollen and UV for over a million places worldwide.";

// The homepage is the site's most authoritative URL but its dashboard is client-
// geolocation-gated (no stable SSR content). Give crawlers (1) explicit, keyword-rich
// title/description + OG, (2) a full hreflang cluster linking the 34 localized home
// variants, and (3) real SSR content below via <HomeExplore /> (popular-city + hub
// links) plus an ItemList/WebPage graph — so `/` is no longer a thin, JS-only shell.
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  alternates: { canonical: "/", languages: pathHreflang("", SITE_URL) },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESC,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default async function DashboardPage() {
  const homeLd = jsonLdScript([
    webPageLd({
      path: "",
      name: HOME_TITLE,
      description: HOME_DESC, dateModified: new Date().toISOString(),
      inLanguage: "en",
      // Tie the homepage entity to a concrete 1200×630 branded card (parity with the
      // per-city pages' primaryImage) so the WebPage graph carries a real ImageObject,
      // not just the bare OG text card.
      primaryImage: { url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(SITE_NAME)}&title=${encodeURIComponent(HOME_TITLE)}&k=brand`, caption: HOME_TITLE, width: 1200, height: 630 },
    }),
    // WebApplication node so Google understands the homepage IS a free browser weather
    // tool (the dashboard is client-gated) — the graph previously had only WebPage+ItemList.
    softwareAppLd({
      name: SITE_NAME,
      description: HOME_DESC,
      path: "",
      features: ["Live current conditions & radar", "Hourly and 15-day forecast", "Air quality, pollen & UV", "Weather map, alerts & climate records"],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    itemListLd("Weathervio — popular cities and weather tools", await homeExploreItems()),
  ]);
  const seed = await homeAnchorSeed();
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeLd }} />
    <HomeBody lang="en" seedPlace={seed?.place} seedForecast={seed?.forecast} />
    <HomeExplore />
    </>
  );
}
