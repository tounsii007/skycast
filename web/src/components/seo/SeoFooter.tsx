"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { legalT } from "@/lib/legal-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { bestTimeStrings } from "@/lib/seo/best-time-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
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

// City pool — {English name (for localizedCity), canonical EN path}. Rotated 10-at-a-time,
// so a bigger pool means more of the tree surfaces across refreshes/crawls.
const CITY_POOL: Array<[string, string]> = [
  ["London", "/weather/united-kingdom/london"], ["New York", "/weather/united-states/new-york-city"],
  ["Paris", "/weather/france/paris"], ["Tokyo", "/weather/japan/tokyo"], ["Berlin", "/weather/germany/berlin"],
  ["Sydney", "/weather/australia/sydney"], ["Madrid", "/weather/spain/madrid"], ["Rome", "/weather/italy/rome"],
  ["Toronto", "/weather/canada/toronto"], ["Amsterdam", "/weather/netherlands/amsterdam"],
  ["Dubai", "/weather/united-arab-emirates/dubai"], ["Singapore", "/weather/singapore/singapore"],
  ["Istanbul", "/weather/turkiye/istanbul"], ["Barcelona", "/weather/spain/barcelona"],
  ["Vienna", "/weather/austria/vienna"], ["Munich", "/weather/germany/munich"],
  ["Los Angeles", "/weather/united-states/los-angeles"], ["Hong Kong", "/weather/hong-kong-sar-china/hong-kong"],
  ["Lisbon", "/weather/portugal/lisbon"], ["Prague", "/weather/czechia/prague"],
  ["Bangkok", "/weather/thailand/bangkok"], ["Cairo", "/weather/egypt/cairo"],
  ["Stockholm", "/weather/sweden/stockholm"], ["Athens", "/weather/greece/athens"],
  ["Seoul", "/weather/south-korea/seoul"], ["Shanghai", "/weather/china/shanghai"],
  ["Mumbai", "/weather/india/mumbai"], ["Rio de Janeiro", "/weather/brazil/rio-de-janeiro"],
  ["San Francisco", "/weather/united-states/san-francisco"], ["Miami", "/weather/united-states/miami"],
  ["Copenhagen", "/weather/denmark/copenhagen"], ["Zurich", "/weather/switzerland/zurich"],
  ["Brussels", "/weather/belgium/brussels"], ["Warsaw", "/weather/poland/warsaw"],
  ["Budapest", "/weather/hungary/budapest"], ["Dublin", "/weather/ireland/dublin"],
  ["Venice", "/weather/italy/venice"], ["Milan", "/weather/italy/milan"],
  ["Nice", "/weather/france/nice"], ["Kyoto", "/weather/japan/kyoto"],
  ["Buenos Aires", "/weather/argentina/buenos-aires"], ["Cape Town", "/weather/south-africa/cape-town"],
  ["Mexico City", "/weather/mexico/mexico-city"], ["Auckland", "/weather/new-zealand/auckland"],
];
// Country pool — {ISO-2 (for localizedCountry), English name, slug}.
const COUNTRY_POOL: Array<[string, string, string]> = [
  ["US", "United States", "united-states"], ["DE", "Germany", "germany"], ["GB", "United Kingdom", "united-kingdom"],
  ["FR", "France", "france"], ["ES", "Spain", "spain"], ["IT", "Italy", "italy"], ["CA", "Canada", "canada"],
  ["AU", "Australia", "australia"], ["JP", "Japan", "japan"], ["NL", "Netherlands", "netherlands"],
  ["BR", "Brazil", "brazil"], ["IN", "India", "india"], ["MX", "Mexico", "mexico"], ["TR", "Turkey", "turkey"],
  ["AE", "United Arab Emirates", "united-arab-emirates"], ["ZA", "South Africa", "south-africa"],
  ["GR", "Greece", "greece"], ["PT", "Portugal", "portugal"], ["TH", "Thailand", "thailand"],
  ["EG", "Egypt", "egypt"], ["MA", "Morocco", "morocco"], ["ID", "Indonesia", "indonesia"],
  ["CH", "Switzerland", "switzerland"], ["AT", "Austria", "austria"], ["IE", "Ireland", "ireland"],
  ["SE", "Sweden", "sweden"], ["NO", "Norway", "norway"], ["PL", "Poland", "poland"],
  ["AR", "Argentina", "argentina"], ["KR", "South Korea", "south-korea"], ["VN", "Vietnam", "vietnam"],
];
// Best-time-to-visit example pool (countries + famous islands), rotated into the Explore
// column. Labels reuse the localized best-time crumb ("Best time to visit · {name}"). `cc`
// set → localize as a country name; empty → localize as a city/island exonym.
const BESTTIME_POOL: Array<[string, string, string]> = [
  ["ES", "Spain", "spain"], ["IT", "Italy", "italy"], ["JP", "Japan", "japan"], ["TH", "Thailand", "thailand"],
  ["GR", "Greece", "greece"], ["PT", "Portugal", "portugal"], ["MX", "Mexico", "mexico"], ["TR", "Turkey", "turkey"],
  ["MA", "Morocco", "morocco"], ["FR", "France", "france"],
  ["", "Bali", "bali"], ["", "Tenerife", "tenerife"], ["", "Maldives", "maldives"], ["", "Mallorca", "mallorca"],
  ["", "Santorini", "santorini"], ["", "Phuket", "phuket"], ["", "Dubai", "dubai"], ["", "Djerba", "djerba"],
];
// City comparison pool (self-labelled "A vs. B"), rotated into the Explore column.
const COMPARE_POOL: Array<[string, string, string]> = [
  ["London", "Paris", "london-vs-paris"], ["New York", "Tokyo", "new-york-city-vs-tokyo"], ["Dubai", "Singapore", "dubai-vs-singapore"],
  ["Rome", "Barcelona", "rome-vs-barcelona"], ["Madrid", "Barcelona", "madrid-vs-barcelona"], ["Sydney", "Melbourne", "sydney-vs-melbourne"],
  ["Berlin", "Munich", "berlin-vs-munich"], ["Los Angeles", "Miami", "los-angeles-vs-miami"],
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
    {/* The label is SERVER-authoritative. The country column runs it through localizedCountry,
        i.e. through Intl.DisplayNames, and a browser that ships no region data for the route
        language answers in English where the server answered natively — measured on /is/, where
        Electron has no Icelandic ICU at all and repainted "Bandaríkin" to "United States". The
        served text is the localized one crawlers index, so keep it and skip the check. */}
    <Link suppressHydrationWarning href={href} className="inline-block text-ink-soft transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{label}</Link>
  </li>
);

// Rotate a pool by `off`, take `n` — wraps around so every refresh shows a fresh slice.
function rotate<T>(pool: T[], n: number, off: number): T[] {
  const o = ((off % pool.length) + pool.length) % pool.length;
  return pool.slice(o).concat(pool.slice(0, o)).slice(0, n);
}

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

export function SeoFooter() {
  const loc = useLocale();
  const pathname = usePathname();

  // `code` (route language from the URL) drives the localized link HREFs below. Labels use the
  // provider's app-locale t() — which SSRs in English and re-localizes on the client from the
  // per-locale seed. This footer previously forced route-language SSR via a static per-locale
  // table (tFor), but that table IS the ~1.6 MB all-languages bundle; it now lives server-side and
  // is seeded per page, so the footer trades route-language SSR of its boilerplate link TEXT — the
  // HREFs stay localized, so crawl/discovery is unchanged — for dropping that table from every
  // page's JS. The client re-localizes the text before paint, so a visitor never sees English.
  const seg = (pathname ?? "").split("/")[1] ?? "";
  const code = (SEO_LANGS as readonly string[]).includes(seg) ? seg : loc.code;
  const t = loc.t;

  // Localized routes exist only for the SEO languages; otherwise link the EN route.
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  // SSR + first client render use offset 0 (stable crawl bridge / no hydration
  // mismatch); after mount, and on every route change, pick a fresh slice.
  const [off, setOff] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOff(Math.floor(Math.random() * CITY_POOL.length)));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const cityWeather = t("foot.cityWeather");
  // Rotated best-time examples + city comparisons, so the Explore column also varies per
  // refresh (fresh countries/islands + matchups each time), not just the two static links.
  const bt = bestTimeStrings(code);
  // Hrefs here are stored UN-prefixed; the render applies `seoPrefix` uniformly to the whole
  // Explore column, so a visitor in an SEO language stays in that language when navigating on
  // (all of these routes have a /<lang> twin) instead of dropping back to the English URL.
  const btLinks: Array<[string, string]> = rotate(BESTTIME_POOL, 4, off).map(([cc, name, slug]) => [
    bt("crumb", { name: cc ? localizedCountry(cc, code, name) : localizedCity(name, code) }),
    `/best-time-to-visit/${(cc && countrySlugFromCode(cc)) || slug}`,
  ]);
  const cmpLinks: Array<[string, string]> = rotate(COMPARE_POOL, 2, off).map(([a, b, slug]) => [
    `${localizedCity(a, code)} vs. ${localizedCity(b, code)}`,
    `/weather-compare/${slug}`,
  ]);
  const explore: Array<[string, string]> = [
    [t("foot.bestHiking"), "/best-weather-for-hiking"],
    [t("foot.bestCycling"), "/best-weather-for-cycling"],
    [t("foot.rainMap"), "/weather-maps/rain"],
    [t("foot.tempMap"), "/weather-maps/temperature"],
    [t("foot.windMap"), "/weather-maps/wind"],
    [t("foot.cloudMap"), "/weather-maps/clouds"],
    [t("foot.stormMap"), "/weather-maps/lightning"],
    [t("foot.news"), "/weather-news/weather"],
    ...btLinks,
    ...cmpLinks,
    [t("evh.heading"), "/event-weather"],
    // The vertical index hubs (list ALL curated destinations) — better link targets
    // than a single example slug, and localized per language.
    [hubStrings(code)("beach.crumb"), "/beach-weather"],
    [hubStrings(code)("ski.crumb"), "/ski-weather"],
    [hubStrings(code)("bt.crumb"), "/best-time-to-visit"],
  ];
  // Show as many popular cities / countries as the Explore column has entries, so all three
  // footer columns are the same length (balanced) instead of two short columns beside a long one.
  // Both pools are larger than this, so the rotation still surfaces a fresh slice each refresh.
  const colCount = explore.length;

  return (
    <footer className="mt-8 border-t border-white/5 px-4 pb-28 pt-8 text-[13px] sm:px-6 sm:text-sm lg:pb-10" aria-label={t("foot.explore")}>
      {/* Two compact columns on phones (was one long stack that pushed the page far past the
          bottom bar), three on ≥sm. */}
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 sm:gap-8">
        <Column title={t("foot.popularCities")}>
          {rotate(CITY_POOL, colCount, off).map(([name, path]) => (
            <FootLink key={path} href={`${seoPrefix}${path}`} label={interp(cityWeather, { city: localizedCity(name, code) })} />
          ))}
        </Column>
        <Column title={t("foot.topCountries")}>
          {rotate(COUNTRY_POOL, colCount, off).map(([cc, name, slug]) => (
            <FootLink key={slug} href={`${seoPrefix}/country/${countrySlugFromCode(cc) || slug}`} label={localizedCountry(cc, code, name)} />
          ))}
        </Column>
        <Column title={t("foot.explore")} wide>
          {explore.map(([label, href]) => <FootLink key={href} href={`${seoPrefix}${href}`} label={label} />)}
        </Column>
      </div>
      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-4 text-xs text-ink-dim">
        <Link href={localePath("/weather-countries", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{t("foot.allCountries")}</Link>
        <Link href={localePath("/weather-cities", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{hubStrings(code)("dir.crumb")}</Link>
        <Link href={localePath("/weather-compare", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{hubStrings(code)("cmp.crumb")}</Link>
        <Link href={localePath("/about", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{t("foot.about")}</Link>
        <Link href={localePath("/imprint", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.imprint")}</Link>
        <Link href={localePath("/privacy", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.privacy")}</Link>
        <Link href={localePath("/contact", code)} className="inline-block transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{legalT(code, "foot.contact")}</Link>
      </div>
    </footer>
  );
}
