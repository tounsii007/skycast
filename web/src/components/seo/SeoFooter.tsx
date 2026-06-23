import Link from "next/link";
import { skiSlugs, beachSlugs } from "@/lib/seo/curated";

/**
 * Site-wide SEO footer — the crawl bridge from the app root into the ~1.15M-page
 * weather tree. Without it the SEO pages are reachable only via the XML sitemap
 * (Google heavily discounts sitemap-only URLs). Light by design — hardcoded links +
 * the small curated ski/beach lists only (NO import from locations.ts, which eagerly
 * pulls in the 50MB world-places dataset). It also gives the otherwise sitemap-only
 * vertical families (ski/beach/event/compare/best-time) a real inbound link.
 * Country hubs list their cities, so root → country → city covers the whole tree.
 */
const CITIES: Array<[string, string]> = [
  ["London", "/weather/united-kingdom/london"],
  ["New York", "/weather/united-states/new-york-city"],
  ["Paris", "/weather/france/paris"],
  ["Tokyo", "/weather/japan/tokyo"],
  ["Berlin", "/weather/germany/berlin"],
  ["Sydney", "/weather/australia/sydney"],
  ["Madrid", "/weather/spain/madrid"],
  ["Rome", "/weather/italy/rome"],
  ["Toronto", "/weather/canada/toronto"],
  ["Amsterdam", "/weather/netherlands/amsterdam"],
];
const COUNTRIES: Array<[string, string]> = [
  ["United States", "united-states"],
  ["Germany", "germany"],
  ["United Kingdom", "united-kingdom"],
  ["France", "france"],
  ["Spain", "spain"],
  ["Italy", "italy"],
  ["Canada", "canada"],
  ["Australia", "australia"],
  ["Japan", "japan"],
  ["Netherlands", "netherlands"],
];
const EXPLORE: Array<[string, string]> = [
  ["Best weather for hiking", "/best-weather-for-hiking"],
  ["Best weather for cycling", "/best-weather-for-cycling"],
  ["Live rain radar map", "/maps/rain"],
  ["Live temperature map", "/maps/temperature"],
  ["Live wind map", "/maps/wind"],
  ["Weather news", "/news/weather"],
];

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{title}</h2>
      <ul className="mt-3 space-y-1.5">{children}</ul>
    </div>
  );
}

const FootLink = ({ href, label }: { href: string; label: string }) => (
  <li>
    <Link href={href} className="text-ink-soft transition hover:text-ink">{label}</Link>
  </li>
);

export function SeoFooter() {
  // Real inbound links for the otherwise sitemap-only vertical families (ski/beach use a
  // guaranteed-valid curated slug; the rest are curated showcase slugs).
  const ski = skiSlugs()[0];
  const beach = beachSlugs()[0];
  const more: Array<[string, string]> = [
    ["Best time to visit Spain", "/best-time-to-visit/spain"],
    ["Compare London vs Paris", "/compare/london-vs-paris"],
    ["Oktoberfest weather", "/event-weather/oktoberfest"],
    ...(ski ? ([[`Ski weather`, `/ski/${ski}`]] as Array<[string, string]>) : []),
    ...(beach ? ([[`Beach weather`, `/beach/${beach}`]] as Array<[string, string]>) : []),
  ];
  return (
    <footer className="mt-8 border-t border-white/5 px-4 pb-28 pt-8 text-sm sm:px-6 lg:pb-10" aria-label="Explore SkyCast">
      <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
        <Column title="Popular cities">
          {CITIES.map(([label, href]) => <FootLink key={href} href={href} label={`${label} weather`} />)}
        </Column>
        <Column title="Top countries">
          {COUNTRIES.map(([label, slug]) => <FootLink key={slug} href={`/country/${slug}`} label={label} />)}
        </Column>
        <Column title="Explore">
          {[...EXPLORE, ...more].map(([label, href]) => <FootLink key={href} href={href} label={label} />)}
        </Column>
      </div>
      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-4 text-xs text-ink-dim">
        <Link href="/countries" className="transition hover:text-ink">All countries</Link>
        <Link href="/about" className="transition hover:text-ink">About &amp; data sources</Link>
      </div>
    </footer>
  );
}
