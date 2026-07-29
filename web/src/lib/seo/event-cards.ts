import "server-only";
// Shared builder for the event-hub cards — one card per event from its CURRENT edition. Extracted
// from app/event-weather/page.tsx so the main hub AND the regional sub-hubs build from one source.
import { EVENTS } from "@/lib/seo/events";
import { currentEdition as currentEventEdition, editionPhase, daysUntil } from "@/lib/seo/event-schedule";
import { currentEdition as oktoberfestEdition } from "@/lib/seo/oktoberfest";
import { continentOf, type Continent } from "@/lib/continents";
import { resolveEventTheme } from "@/lib/seo/event-theme";
import type { HubCard } from "@/components/seo/EventsHubView";

/** Continent bucket → the region key the hub groups by (and its i18n label evh.reg.<key>). */
export const REGION_KEY: Record<Continent, string> = {
  Europe: "europe",
  Africa: "africa",
  "N.America": "northAmerica",
  "S.America": "southAmerica",
  Asia: "asia",
  Oceania: "oceania",
  Other: "other",
};

/** All event cards (current edition each), soonest-first; concluded one-time events dropped. */
export function buildEventCards(): HubCard[] {
  const cards: HubCard[] = [];
  for (const e of Object.values(EVENTS)) {
    let start: string, end: string, year: number, days: number, phase;
    if (e.slug === "oktoberfest") {
      const ed = oktoberfestEdition();
      start = ed.start;
      end = ed.end;
      year = ed.year;
      const edObj = { year, start, end, exact: true, concluded: false };
      phase = editionPhase(edObj);
      days = Math.max(daysUntil(edObj), 0);
    } else {
      const ed = currentEventEdition(e.schedule);
      if (e.schedule.kind === "oneTime" && ed.concluded) continue;
      start = ed.start;
      end = ed.end;
      year = ed.year;
      phase = editionPhase(ed);
      days = Math.max(daysUntil(ed), 0);
    }
    const theme = resolveEventTheme(e.name, e.eventType, e.theme);
    const category = e.eventType === "SportsEvent" ? "sports" : theme === "music" ? "music" : "festivals";
    cards.push({ slug: e.slug, name: e.name, city: e.primary.city, countryCode: e.countryCode, country: e.country, region: REGION_KEY[continentOf(e.countryCode)], theme, category, start, end, year, phase, daysUntil: days });
  }
  cards.sort((a, b) => a.daysUntil - b.daysUntil || a.name.localeCompare(b.name));
  return cards;
}
