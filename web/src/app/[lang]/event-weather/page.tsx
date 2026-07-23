import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, localizedHreflang, OG_LOCALE, BCP47, RTL_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { EVENTS } from "@/lib/seo/events";
import { continentOf } from "@/lib/continents";
import { currentEdition as currentEventEdition, editionPhase, daysUntil } from "@/lib/seo/event-schedule";
import { currentEdition as oktoberfestEdition } from "@/lib/seo/oktoberfest";
import { resolveEventTheme } from "@/lib/seo/event-theme";
import { collectionPageLd, itemListLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { EventsHubView, type HubCard } from "@/components/seo/EventsHubView";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { eventHubStrings, EVENT_HUB_EN } from "@/lib/seo/event-hub-i18n";

// Localized event hub — the /<lang>/ twin of /event-weather.
//
// event-weather was in the proxy's APP_VIEWS but not SEO_NATIVE, so /<lang>/event-weather was
// REWRITTEN to the English page. The hub is the richest page on the site (~12,000 words across
// 723 events), and every non-English market saw it in English with a canonical pointing at the
// English URL. That consolidation was at least honest — but Oktoberfest, Christkindlesmarkt and
// Karneval have a decidedly national audience, and there was no page for them to find.
//
// The card list itself already renders in the app locale (EventsHubView is a client component
// reading useLocale). What this route adds is the SSR layer around it: metadata, a self-canonical,
// a reciprocal hreflang cluster and a JSON-LD graph in the route's language.
export const revalidate = 3600;

const REGION_KEY: Record<string, string> = {
  Europe: "europe", Africa: "africa", "North America": "northAmerica",
  "South America": "southAmerica", Asia: "asia", Oceania: "oceania",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: SITE_NAME };
  const l = lang as PageLang;
  const t = eventHubStrings(l);
  const url = `${SITE_URL}/${lang}/event-weather`;
  // The social card is rendered by satori, whose shaper cannot join Arabic/Persian script — it
  // throws and the route 500s, leaving a broken image on every RTL page. Those two get the
  // English card; every other script shapes correctly and keeps its own.
  const cardTitle = RTL_LANGS.has(l) ? EVENT_HUB_EN.metaTitle : t.metaTitle;
  const images = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(SITE_NAME)}&title=${encodeURIComponent(cardTitle)}`,
      width: 1200,
      height: 630,
      alt: cardTitle,
    },
  ];
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: {
      canonical: url,
      languages: localizedHreflang("/event-weather", SITE_URL, () => true),
    },
    openGraph: {
      title: t.metaTitle,
      description: t.metaDesc,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: OG_LOCALE[l],
      images,
    },
    twitter: { card: "summary_large_image", title: t.metaTitle, description: t.metaDesc, images },
  };
}

export default async function LocalizedEventHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = lang as PageLang;
  const t = eventHubStrings(l);

  // Same edition maths as the English hub: current edition per event, concluded one-time events
  // dropped (their detail pages redirect), soonest first.
  const cards: HubCard[] = [];
  for (const e of Object.values(EVENTS)) {
    let start: string, end: string, year: number, days: number, phase;
    if (e.slug === "oktoberfest") {
      const ed = oktoberfestEdition();
      start = ed.start; end = ed.end; year = ed.year;
      const edObj = { year, start, end, exact: true, concluded: false };
      phase = editionPhase(edObj);
      days = Math.max(daysUntil(edObj), 0);
    } else {
      const ed = currentEventEdition(e.schedule);
      if (e.schedule.kind === "oneTime" && ed.concluded) continue;
      start = ed.start; end = ed.end; year = ed.year;
      phase = editionPhase(ed);
      days = Math.max(daysUntil(ed), 0);
    }
    const theme = resolveEventTheme(e.name, e.eventType, e.theme);
    const category = e.eventType === "SportsEvent" ? "sports" : theme === "music" ? "music" : "festivals";
    cards.push({
      slug: e.slug, name: e.name, city: e.primary.city, countryCode: e.countryCode,
      country: e.country, region: REGION_KEY[continentOf(e.countryCode)] ?? "other",
      theme, category, start, end, year, phase, daysUntil: days,
    });
  }
  cards.sort((a, b) => a.daysUntil - b.daysUntil || a.name.localeCompare(b.name));

  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: `/${lang}` }, { name: t.heading, url: `/${lang}/event-weather` }]),
    collectionPageLd({
      path: `/${lang}/event-weather`,
      name: t.metaTitle,
      description: t.metaDesc,
      inLanguage: BCP47[l],
    }),
    itemListLd(
      t.heading,
      cards.map((c) => ({
        name: `${/\b\d{4}\b/.test(c.name) ? c.name : `${c.name} ${c.year}`} weather`,
        url: `/${lang}/event-weather/${c.slug}`,
      })),
    ),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventsHubView cards={cards} lang={lang}>
        <FreshnessNote lang={lang} />
      </EventsHubView>
    </>
  );
}
