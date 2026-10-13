"use client";

// Crawlable intro (lead + metric-group cards) for an interactive app-view. Rendered
// ABOVE the client/geolocation-gated board so the page ships real, keyword-rich
// content in its SSR HTML.
//
// DER TEXT KOMMT SEIT DEM 12.10.2026 ALS PROP, nicht mehr aus einem Import. Vorher importierte
// diese Datei `lib/seo/view-seo` — und zog damit neun Sprachkorpora mit 2,1 MB Quelltext als
// geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML JEDER Ansichtsseite: derselbe
// Absatz in ~34 Sprachen gleichzeitig, deutscher UV-Text und kroatischer Surf-Text in derselben
// Datei (docs/pagespeed-plan-2026-10-12.md, B3/B13). Jetzt loest die SEITE `viewIntro(view, lang)`
// serverseitig auf und reicht das Ergebnis herein; `view-seo` bleibt `server-only`.
import { useLocale } from "@/lib/i18n";
import { useViewIntroSlice } from "@/lib/seo/view-seo-client";
import type { ViewIntroContent } from "@/lib/seo/view-seo-types";

// `intro`: die serverseitig aufgeloeste Fassung — auf /<lang>/<view> die lokalisierte, auf der
// un-praefixierten Ansicht die englische. Sie steht damit unveraendert im SSR-HTML.
//
// `lang` (optional): gesetzt heisst FESTGELEGT. Die lokalisierten Routen uebergeben ihr `lang`;
// dann wird clientseitig nichts geholt und nichts ueberschrieben — ein Nachladen waere dort eine
// Hydrations-Abweichung und im SEO-Fall englischer Text, wo vorher der uebersetzte stand.
// Die un-praefixierten Ansichten lassen es weg und behalten damit ihr altes Verhalten: ist die
// gespeicherte App-Sprache eine andere, kommt deren Fassung NACH dem Mounten ueber
// /api/view-seo/<locale> nach (eine Sprachscheibe statt aller).
export function ViewIntro({
  view,
  intro: serverIntro,
  lang: propLang,
}: {
  view: string;
  intro: ViewIntroContent | null;
  lang?: string;
}) {
  const { code } = useLocale();
  const intro = useViewIntroSlice(view, propLang ? undefined : code, serverIntro);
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
