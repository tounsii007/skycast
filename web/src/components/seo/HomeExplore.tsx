// SSR "Explore" section for the homepage. The dashboard above it is client-
// geolocation-gated (no stable SSR body), so this server-rendered block gives the
// site's most authoritative URL real, crawlable content: a keyword-relevant intro,
// a popular-cities link grid (deep internal links into the /weather tree) and a map
// of every hub/tool. Pure links + static prose — NO data fetch — so it adds crawl
// depth and content without costing the homepage any LCP/TTFB. Link inventory lives
// in lib/seo/internal-links (unit-tested); this file only attaches icons + markup.
import Link from "next/link";
import {
  Building2, Globe2, Scale, Waves, Snowflake, CalendarClock, LineChart,
  Plane, TriangleAlert, Map as MapIcon, Clock, CalendarRange, Telescope,
  Footprints, Trophy, Sparkles, Crown, type LucideIcon,
} from "lucide-react";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { HOME_HUBS, homeExploreCities } from "@/lib/seo/internal-links";

export { homeExploreItems } from "@/lib/seo/internal-links";

// Icon per hub href — kept in the presentational layer so the link data stays React-free.
const HUB_ICON: Record<string, LucideIcon> = {
  "/weather-countries": Globe2,
  "/weather-cities": Building2,
  "/weather-compare": Scale,
  "/beach-weather": Waves,
  "/ski-weather": Snowflake,
  "/best-time-to-visit": CalendarClock,
  "/climate": LineChart,
  "/aviation-weather": Plane,
  "/severe-weather": TriangleAlert,
  "/weather-map": MapIcon,
  "/hourly-weather": Clock,
  "/weather-map-forecast": CalendarRange,
  "/long-range-forecast": Telescope,
  "/best-weather-for-hiking": Footprints,
  "/travel-weather": Trophy,
  "/weather-copilot": Sparkles,
  "/professional-weather": Crown,
};

export async function HomeExplore() {
  const cities = await homeExploreCities();
  return (
    <section aria-labelledby="explore-heading" className="mt-2 grid gap-5">
      <div className="grid gap-2">
        <h2 id="explore-heading" className="text-lg font-semibold text-ink">
          Explore the weather worldwide
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Weathervio gives you the current conditions, an hourly and 15-day forecast, rain
          radar, wind, air quality, pollen, UV and long-term climate for more than a million
          cities and towns — in 34 languages. Jump straight to a popular city below, or browse
          every country, compare two places, or plan a trip around the best weather.
        </p>
      </div>

      {/* Popular cities — deep links into the /weather tree */}
      <nav aria-label="Popular cities" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Popular cities</h3>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <li key={`${c.countryCode}/${c.name}/${c.lat}`}>
              <Link
                href={cityPath(c)}
                className="group flex items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-sm transition hover:bg-veil"
              >
                <span className="truncate font-medium text-ink group-hover:underline">{c.name}</span>
                <span className="shrink-0 text-xs text-muted">{countryName(c.countryCode)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Every hub / tool — the internal-link backbone */}
      <nav aria-label="Weather tools and guides" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Everything Weathervio covers</h3>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_HUBS.map((h) => {
            const Icon = HUB_ICON[h.href] ?? Globe2;
            return (
              <li key={h.href}>
                <Link
                  href={h.href}
                  className="flex items-start gap-3 rounded-2xl glass px-3.5 py-3 transition hover:bg-veil"
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium text-ink">{h.label}</span>
                    <span className="text-xs leading-snug text-muted">{h.desc}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
