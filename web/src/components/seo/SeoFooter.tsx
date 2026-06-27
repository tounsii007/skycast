"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { skiSlugs, beachSlugs } from "@/lib/seo/curated";
import { useLocale } from "@/lib/i18n";
import { legalT } from "@/lib/legal-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

/**
 * Site-wide SEO footer + crawl bridge into the ~1.15M-page weather tree. Now a CLIENT
 * component so it can (a) localize every label to the app language and (b) ROTATE which
 * cities/countries it surfaces on each refresh / view change, so the footer feels alive
 * and — over repeated crawls — exposes MORE of the tree. The initial (SSR) render is a
 * stable slice (deterministic crawl bridge); the rotation kicks in client-side. Links to
 * localized routes (weather / country) are prefixed with the SEO locale when the app
 * language has one. Light by design — NO import from locations.ts (the 50MB dataset).
 */

// City pool — {English name (for localizedCity), canonical EN path}. Rotated 10-at-a-time.
const CITY_POOL: Array<[string, string]> = [
  ["London", "/weather/united-kingdom/london"], ["New York City", "/weather/united-states/new-york-city"],
  ["Paris", "/weather/france/paris"], ["Tokyo", "/weather/japan/tokyo"], ["Berlin", "/weather/germany/berlin"],
  ["Sydney", "/weather/australia/sydney"], ["Madrid", "/weather/spain/madrid"], ["Rome", "/weather/italy/rome"],
  ["Toronto", "/weather/canada/toronto"], ["Amsterdam", "/weather/netherlands/amsterdam"],
  ["Dubai", "/weather/united-arab-emirates/dubai"], ["Singapore", "/weather/singapore/singapore"],
  ["Istanbul", "/weather/turkey/istanbul"], ["Barcelona", "/weather/spain/barcelona"],
  ["Vienna", "/weather/austria/vienna"], ["Munich", "/weather/germany/munich"],
  ["Los Angeles", "/weather/united-states/los-angeles"], ["Hong Kong", "/weather/hong-kong/hong-kong"],
  ["Lisbon", "/weather/portugal/lisbon"], ["Prague", "/weather/czechia/prague"],
  ["Bangkok", "/weather/thailand/bangkok"], ["Cairo", "/weather/egypt/cairo"],
  ["Stockholm", "/weather/sweden/stockholm"], ["Athens", "/weather/greece/athens"],
];
// Country pool — {ISO-2 (for localizedCountry), English name, slug}.
const COUNTRY_POOL: Array<[string, string, string]> = [
  ["US", "United States", "united-states"], ["DE", "Germany", "germany"], ["GB", "United Kingdom", "united-kingdom"],
  ["FR", "France", "france"], ["ES", "Spain", "spain"], ["IT", "Italy", "italy"], ["CA", "Canada", "canada"],
  ["AU", "Australia", "australia"], ["JP", "Japan", "japan"], ["NL", "Netherlands", "netherlands"],
  ["BR", "Brazil", "brazil"], ["IN", "India", "india"], ["MX", "Mexico", "mexico"], ["TR", "Turkey", "turkey"],
  ["AE", "United Arab Emirates", "united-arab-emirates"], ["ZA", "South Africa", "south-africa"],
];

function Column({ title, children, wide = false }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    // `wide` (the Explore column): below the 3-col breakpoint it spans BOTH columns
    // and lays its links out in 2 sub-columns, so the footer reads as one balanced
    // block instead of a lopsided second tier with an empty cell beside it.
    <div className={wide ? "col-span-2 sm:col-span-1" : undefined}>
      <h2 className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{title}</h2>
      <ul className={wide ? "mt-3 grid grid-cols-2 gap-x-5 gap-y-1.5 sm:block sm:space-y-1.5" : "mt-3 space-y-1.5"}>{children}</ul>
    </div>
  );
}

const FootLink = ({ href, label }: { href: string; label: string }) => (
  <li>
    {/* Subtle slide-on-hover for a modern footer feel (transform-only, no layout shift). */}
    <Link href={href} className="inline-block text-ink-soft transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{label}</Link>
  </li>
);

// Rotate a pool by `off`, take `n` — wraps around so every refresh shows a fresh slice.
function rotate<T>(pool: T[], n: number, off: number): T[] {
  const o = ((off % pool.length) + pool.length) % pool.length;
  return pool.slice(o).concat(pool.slice(0, o)).slice(0, n);
}

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

export function SeoFooter() {
  const { t, code } = useLocale();
  const pathname = usePathname();
  // Localized routes exist only for the SEO languages; otherwise link the EN route.
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  // SSR + first client render use offset 0 (stable crawl bridge / no hydration
  // mismatch); after mount, and on every route change, pick a fresh slice.
  const [off, setOff] = useState(0);
  useEffect(() => {
    setOff(Math.floor(Math.random() * CITY_POOL.length));
  }, [pathname]);

  const ski = skiSlugs()[0];
  const beach = beachSlugs()[0];
  const cityWeather = t("foot.cityWeather");
  const explore: Array<[string, string]> = [
    [t("foot.bestHiking"), "/best-weather-for-hiking"],
    [t("foot.bestCycling"), "/best-weather-for-cycling"],
    [t("foot.rainMap"), "/maps/rain"],
    [t("foot.tempMap"), "/maps/temperature"],
    [t("foot.windMap"), "/maps/wind"],
    [t("foot.news"), "/news/weather"],
    [t("foot.bestTimeSpain"), "/best-time-to-visit/spain"],
    [t("foot.compareLP"), "/compare/london-vs-paris"],
    [t("foot.oktoberfest"), "/event-weather/oktoberfest"],
    ...(ski ? ([[t("foot.ski"), `/ski/${ski}`]] as Array<[string, string]>) : []),
    ...(beach ? ([[t("foot.beach"), `/beach/${beach}`]] as Array<[string, string]>) : []),
  ];

  return (
    <footer className="mt-8 border-t border-white/5 px-4 pb-28 pt-8 text-[13px] sm:px-6 sm:text-sm lg:pb-10" aria-label={t("foot.explore")}>
      {/* Two compact columns on phones (was one long stack that pushed the page far past the
          bottom bar), three on ≥sm. */}
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 sm:gap-8">
        <Column title={t("foot.popularCities")}>
          {rotate(CITY_POOL, 10, off).map(([name, path]) => (
            <FootLink key={path} href={`${seoPrefix}${path}`} label={interp(cityWeather, { city: localizedCity(name, code) })} />
          ))}
        </Column>
        <Column title={t("foot.topCountries")}>
          {rotate(COUNTRY_POOL, 10, off).map(([cc, name, slug]) => (
            <FootLink key={slug} href={`${seoPrefix}/country/${slug}`} label={localizedCountry(cc, code, name)} />
          ))}
        </Column>
        <Column title={t("foot.explore")} wide>
          {explore.map(([label, href]) => <FootLink key={href} href={href} label={label} />)}
        </Column>
      </div>
      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-4 text-xs text-ink-dim">
        <Link href="/countries" className="inline-block transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{t("foot.allCountries")}</Link>
        <Link href="/about" className="inline-block transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{t("foot.about")}</Link>
        <Link href="/imprint" className="inline-block transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.imprint")}</Link>
        <Link href="/privacy" className="inline-block transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.privacy")}</Link>
        <Link href="/contact" className="inline-block transition-all duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.contact")}</Link>
      </div>
    </footer>
  );
}
