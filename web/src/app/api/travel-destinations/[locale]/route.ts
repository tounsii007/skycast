// Per-Sprache geschnittene REISEZIELE als JSON — das Gegenstueck zu /api/place-names/<locale>
// und /api/i18n/<locale>, nur fuer die kuratierten Reiseziellisten und ihre Schlagzeilen.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, Befunde B3 und B13).
// `components/travel/TravelExplorer.tsx` war der einzige echte Client-Pfad von `travel-blurbs`
// (33 Sprachdateien, 6,2 MB Quelle) und `travel-data` (521 KB) und holte beide in das Buendel
// von `/travel-weather`: 1.583 KB brotli / 7.223 KB roh fuer die Schlagzeilen allein, weil im
// ausgelieferten Chunk JEDE Schlagzeile 33 mal stand — einmal je Sprache. Damit war
// `/travel-weather` mit 3.212 KB brotli die schwerste Ansicht der App; die Startseite liegt bei
// 1.069 KB.
//
// Jetzt loest der Server die Scheibe auf (lib/travel-destinations.ts) und der Browser bekommt
// nur die eine angefragte Sprache, als JSON statt als JavaScript und erst nach dem Mounten.
//
// Die Schlagzeilen stehen NICHT im ausgelieferten HTML (nachgemessen auf /travel-weather sowie
// den de/fr/ja-Fassungen: null Treffer, 27 Skeletons) — faules Nachladen ist hier also frei und
// keine Hydrations- oder SEO-Frage. Das Kriterium steht in P1-1 des Plans.
import { travelDestinationsSlice } from "@/lib/travel-destinations";
import { DICT_LOCALES } from "@/lib/i18n-dict";

const SUPPORTED = new Set(DICT_LOCALES);
// Unveraenderlich: die Scheibe einer Sprache aendert sich nur mit einem neuen Build, und der
// Client fragt mit `?v=<Version>`, damit jede Auslieferung ihre eigene URL hat (dieselbe Falle,
// die /api/i18n schon einmal getreten hat: ohne die Version behielt ein Browser die Scheibe von
// gestern bis zu einen Tag lang).
const CACHE = "public, max-age=86400, s-maxage=86400, immutable";

/** Jede ausgelieferte Sprache als statisches JSON vorrendern. */
export function generateStaticParams() {
  return DICT_LOCALES.map((locale) => ({ locale }));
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
  return Response.json(travelDestinationsSlice(base), { headers: { "cache-control": CACHE } });
}
