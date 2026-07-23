import type { Metadata } from "next";
import { EVENTS } from "@/lib/seo/events";
import { currentEdition as currentEventEdition, editionPhase, daysUntil } from "@/lib/seo/event-schedule";
import { currentEdition as oktoberfestEdition } from "@/lib/seo/oktoberfest";
import { continentOf, type Continent } from "@/lib/continents";
import { resolveEventTheme } from "@/lib/seo/event-theme";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, collectionPageLd, itemListLd, jsonLdScript } from "@/lib/seo/jsonld";
import { EventsHubView, type HubCard } from "@/components/seo/EventsHubView";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

const PATH = "/event-weather";
// Continent bucket → the region key the hub groups by (and its i18n label evh.reg.<key>).
const REGION_KEY: Record<Continent, string> = {
  Europe: "europe", Africa: "africa", "N.America": "northAmerica",
  "S.America": "southAmerica", Asia: "asia", Oceania: "oceania", Other: "other",
};

const TITLE = "Event Weather — Oktoberfest, Wimbledon & 200 More";
const DESC =
  "Weather for the world's biggest recurring events — Oktoberfest, the World Cup, marathons, Grands Prix and more. Exact dates, the climate to expect, and a live forecast as each one nears.";

export function generateMetadata(): Metadata {
  const canonical = `${SITE_URL}${PATH}`;
  // Give the hub its own social card (reusing the themed event OG route, brand accent).
  const ogQuery = new URLSearchParams({ n: "Event weather", d: "Exact dates · climate · live forecast", v: "The world's biggest recurring events", a: "#5b9bff", e: "Weathervio" });
  const images = [{ url: `${SITE_URL}/og/event?${ogQuery.toString()}`, width: 1200, height: 630, alt: TITLE }];
  return {
    title: TITLE,
    description: DESC,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title: TITLE, description: DESC, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title: TITLE, description: DESC, images },
  };
}

export default function EventWeatherHub() {
  // Build one card per event from its CURRENT edition. Oktoberfest uses its dedicated exact
  // edition rule; the rest use the generic schedule. Concluded one-time events are dropped
  // (their detail pages redirect), so the hub never links to dead content.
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
    cards.push({ slug: e.slug, name: e.name, city: e.primary.city, countryCode: e.countryCode, country: e.country, region: REGION_KEY[continentOf(e.countryCode)], theme, category, start, end, year, phase, daysUntil: days });
  }
  // Soonest first: running events (daysUntil 0) lead, then by days to start, ties by name.
  cards.sort((a, b) => a.daysUntil - b.daysUntil || a.name.localeCompare(b.name));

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
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventsHubView cards={cards}>
        <FreshnessNote lang="en" />
      </EventsHubView>
    </>
  );
}
