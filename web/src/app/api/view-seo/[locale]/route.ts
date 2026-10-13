// Per-Sprache geschnittene ANSICHTS-PROSA als JSON — das Gegenstueck zu /api/place-names/<locale>
// und /api/i18n/<locale>, nur fuer die Erklaerabsaetze und FAQ der Ansichtsseiten.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, B3/B13). `lib/seo/view-seo.ts`
// zieht neun Sprachkorpora mit 2,1 MB Quelltext nach sich und ging ueber `ViewIntro`/`ViewFaq` —
// beide `"use client"` — als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML JEDER
// Ansichtsseite. In derselben ausgelieferten Datei standen der deutsche UV-Absatz, der
// japanische, der russische und der kroatische Surf-Text: ~34 Fassungen, um EINE zu lesen.
//
// WOFUER DIESE ROUTE DA IST — und wofuer ausdruecklich NICHT. Am ausgelieferten HTML
// nachgemessen (`curl` auf Produktion, 12.10.2026):
//
//   /de/climate · /de/uv-index · /de/pollen   -> die DEUTSCHE Prosa steht im SSR-HTML
//   /climate    · /uv-index    · /pollen      -> ENGLISCHE Prosa im SSR-HTML
//
// Auf den lokalisierten Routen loest also der Server auf, und das bleibt so: dort waere ein
// Nachladen eine Hydrations-Abweichung und im SEO-Fall englischer Text, wo vorher der
// uebersetzte stand. Diese Route bedient nur den zweiten Fall — die un-praefixierte Ansicht mit
// einer abweichenden gespeicherten App-Sprache, bisher der einzige Grund, warum ueberhaupt JEDE
// Sprache mitgeliefert wurde.
//
// Die Scheibe traegt Intro UND FAQ jeder Ansicht; die FAQ wird heute nirgends clientseitig
// nachgeholt (jede Aufrufstelle ist serverseitig auf ihre Sprache festgelegt), gehoert aber in
// die Antwort, damit die Route ihren Namen einhaelt.
import { viewSeoSlice, VIEW_SEO_SLICE_LANGS } from "@/lib/seo/view-seo";

const SUPPORTED = new Set(VIEW_SEO_SLICE_LANGS);
// Unveraenderlich: die Scheibe einer Sprache aendert sich nur mit einem neuen Build, und der
// Client fragt mit `?v=<Version>`, damit jede Auslieferung ihre eigene URL hat — dieselbe Falle,
// die /api/i18n schon einmal getreten hat (ohne die Version behielt ein Browser die Scheibe von
// gestern bis zu einen Tag lang).
const CACHE = "public, max-age=86400, s-maxage=86400, immutable";

/** Jede ausgelieferte Sprache als statisches JSON vorrendern. */
export function generateStaticParams() {
  return VIEW_SEO_SLICE_LANGS.map((locale) => ({ locale }));
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await ctx.params;
  const base = locale.split("-")[0];
  if (!SUPPORTED.has(base)) {
    return new Response("not_found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  return Response.json(viewSeoSlice(base), { headers: { "cache-control": CACHE } });
}
