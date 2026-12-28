// Shared chrome for the four per-city climate-change sub-pages: breadcrumb, page
// heading, the sub-navigation tab strip, and the common footer (methodology, data
// sources, related links, ads, FAQ). Each page supplies only its unique body +
// JSON-LD; everything structural lives here so the set stays consistent — and
// fully localised: every visible string comes from the passed dictionary and every
// internal link carries the /<lang> prefix so navigation stays within the language.
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import { tstr } from "@/lib/i18n-server";
import type { ReactNode } from "react";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { cityPath } from "@/lib/seo/place-format";
import { withLangPrefix } from "@/lib/seo/view-path";
import { type SubSeg } from "@/lib/seo/climate-change";
import { CLIMATE_SUBPAGES } from "@/lib/seo/climate-change";
import { EN_DICT, fmt, type ClimateChangeDict } from "@/lib/seo/climate-change-i18n";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { trailLd, placeLd, webPageLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { localizedCity } from "@/lib/place-i18n";
import { placeLabels } from "@/lib/seo/ld-place-labels";

const fmtWhen = (iso: string, lang: string): string => {
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? "" : dtf(lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(dt);
};

/**
 * A climate-change sub-page URL, from the ONE base path the shell already holds.
 *
 * `base` is viewPagePath("climate", city, prefix) — the canonical /climate/<city> URL of the
 * RESOLVED place, which takes the store's curated exonym slug (München → "munich", the spelling
 * the sitemap lists) and carries the page's language prefix. The shell used to build its own out
 * of `slugify(city.name)`, so every climate-change page emitted five to six /climate/munchen
 * links while its own canonical (projectionMetadata, already migrated) pointed at
 * /climate/munich — links arguing against the page's own canonical, on all four sub-pages in all
 * 34 languages.
 *
 * Appending the segment instead of re-calling viewPath(view, place, sub) is exact: that function
 * is defined as the base plus `/${sub}` for any safe segment, and all four SubSegs qualify. The
 * identity is pinned in ClimateChangeShell.test.tsx, so the shortcut cannot quietly stop holding.
 * It matters because the tab strip needs all four on every render.
 */
const subHref = (base: string, seg: SubSeg): string => `${base}/${seg}`;

const navLabel = (d: ClimateChangeDict, seg: SubSeg): string =>
  seg === "future" ? d.nav.overview : seg === "temperature-change" ? d.nav.temperature : seg === "heat-risk" ? d.nav.heatRisk : d.nav.rainfall;

/** Data-less fallback: the CMIP6 upstream is briefly unreachable / doesn't cover the
 *  point. Render a useful page that links onward (never a 404 for a transient blip);
 *  metadata already sets noindex when hasData is false. Emits the structural LD so the
 *  page is never SEO-empty. Fully localised via the passed dictionary. */
export function ClimateChangeFallback({ city, active, h1, lead, d = EN_DICT, lang = "en" }: { city: City; active: SubSeg; h1: string; lead: string; d?: ClimateChangeDict; lang?: string }) {
  const p = withLangPrefix("", lang);
  const cityHref = `${p}${cityPath(city)}`;
  const base = viewPagePath("climate", city, p);
  // This fallback mints its OWN breadcrumb + WebPage (the shell below is handed a ready-made `ld`
  // from projectionLd), so it is a second place where the page states who it is — and it was
  // stating the alias. With no publishable slug both nodes would have to name the /climate HUB,
  // so they are dropped together and only Place, which carries no path of its own, goes out.
  // Same choice as projectionLd in lib/seo/climate-change.ts.
  const ld = jsonLdScript(
    base === null
      ? [placeLd(city, "", placeLabels(city, lang))]
      : [
          trailLd([
            { name: d.nav.home, url: `${p}/` },
            { name: localizedCity(city.name, lang, city.countryCode), url: cityHref },
            { name: d.nav.climate, url: base },
            { name: navLabel(d, active), url: subHref(base, active) },
          ]),
          placeLd(city, "", placeLabels(city, lang)),
          webPageLd({ path: subHref(base, active), name: h1, description: lead, dateModified: new Date().toISOString(), inLanguage: lang }),
        ],
  );
  return (
    <div className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={tstr(lang, "lbl.breadcrumb")}>
        <Link href={`${p}/`} className="crumb-link">{d.nav.home}</Link>
        <span className="mx-1.5">/</span>
        <Link href={cityHref} className="crumb-link">{city.name}</Link>
        <span className="mx-1.5">/</span>
        {/* The rung stays READABLE without a URL we cannot state: a trail that loses its middle
            name reads as a broken page to the visitor, whereas a rung that is merely not a link
            costs nothing — and this rung is not the leaf, so it is not the page's identity. */}
        {base === null ? <span className="text-ink-soft">{d.nav.climate}</span> : <Link href={base} className="crumb-link">{d.nav.climate}</Link>}
      </nav>
      <ViewTitle view="climate" title={h1} summary={lead} />
      <div className="flex flex-wrap gap-2">
        {/* A chip is discretionary linking — dropping it beats pointing at an alias. */}
        {base && <Link href={base} className="chip">{d.explore.currentClimate}</Link>}
        <Link href={cityHref} className="chip">{d.explore.forecast}</Link>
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
  extraContext,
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
  /** Ein zweiter, SPRACHEIGENER Absatz — derzeit die niederlaendische Ortsschicht
   *  (lib/seo/nl-city-copy). Diese vier Unterseiten trugen bis zum 07.10.2026 in keiner
   *  Sprachschicht etwas Ortsgenaues; `context` ist je Sprache gleich gebaut, dieser hier
   *  gilt nur fuer diesen einen Ort. Undefined ueberall sonst, also aendert sich nichts. */
  extraContext?: string;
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
  const p = withLangPrefix("", lang);
  // ONE computation each, spent at six link sites: the breadcrumb rung, the four tabs and the
  // "current climate" chip all hung off a re-derived slug, and cityPath() (two sites) builds a
  // fresh Intl.DisplayNames for every country code outside the four pinned ones.
  const cityHref = `${p}${cityPath(city)}`;
  const base = viewPagePath("climate", city, p);
  // Built only where it is emitted: below the 50k gate this chip is suppressed anyway, and that
  // is the majority of this route's cities.
  const bestTimeHref = indexable ? viewPagePath("best-time-to-visit", city, p) : null;
  const when = computedAt ? fmtWhen(computedAt, lang) : "";
  return (
    <AdsAllowedProvider value={indexable}>
    <div className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={tstr(lang, "lbl.breadcrumb")}>
        <Link href={`${p}/`} className="crumb-link">{d.nav.home}</Link>
        <span className="mx-1.5">/</span>
        <Link href={cityHref} className="crumb-link">{city.name}</Link>
        <span className="mx-1.5">/</span>
        {/* Not a link where the URL is unstateable — see the fallback's note above. */}
        {base === null ? <span className="text-ink-soft">{d.nav.climate}</span> : <Link href={base} className="crumb-link">{d.nav.climate}</Link>}
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{navLabel(d, active)}</span>
      </nav>

      <ViewTitle view="climate" title={h1} summary={lead}>
        {context && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{context}</p>}
        {extraContext && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{extraContext}</p>}
      </ViewTitle>

      {/* sub-navigation across the climate-change set — only when indexable (below the 50k gate
          these sub-pages are noindex, so the tab strip would just fan crawl across them), and
          only where the base URL exists: all four tabs are the same unstateable path with a
          different tail, so there is nothing partial to salvage. */}
      {indexable && base !== null && (
      // Ein `nav` BRAUCHT einen Namen, sonst steht es namenlos in der Landmarkenliste - anders
      // als der Abschnitt in ProIntro kann das Label hier nicht einfach wegfallen. Es stand
      // fest auf Englisch; `d.nav.climate` ist derselbe Begriff in der Sprache der Seite und
      // braucht keine neue Uebersetzung.
      <nav aria-label={d.nav.climate} className="flex flex-wrap gap-2 suggest-row">
        {CLIMATE_SUBPAGES.map((s) => {
          const href = subHref(base, s.seg);
          const isActive = s.seg === active;
          return (
            <Link
              key={s.seg}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-white/15"
                  : "chip"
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

      <section className="rounded-3xl glass p-5" aria-labelledby="climate-change-shell-method-title">
        <h2 id="climate-change-shell-method-title" className="text-sm font-semibold text-ink">{d.method.title}</h2>
        {/* The full 113-word methodology lives once, on the /climate hub, and is linked from
            here. Repeating it verbatim on every city × sub-page was the largest single block of
            duplicate text on the site; the summary keeps the E-E-A-T signal on the page. */}
        <p className="mt-1 text-sm text-ink-soft">
          {fmt(d.method.summary, { models: modelCount }, lang)}{" "}
          {/* The /climate HUB, not a place URL — no slug involved, so it is stateable always. */}
          <Link href={`${withLangPrefix("/climate", lang)}#methodology`} className="underline decoration-white/25 underline-offset-2 transition hover:text-ink">{d.method.readMore}</Link>
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{fmt(d.explore.title, { city: city.name }, lang)}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {indexable && base !== null && (
            <Link href={base} className="chip">{d.explore.currentClimate}</Link>
          )}
          <Link href={cityHref} className="chip">{d.explore.forecast}</Link>
          {bestTimeHref !== null && (
            <Link href={bestTimeHref} className="chip">{d.explore.bestTime}</Link>
          )}
        </div>
      </section>

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] text-ink-dim">
        {fmt(d.footer.sources, { models: modelCount }, lang)}{when ? ` · ${fmt(d.footer.computed, { when }, lang)}` : ""}.
      </p>
    </div>
    </AdsAllowedProvider>
  );
}
