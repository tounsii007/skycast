import type { PageLang } from "@/lib/seo/i18n-seo";

// Native translations of the 94 curated surf-break blurbs — the short editorial hooks like
// "Bukit reef wall" / "Banzai barrel" shown in the break-info panel of /surf-spots/<slug>.
// Keyed by the ENGLISH blurb string (same convention as the beach/ski localizedBlurb), so the view
// looks up the active language's translation and falls back to the English original for en, an
// unknown language, or an untranslated entry — partial rollout is always safe.
//
// SurfSpotView is a server component, so this map never enters the client bundle. Filled in the
// blurb-localization pass; empty here = every blurb renders in English until its translation lands.
export const SURFSPOT_BLURBS: Partial<Record<PageLang, Record<string, string>>> = {};

/** Localize a curated surf-break blurb into `lang`, or return the English original (en / unknown
 *  lang / untranslated entry). Pure + synchronous — usable in both metadata and the async view. */
export function localizedSurfBlurb(blurb: string | undefined, lang: string): string {
  if (!blurb || lang === "en") return blurb ?? "";
  return SURFSPOT_BLURBS[lang as PageLang]?.[blurb] ?? blurb;
}
