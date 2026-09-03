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
import { HOME_HUBS, homeExploreCities, LINK_LABEL_KEY } from "@/lib/seo/internal-links";
import { tstr } from "@/lib/i18n-server";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { legalT } from "@/lib/legal-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

export { homeExploreItems } from "@/lib/seo/internal-links";

// Per-hub description i18n key (the visible sub-label on each tile). Labels reuse LINK_LABEL_KEY;
// only these one-line descriptions needed their own strings. English falls back to HOME_HUBS.desc.
const HUB_DESC_KEY: Record<string, string> = {
  "/weather-countries": "home.d.countries",
  "/weather-cities": "home.d.cities",
  "/weather-compare": "home.d.compare",
  "/beach-weather": "home.d.beach",
  "/ski-weather": "home.d.ski",
  "/mountains": "home.d.mountains",
  "/best-time-to-visit": "home.d.besttime",
  "/climate": "home.d.climate",
  "/aviation-weather": "home.d.aviation",
  "/severe-weather": "home.d.severe",
  "/weather-map": "home.d.map",
  "/hourly-weather": "home.d.hourly",
  "/weather-map-forecast": "home.d.outlook",
  "/long-range-forecast": "home.d.longrange",
  "/best-weather-for-hiking": "home.d.besthiking",
  "/travel-weather": "home.d.travel",
  "/weather-copilot": "home.d.copilot",
  "/professional-weather": "home.d.pro",
};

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

// `lang` (optional): `/` self-canonicalises to English, so English is its default. On the 33
// /<lang> home twins this block was shipping an English heading, intro, city country-names and
// every hub label/description under an hreflang claiming otherwise. Headings + descriptions resolve
// through keys in all 34 languages; labels reuse the same LINK_LABEL_KEY chain as ViewExplore.
export async function HomeExplore({ lang }: { lang?: string } = {}) {
  const cities = await homeExploreCities();
  const l = (lang && (SEO_LANGS as readonly string[]).includes(lang) ? lang : "en") as PageLang;
  const prefix = l === "en" ? "" : `/${l}`;
  const hub = hubStrings(l);
  const popularCities = tstr(l, "foot.popularCities");
  // Same resolve chain the SEO footer / ViewExplore use: UI table, then hub table, then legal.
  const labelOf = (href: string, fallback: string) => {
    const key = LINK_LABEL_KEY[href];
    if (!key) return fallback;
    for (const resolve of [() => tstr(l, key), () => hub(key), () => legalT(l, key)]) {
      const out = resolve();
      if (out && out !== key) return out;
    }
    return fallback;
  };
  const descOf = (href: string, fallback: string) => {
    const key = HUB_DESC_KEY[href];
    if (!key) return fallback;
    const out = tstr(l, key);
    return out && out !== key ? out : fallback;
  };

  return (
    <section aria-labelledby="explore-heading" className="mt-2 grid gap-5">
      <div className="grid gap-2">
        <h2 id="explore-heading" className="text-lg font-semibold text-ink">
          {tstr(l, "home.exploreTitle")}
        </h2>
        <p className="text-sm leading-relaxed text-muted">{ps(l, "home.intro")}</p>
      </div>

      {/* Popular cities — deep links into the /weather tree */}
      <nav aria-label={popularCities} className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{popularCities}</h3>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <li key={`${c.countryCode}/${c.name}/${c.lat}`}>
              <Link
                href={`${prefix}${cityPath(c)}`}
                // py-0.5 leaves these 24px tall — WCAG 2.2 AA (24x24) is met, but they are
                // standalone nav targets in a grid, not links inside a sentence, so the 44px
                // guidance applies. Grown via padding rather than min-h so items-baseline keeps
                // aligning the city against its country label, and only on coarse pointers so the
                // desktop list stays compact.
                className="group flex items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-sm transition hover:bg-veil pointer-coarse:py-3"
              >
                <span className="truncate font-medium text-ink group-hover:underline">{localizedCity(c.name, l, c.countryCode)}</span>
                <span className="shrink-0 text-xs text-muted">{localizedCountry(c.countryCode, l, countryName(c.countryCode))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Every hub / tool — the internal-link backbone */}
      <nav aria-label={tstr(l, "home.everything")} className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{tstr(l, "home.everything")}</h3>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_HUBS.map((h) => {
            const Icon = HUB_ICON[h.href] ?? Globe2;
            return (
              <li key={h.href}>
                <Link
                  href={`${prefix}${h.href}`}
                  // Hub links point at the heavy vertical routes (e.g. travel-weather).
                  // Don't prefetch their route trees on scroll-in; load on click.
                  prefetch={false}
                  className="flex items-start gap-3 rounded-2xl glass px-3.5 py-3 transition hover:bg-veil"
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium text-ink">{labelOf(h.href, h.label)}</span>
                    <span className="text-xs leading-snug text-muted">{descOf(h.href, h.desc)}</span>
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
