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
    // Abstaende: 24 px nach oben, 16 px nach unten. Seit v1.35.15 steht der Absatz VOR der FAQ
    // (vorher danach, deshalb sprach der alte Kommentar hier von der Unterkante der FAQ-Karte):
    // oben schliesst er an den Anzeigenplatz an, unten an die FAQ-Karte. Prosa nach einer Karte
    // sitzt etwas weiter ab als Karte nach Karte, Karte nach Prosa wieder eng.
    //
    // KEIN aria-label: ein `aria-label` macht aus dieser `section` ein Landmark, und es stand
    // hier fest auf Englisch ("Overview") — auf allen 50 Ansichten in allen 34 Sprachen. Der
    // Abschnitt traegt ausserdem keine sichtbare Ueberschrift, das Landmark hiesse also nach
    // etwas, das nirgends auf dem Schirm steht. Ohne Namen ist es schlicht kein Landmark mehr;
    // der Text selbst bleibt unveraendert lesbar.
    <section className="mt-6 mb-4">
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
