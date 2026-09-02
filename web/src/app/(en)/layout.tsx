// ROOT LAYOUT #1 — the un-prefixed English tree (the x-default SEO surface: /weather/…,
// /country/…, every app view, and the homepage).
//
// `(en)` is a ROUTE GROUP: it does not appear in any URL, so no route moved when this split
// was introduced. Its only job is to give this tree a root layout of its own, separate from
// the localized tree's (app/(intl)/[lang]/layout.tsx), so each can server-render the CORRECT
// `<html lang>`. See components/shell/RootDocument for the full rationale (and for what this
// replaced at the nginx edge).
import type { Metadata, Viewport } from "next";
import { RootDocument } from "@/components/shell/RootDocument";
import { ROOT_METADATA, ROOT_VIEWPORT } from "@/lib/seo/root-metadata";
import { mergedDict } from "@/lib/i18n-dict";
import { logRender } from "@/lib/server-logger";

// Re-exported from lib/seo/root-metadata so both roots stay identical — see that file.
export const metadata: Metadata = ROOT_METADATA;
export const viewport: Viewport = ROOT_VIEWPORT;

export default function EnglishRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Static "en"/"ltr": this tree IS the English x-default. Nothing to resolve, so the whole
  // subtree stays statically renderable — mergedDict is a pure function over static tables.
  //
  // It seeds the FULL English dictionary, exactly as the localized root seeds its own language.
  // It used to seed PAGE_EN_DICT, the ~196-key app-shell slice, which fixed the nav and footer
  // but left every page-level t() call in a client view resolving to its raw key during SSR —
  // the localized tree never had the bug because its layout always seeded the whole language.
  // Measured live on 22.08.2026, /event-weather/oktoberfest served 52 distinct raw keys as
  // VISIBLE text ("okt.avgHigh" as the label above "17°") while /de/ and /fr/ served none, and
  // the /event-weather hub rendered all six continent chips as "evh.reg.*". Two earlier fixes
  // (v1.20.85, v1.20.99) patched individual pages; this removes the asymmetry behind them.
  //
  // Cost is +10.4 KB gzipped per English page (4.4 -> 14.8), and it partly buys back the
  // separate /api/i18n/en fetch the client otherwise makes to repair the same strings after
  // hydration.
  // WELCHE SPRACHE FUER WELCHEN LINK, aus Sicht des englischen Baums — die erste Stelle des
  // render-Logs. Fuer sich genommen sagt sie wenig ("en ist en"); ihren Wert hat sie als
  // GEGENSTUECK: erst wenn beide Baeume schreiben, laesst sich aus einer Datei ablesen, wie sich
  // die Renderings auf die Sprachen verteilen. Ohne diese Zeile waere jede solche Auswertung
  // strukturell blind fuer die Haelfte, die kein Praefix traegt.
  //
  // Der Aufruf haelt das Layout synchron und aendert nichts an seiner statischen Renderbarkeit —
  // logRender ist ein Seiteneffekt ohne await. Bei den vorgerenderten Routen dieses Baums laeuft er
  // deshalb einmal beim Erzeugen und danach nie wieder: was hier steht, sind echte Renderings.
  logRender({ at: "layout", lang: "en", link: "/", meta: { tree: "en" } });
  return (
    <RootDocument lang="en" dir="ltr" dict={mergedDict("en")}>
      {children}
    </RootDocument>
  );
}
