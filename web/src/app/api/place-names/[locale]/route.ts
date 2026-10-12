// Per-Sprache geschnittene ORTSNAMEN als JSON — das Gegenstueck zu /api/i18n/<locale>, nur fuer
// Staedte- und Regionsnamen statt UI-Zeichenketten.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, Befund B2). Die Exonymtabellen
// sind 1,64 MB Quelltext und standen ueber `shell/TopBar`/`Sidebar`/`PageHeading` — den Rahmen
// JEDER Seite — als geteiltes Client-Chunk von 396 KB brotli / 1.269 KB roh im HTML von 11 von
// 11 geprueften Ansichten: Staedtenamen in zehn Schriftsystemen, weltweit, fuer eine Seite, die
// EINEN Ortsnamen braucht.
//
// NACHGEMESSEN, was diese Route stattdessen kostet (eine Sprache, brotli / roh):
//   fr 94,0 / 557,7 KB · de 94,1 / 553,5 · en 93,5 / 552,4 · zh 116,0 / 625,8 ·
//   ja 122,2 / 747,1 · el 123,1 / 757,5 · ar 124,1 / 769,1 · ru 127,2 / 771,7
// Also ein Viertel der Bytes, EINMAL je Sprache statt in jedem Seitenbuendel, als JSON statt
// als JavaScript (JSON.parse ist deutlich billiger als 1.269 KB JS zu parsen) und erst NACH dem
// Mounten — damit ganz ausserhalb des kritischen Pfades, auf dem heute 3,6 s JS-Ausfuehrung und
// 8,3 s Hauptthread stehen.
//
// Die schweren Tabellen bleiben SERVERSEITIG (place-i18n baut die Scheibe); der Browser bekommt
// nur die eine angefragte Sprache. `place-i18n-client.equivalence.test.ts` prueft ueber den
// ganzen Schluesselsatz x alle 34 Sprachen nach, dass die Scheibe dieselbe Antwort gibt wie die
// volle Tabelle — der Teil, der schiefgehen kann, denn `localizedCity` speist H1, Brotkrume,
// JSON-LD und Titel.
import { placeNamesSlice, CLIENT_SLICE_LANGS } from "@/lib/place-i18n";

const SUPPORTED = new Set(CLIENT_SLICE_LANGS);
// Unveraenderlich: die Scheibe einer Sprache aendert sich nur mit einem neuen Build, und der
// Client fragt mit `?v=<Version>`, damit jede Auslieferung ihre eigene URL hat (dieselbe Falle,
// die /api/i18n schon einmal getreten hat: ohne die Version behielt ein Browser die Scheibe von
// gestern bis zu einen Tag lang).
const CACHE = "public, max-age=86400, s-maxage=86400, immutable";

/** Jede ausgelieferte Sprache als statisches JSON vorrendern. */
export function generateStaticParams() {
  return CLIENT_SLICE_LANGS.map((locale) => ({ locale }));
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
  return Response.json(placeNamesSlice(base), { headers: { "cache-control": CACHE } });
}
