"use client";

// Crawlable intro (lead + metric-group cards) for an interactive app-view. Rendered
// ABOVE the client/geolocation-gated board so the page ships real, keyword-rich
// content in its SSR HTML. Localized copy comes from lib/seo/view-seo (viewIntro,
// native prose with an English fallback — no new coverage-gated string).
import { useLocale } from "@/lib/i18n";
import { viewIntro } from "@/lib/seo/view-seo";

// `lang` (optional): when a server route passes it (the localized /<lang>/<view> pages),
// the intro is resolved for THAT language at SSR time — the client `useLocale()` returns
// "en" during SSR, so without an explicit lang the SSR copy would always be English. The
// un-prefixed app-views omit it and keep the client-localized behaviour unchanged.
export function ViewIntro({ view, lang: propLang }: { view: string; lang?: string }) {
  const { code } = useLocale();
  const intro = viewIntro(view, propLang ?? code);
  if (!intro) return null;
  return (
    // mt-8: all 50 call sites place this right after ViewFaq, whose card ends flush — without
    // it the lead sat glued to the FAQ's bottom edge (reported 11.09.2026).
    <section className="mt-8 mb-6" aria-label="Overview">
      <p className="text-sm leading-relaxed text-ink-soft">{intro.lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {intro.groups.map((g) => (
          <li key={g.label} className="inset-surface rounded-2xl px-3.5 py-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{g.label}</span>
            <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{g.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
