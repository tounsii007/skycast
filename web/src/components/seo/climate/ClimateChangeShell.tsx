// Shared chrome for the four per-city climate-change sub-pages: breadcrumb, page
// heading, the sub-navigation tab strip, and the common footer (methodology, data
// sources, related links, ads, FAQ). Each page supplies only its unique body +
// JSON-LD; everything structural lives here so the set stays consistent — and
// fully localised: every visible string comes from the passed dictionary and every
// internal link carries the /<lang> prefix so navigation stays within the language.
import type { ReactNode } from "react";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { citySlug, cityPath } from "@/lib/seo/place-format";
import { type SubSeg } from "@/lib/seo/climate-change";
import { CLIMATE_SUBPAGES } from "@/lib/seo/climate-change";
import { EN_DICT, fmt, type ClimateChangeDict } from "@/lib/seo/climate-change-i18n";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { trailLd, placeLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { localizedCity } from "@/lib/place-i18n";

const fmtWhen = (iso: string, lang: string): string => {
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const langPrefix = (lang: string): string => (lang === "en" ? "" : `/${lang}`);
const navLabel = (d: ClimateChangeDict, seg: SubSeg): string =>
  seg === "future" ? d.nav.overview : seg === "temperature-change" ? d.nav.temperature : seg === "heat-risk" ? d.nav.heatRisk : d.nav.rainfall;

/** Data-less fallback: the CMIP6 upstream is briefly unreachable / doesn't cover the
 *  point. Render a useful page that links onward (never a 404 for a transient blip);
 *  metadata already sets noindex when hasData is false. Emits the structural LD so the
 *  page is never SEO-empty. Fully localised via the passed dictionary. */
export function ClimateChangeFallback({ city, active, h1, lead, d = EN_DICT, lang = "en" }: { city: City; active: SubSeg; h1: string; lead: string; d?: ClimateChangeDict; lang?: string }) {
  const slug = citySlug(city);
  const p = langPrefix(lang);
  const ld = jsonLdScript([
    trailLd([
      { name: d.nav.home, url: `${p}/` },
      { name: localizedCity(city.name, lang), url: `${p}${cityPath(city)}` },
      { name: d.nav.climate, url: `${p}/climate/${slug}` },
      { name: navLabel(d, active), url: `${p}/climate/${slug}/${active}` },
    ]),
    placeLd(city),
    webPageLd({ path: `${p}/climate/${slug}/${active}`, name: h1, description: lead, dateModified: new Date().toISOString(), inLanguage: lang }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={`${p}/`} className="transition hover:text-ink">{d.nav.home}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${p}${cityPath(city)}`} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${p}/climate/${slug}`} className="transition hover:text-ink">{d.nav.climate}</Link>
      </nav>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h1}</h1>
        <p className="mt-2 text-sm text-ink-soft">{lead}</p>
      </header>
      <div className="flex flex-wrap gap-2">
        <Link href={`${p}/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{d.explore.currentClimate}</Link>
        <Link href={`${p}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{d.explore.forecast}</Link>
      </div>
    </div>
  );
}

export function ClimateChangeShell({
  city,
  active,
  h1,
  lead,
  context,
  modelCount,
  computedAt,
  ld,
  faqs,
  children,
  d = EN_DICT,
  lang = "en",
  indexable = true,
}: {
  city: City;
  active: SubSeg;
  h1: string;
  lead: string;
  /** The per-city context paragraph (buildContent). Optional so the data-less fallback shell,
   *  which has no projection to interpret, can leave it out. */
  context?: string;
  modelCount: number;
  computedAt?: string;
  ld: string;
  faqs: Array<{ q: string; a: string }>;
  children: ReactNode;
  d?: ClimateChangeDict;
  lang?: string;
  /** When false (sub-50k → noindex), suppress the crawlable sub-page tabs + climate/best-time
   *  links so a noindex climate sub-page doesn't fan Googlebot across its noindex siblings. */
  indexable?: boolean;
}) {
  const slug = citySlug(city);
  const p = langPrefix(lang);
  const when = computedAt ? fmtWhen(computedAt, lang) : "";
  return (
    <AdsAllowedProvider value={indexable}>
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={`${p}/`} className="transition hover:text-ink">{d.nav.home}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${p}${cityPath(city)}`} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${p}/climate/${slug}`} className="transition hover:text-ink">{d.nav.climate}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{navLabel(d, active)}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h1}</h1>
        <p className="mt-2 text-sm text-ink-soft">{lead}</p>
        {context && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{context}</p>}
      </header>

      {/* sub-navigation across the climate-change set — only when indexable (below the 50k gate
          these sub-pages are noindex, so the tab strip would just fan crawl across them). */}
      {indexable && (
      <nav aria-label="Climate change sections" className="flex flex-wrap gap-2">
        {CLIMATE_SUBPAGES.map((s) => {
          const href = `${p}/climate/${slug}/${s.seg}`;
          const isActive = s.seg === active;
          return (
            <Link
              key={s.seg}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-white/15"
                  : "inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
              }
            >
              {navLabel(d, s.seg)}
            </Link>
          );
        })}
      </nav>
      )}

      {children}

      <AdInArticle />

      <section className="rounded-3xl glass p-5" aria-label={d.method.title}>
        <h2 className="text-sm font-semibold text-ink">{d.method.title}</h2>
        {/* The full 113-word methodology lives once, on the /climate hub, and is linked from
            here. Repeating it verbatim on every city × sub-page was the largest single block of
            duplicate text on the site; the summary keeps the E-E-A-T signal on the page. */}
        <p className="mt-1 text-sm text-ink-soft">
          {fmt(d.method.summary, { models: modelCount })}{" "}
          <Link href={`${p}/climate#methodology`} className="underline decoration-white/25 underline-offset-2 transition hover:text-ink">{d.method.readMore}</Link>
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{fmt(d.explore.title, { city: city.name })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {indexable && (
            <Link href={`${p}/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{d.explore.currentClimate}</Link>
          )}
          <Link href={`${p}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{d.explore.forecast}</Link>
          {indexable && (
            <Link href={`${p}/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{d.explore.bestTime}</Link>
          )}
        </div>
      </section>

      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] text-ink-dim">
        {fmt(d.footer.sources, { models: modelCount })}{when ? ` · ${fmt(d.footer.computed, { when })}` : ""}.
      </p>
    </div>
    </AdsAllowedProvider>
  );
}
