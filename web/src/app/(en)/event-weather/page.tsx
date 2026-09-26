import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { absoluteTitle, fullWidthTitle } from "@/lib/seo/title-clamp";
import { trailLd, collectionPageLd, itemListLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { EventsHubView } from "@/components/seo/EventsHubView";
import { buildEventCards } from "@/lib/seo/event-cards";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { EVENT_HUB_EN } from "@/lib/seo/event-hub-i18n";

export const revalidate = 1800;

const PATH = "/event-weather";

const TITLE = "Event Weather — Oktoberfest, Wimbledon & Hundreds More";
// No brand is appended to og:title/twitter:title, so they are not charged 13 units for one.
const SOCIAL_TITLE = fullWidthTitle(TITLE);
// 186 characters before this rewrite, i.e. cut mid-word in the SERP ("…as each one ne"). The
// clause that went is the one a searcher cannot type; the event names, which they can, stayed.
const DESC =
  "Weather for the world’s biggest recurring events — Oktoberfest, the World Cup, marathons and Grands Prix. Exact dates, expected climate and a live forecast.";

export function generateMetadata(): Metadata {
  const canonical = `${SITE_URL}${PATH}`;
  // Give the hub its own social card (reusing the themed event OG route, brand accent).
  const ogQuery = new URLSearchParams({ n: "Event weather", d: "Exact dates · climate · live forecast", v: "The world's biggest recurring events", a: "#5b9bff", e: "Weathervio" });
  const images = [{ url: `${SITE_URL}/og/event?${ogQuery.toString()}`, width: 1200, height: 630, alt: SOCIAL_TITLE }];
  return {
    // TITLE is 54 units, so " — Weathervio" pushed the rendered <title> to 67 — over the 62 the
    // SERP row shows. The droppable tail here is "Oktoberfest, Wimbledon & Hundreds More", the
    // half carrying the two entity keywords, so the brand is what gives way instead: absoluteTitle
    // budgets the page's own text at the full width and re-attaches " — Weathervio" only when it
    // fits. Needs `absolute`, or Next appends a second brand.
    title: { absolute: absoluteTitle(TITLE) },
    description: DESC,
    // Reciprocal hreflang cluster — 33 localized /<lang>/event-weather twins exist and each
    // advertises the full 34-URL cluster; the English hub must mirror that or Google ignores the
    // alternates. Matches localizedHreflang("/event-weather", …, () => true) used by the twins.
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, () => true) },
    openGraph: { title: SOCIAL_TITLE, description: DESC, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title: SOCIAL_TITLE, description: DESC, images },
  };
}

export default function EventWeatherHub() {
  const cards = buildEventCards();

  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: "Event weather", url: PATH },
    ]),
    collectionPageLd({ path: PATH, name: TITLE, description: DESC, inLanguage: "en" }),
    itemListLd(
      "Event weather pages",
      cards.map((c) => ({ name: `${/\b\d{4}\b/.test(c.name) ? c.name : `${c.name} ${c.year}`} weather`, url: `/event-weather/${c.slug}` })),
    ),
    ...(EVENT_HUB_EN.faq ? [faqLd(EVENT_HUB_EN.faq)] : []),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventsHubView cards={cards} intro={EVENT_HUB_EN.intro} faq={EVENT_HUB_EN.faq} faqHeading={EVENT_HUB_EN.faqHeading}>
        <FreshnessNote lang="en" />
      </EventsHubView>
    </>
  );
}
