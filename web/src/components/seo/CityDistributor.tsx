import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { countrySlug } from "@/lib/seo/place-format";
import { localizedCity } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { POPULAR_CITIES_BY_REGION, type PopularCity } from "@/lib/seo/popular-cities";

// Maps the (stable, English) region keys in popular-cities.ts to their localized dist.region.* key.
const REGION_KEY: Record<string, string> = {
  Europe: "dist.region.europe",
  "North America": "dist.region.northAmerica",
  "South America": "dist.region.southAmerica",
  Asia: "dist.region.asia",
  "Middle East & Africa": "dist.region.mea",
  Oceania: "dist.region.oceania",
};

/**
 * A crawlable, localized city index that turns the /hourly-weather and /travel-weather app-views
 * into DISTRIBUTORS: every city links to an existing indexable leaf, lifting those leaves through
 * internal linking. Pure SSR (no client JS, no upstream fetch) so it is always in the initial HTML
 * for crawlers and adds no cost to these hot pages.
 *   - kind="hourly" → /weather/<country>/<city>/hourly   (the hour-by-hour forecast variant leaf)
 *   - kind="travel" → /best-time-to-visit/<city>          (the best-time-to-visit leaf)
 */
export function CityDistributor({ lang, kind }: { lang: string; kind: "hourly" | "travel" }) {
  const l = lang as PageLang;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const heading = ps(l, kind === "hourly" ? "dist.hourly.heading" : "dist.travel.heading");
  const intro = ps(l, kind === "hourly" ? "dist.hourly.intro" : "dist.travel.intro");
  const href = (c: PopularCity) =>
    kind === "hourly"
      ? `${prefix}/weather/${countrySlug(c.cc)}/${c.slug}/hourly`
      : `${prefix}/best-time-to-visit/${c.slug}`;

  return (
    <section dir={rtl ? "rtl" : "ltr"} className="mt-4 rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <p className="mt-1 max-w-3xl text-xs text-ink-dim">{intro}</p>
      <div className="mt-4 space-y-4">
        {POPULAR_CITIES_BY_REGION.map((group) => (
          <div key={group.region}>
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{ps(l, REGION_KEY[group.region])}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {group.cities.map((c) => (
                <Link
                  key={`${c.cc}/${c.slug}`}
                  href={href(c)}
                  className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  <span className="grid size-5 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[11px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                    <Flag code={c.cc} />
                  </span>
                  {localizedCity(c.name, lang)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
