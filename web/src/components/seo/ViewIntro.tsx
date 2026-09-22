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
    // mt-6: all 50 call sites place this right after ViewFaq, whose card ends flush — without
    // a margin the lead sat glued to the FAQ's bottom edge (reported 11.09.2026). 24 px, not the
    // former 32: prose after a card sits a little further off than card after card (16 px), as on
    // the weather page, but it no longer reads as a new part of the page.
    <section className="mt-6 mb-4" aria-label="Overview">
      <p className="text-sm leading-relaxed text-ink-soft">{intro.lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {intro.groups.map((g) => (
          // Dieselbe Kachel wie "Heute" auf Uebersicht und Wetterseite (metric-tile), die
          // Beschriftung in Tintenfarbe wie jede Kartenueberschrift. Hier stand eine eingelassene
          // Flaeche mit VIOLETTER Beschriftung (text-accent) — die einzige Stelle der Ansichten,
          // an der eine Zwischenueberschrift farbig war (22.09.2026).
          <li key={g.label} className="metric-tile px-3.5 py-3">
            <span className="relative block text-sm font-semibold text-ink">{g.label}</span>
            <span className="relative mt-1 block text-[13px] leading-snug text-ink-soft">{g.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
