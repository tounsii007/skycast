// SSR "Explore" section for the homepage. The dashboard above it is client-
// geolocation-gated (no stable SSR body), so this server-rendered block gives the
// site's most authoritative URL real, crawlable content: a keyword-relevant intro,
// a popular-cities link grid (deep internal links into the /weather tree) and a map
// of every hub/tool. Pure links + static prose — NO data fetch — so it adds crawl
// depth and content without costing the homepage any LCP/TTFB.
import Link from "next/link";
import {
  Building2, Globe2, Scale, Waves, Snowflake, CalendarClock, LineChart,
  Plane, TriangleAlert, Map as MapIcon, Clock, CalendarRange, Telescope,
  Footprints, Trophy, Sparkles, Crown, type LucideIcon,
} from "lucide-react";
import { topWorldCities, cityPath, countryName } from "@/lib/seo/locations";

type Hub = { href: string; label: string; desc: string; icon: LucideIcon };

// Only indexable destinations (no noindex redirect shells). Two clicks from root to
// every major surface — the internal-link backbone search engines follow.
const HUBS: Hub[] = [
  { href: "/countries", label: "Weather by country", desc: "Every country, its cities, regions and airports", icon: Globe2 },
  { href: "/cities", label: "Cities directory", desc: "Browse the world's cities by country", icon: Building2 },
  { href: "/compare", label: "Compare cities", desc: "Side-by-side forecasts for any two places", icon: Scale },
  { href: "/beach", label: "Beach weather", desc: "Sea temperature, waves and tides worldwide", icon: Waves },
  { href: "/ski", label: "Ski conditions", desc: "Snow depth and mountain weather by resort", icon: Snowflake },
  { href: "/best-time-to-visit", label: "Best time to visit", desc: "Month-by-month climate for travel planning", icon: CalendarClock },
  { href: "/climate", label: "Climate & averages", desc: "Long-term temperature and rainfall normals", icon: LineChart },
  { href: "/aviation", label: "Aviation weather", desc: "METAR, TAF and flight-category by airport", icon: Plane },
  { href: "/severe", label: "Severe weather alerts", desc: "Official warnings for storms and extremes", icon: TriangleAlert },
  { href: "/map", label: "Live weather radar", desc: "Rain, wind, temperature and cloud layers", icon: MapIcon },
  { href: "/hourly", label: "Hourly forecast", desc: "48-hour hour-by-hour outlook", icon: Clock },
  { href: "/outlook", label: "16-day outlook", desc: "Two-week trend for any location", icon: CalendarRange },
  { href: "/longrange", label: "Long-range forecast", desc: "Seasonal and monthly weather signals", icon: Telescope },
  { href: "/best-weather-for-hiking", label: "Best weather now", desc: "Where it's ideal for hiking, running, cycling…", icon: Footprints },
  { href: "/travel", label: "Travel weather", desc: "Trip-ready forecasts for popular destinations", icon: Trophy },
  { href: "/copilot", label: "Weather copilot", desc: "Ask what to wear, when to go, what to expect", icon: Sparkles },
  { href: "/pro", label: "Weathervio Pro", desc: "Ad-free, premium models and pro tools", icon: Crown },
];

export function HomeExplore() {
  const cities = topWorldCities(32);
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
          {HUBS.map((h) => {
            const Icon = h.icon;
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

/** Popular-city + hub entries for the homepage ItemList JSON-LD (mirrors HomeExplore's links). */
export function homeExploreItems(): { name: string; url: string }[] {
  const cityItems = topWorldCities(32).map((c) => ({ name: `${c.name} weather`, url: cityPath(c) }));
  const hubItems = HUBS.map((h) => ({ name: h.label, url: h.href }));
  return [...cityItems, ...hubItems];
}
