import { describe, it, expect } from "vitest";
import { EVENTS, EVENT_SLUGS, liveEventSlugs } from "./events";
import { currentEdition } from "./event-schedule";

// A sitemap must advertise URLs that answer 200. A concluded one-time event does not: event-page
// 301s it to its host hub when it has a concludedRedirect, and 404s it otherwise. The events
// sitemap was built from EVENT_SLUGS, so it kept listing them — measured live on 22.08.2026,
// sitemaps/events-0.xml carried both of these and both 308'd to /weather-countries:
//
//   /event-weather/world-cup                (ended 2026-07-19)
//   /event-weather/commonwealth-games-2026
//
// In Search Console that is "Page with redirect", not a discovered page, and it spends crawl
// budget on a URL that cannot rank.
describe("liveEventSlugs", () => {
  const AFTER_WORLD_CUP = new Date("2026-08-22T00:00:00Z");

  it("drops a one-time event once its edition has concluded", () => {
    const live = liveEventSlugs(AFTER_WORLD_CUP);
    expect(live).not.toContain("world-cup");
    expect(EVENT_SLUGS, "world-cup is still a known event, just not a live URL").toContain("world-cup");
  });

  it("keeps a one-time event that has not happened yet", () => {
    // Before the tournament starts, the page is live and belongs in the sitemap.
    const live = liveEventSlugs(new Date("2026-05-01T00:00:00Z"));
    expect(live).toContain("world-cup");
  });

  it("never drops a recurring event — its edition rolls forward", () => {
    const live = liveEventSlugs(AFTER_WORLD_CUP);
    const recurring = EVENT_SLUGS.filter((s) => EVENTS[s]!.schedule.kind !== "oneTime");
    expect(recurring.length, "no recurring events found — did the registry change shape?")
      .toBeGreaterThan(50);
    expect(recurring.filter((s) => !live.includes(s))).toEqual([]);
  });

  it("drops exactly the concluded one-time events and nothing else", () => {
    const live = new Set(liveEventSlugs(AFTER_WORLD_CUP));
    const dropped = EVENT_SLUGS.filter((s) => !live.has(s));
    for (const slug of dropped) {
      const schedule = EVENTS[slug]!.schedule;
      expect(schedule.kind, `${slug} was dropped but is not one-time`).toBe("oneTime");
      expect(currentEdition(schedule, AFTER_WORLD_CUP).concluded, `${slug} was dropped but is not concluded`).toBe(true);
    }
  });

  it("still lists the overwhelming majority of events", () => {
    // A guard against a filter that accidentally empties the sitemap.
    const live = liveEventSlugs(AFTER_WORLD_CUP);
    expect(live.length).toBeGreaterThan(EVENT_SLUGS.length * 0.9);
  });
});
