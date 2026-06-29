import { seoDict, type PageLang } from "@/lib/seo/i18n-seo";

/**
 * Per-page data-source + freshness micro-attribution ("Live forecast, updated continuously.
 * Data: Open-Meteo & MET Norway."), localized to the page language. A visible provenance +
 * freshness signal directly under the content — an E-E-A-T trust cue and a hedge against
 * "auto-generated / scraped content" classification, on every data page (not just the city
 * pages that already had it). Server-rendered, so it's in the crawled HTML. Zero new i18n —
 * reuses the existing 30-language `freshness` string.
 */
export function FreshnessNote({ lang, className = "" }: { lang: PageLang; className?: string }) {
  return (
    <p className={`px-1 pt-1 text-[11px] text-ink-dim ${className}`}>{seoDict(lang).freshness}</p>
  );
}
