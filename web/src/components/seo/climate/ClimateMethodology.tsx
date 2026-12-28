// The ONE place the full CMIP6 methodology is spelled out.
//
// It used to be repeated verbatim on every /climate/<city>/<sub> page — 113 identical words
// across ~7.9k pages in 34 languages, the largest single block of duplicate text on the site.
// The sub-pages now carry a two-sentence summary and link here, which keeps the E-E-A-T signal
// on every page while the authoritative text has a single canonical home per language.
//
// Server component: it reads the same localized dictionary the sub-pages use, so the hub's
// /<lang>/climate twin gets the native text rather than an English fallback.
import { CLIMATE_MODELS } from "@/lib/climate-change-projection";
import { getClimateDict, fmt } from "@/lib/seo/climate-change-i18n";

export function ClimateMethodology({ lang = "en" }: { lang?: string }) {
  const d = getClimateDict(lang);
  return (
    // scroll-mt clears the sticky header when the sub-pages link straight to #methodology.
    <section id="methodology" className="scroll-mt-24 rounded-3xl glass p-5" aria-labelledby="climate-methodology-method-title">
      <h2 id="climate-methodology-method-title" className="text-sm font-semibold text-ink">{d.method.title}</h2>
      <p className="mt-1 text-sm text-ink-soft">{fmt(d.method.body, { models: CLIMATE_MODELS.length }, lang)}</p>
    </section>
  );
}
