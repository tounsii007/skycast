import type { PageLang } from "@/lib/seo/i18n-seo";

// Native translations of the surfspot.* entity chrome (breadcrumb, meta, H1, summary, break/skill
// labels, break-info, FAQ, hub copy) for the /surf-spots vertical. English is canonical and lives
// inline in i18n-seo-pages.ts; a language present here is advertised as a real indexable /<lang>
// twin (see surfspot-i18n.ts SURFSPOT_TRANSLATED, derived from these keys). A language NOT present
// falls back through ps() to English and canonicalises onto the English URL — so partial coverage
// is always safe, mirroring the summit / flood / beach gates.
//
// Add a language by giving it the full surfspot.* key set below; the gate and hreflang cluster pick
// it up automatically. Keys reuse the SAME placeholders as the English source ({spot}, {country},
// {wave}, {period}, {quality}, {break}, {skill}).
export const SURFSPOT_LOCALES: Partial<Record<PageLang, Record<string, string>>> = {
  // Populated in the localization pass (iteration C). Empty here = every non-English surf-spot URL
  // consolidates to its English canonical until its native copy lands.
};
