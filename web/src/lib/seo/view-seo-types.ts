// DIE FORMEN der Ansichts-SEO-Inhalte — und NICHTS sonst.
//
// WARUM diese Datei existiert (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, B3/B13).
// `view-seo.ts` traegt neun Sprachkorpora mit 2,1 MB Quelltext und ging ueber `ViewIntro`/
// `ViewFaq` — beide `"use client"` — als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das
// HTML JEDER Ansichtsseite: derselbe Erklaerabsatz in ~34 Sprachen gleichzeitig, deutscher
// UV-Text und kroatischer Surf-Text in derselben Datei. Seit dem Umbau ist `view-seo.ts`
// `server-only`; die Client-Komponenten bekommen ihren fertigen Text als Prop.
//
// Sie brauchen aber weiter die TYPEN. Ein `import type` loescht TypeScript beim Bauen, es waere
// also auch aus `view-seo.ts` kostenlos — nur wuerde jede solche Zeile neben einem
// `import "server-only"`-Modul stehen und beim naechsten Umbau versehentlich zu einem
// Wert-Import werden. Darum liegen die Formen hier, wo beide Seiten sie gefahrlos lesen duerfen.
export interface ViewIntroGroup {
  label: string;
  text: string;
}
export interface ViewIntroContent {
  lead: string;
  groups: ViewIntroGroup[];
}
export interface ViewFaqItem {
  q: string;
  a: string;
}

/** Eine nach Sprache geschnittene Scheibe: Intro + FAQ jeder Ansicht in EINER Sprache. */
export interface ViewSeoSlice {
  lang: string;
  intro: Record<string, ViewIntroContent>;
  faq: Record<string, ViewFaqItem[]>;
}
