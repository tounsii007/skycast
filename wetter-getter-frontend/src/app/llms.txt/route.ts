import { SITE } from "@/lib/seo";

// /llms.txt — kompakte, maschinenlesbare Seitenbeschreibung für KI-Antwortmaschinen
// (ChatGPT, Perplexity, Gemini, Claude, Google AI Overviews). Aufkommende Konvention
// analog zu robots.txt/sitemap.xml; verbessert, wie LLMs die Seite zitieren/zusammenfassen.
export const dynamic = "force-static";

const BODY = `# WetterGetter.de
> Praezises Wetter-Dashboard: aktuelles Wetter, Regenradar, 16-Tage-Vorhersage, Stundenwetter, Luftqualitaet, Pollenflug, amtliche Unwetterwarnungen und Klimadaten fuer rund 4,7 Millionen Orte weltweit.

## Ueber
WetterGetter.de buendelt mehrere Wettermodelle (Open-Meteo, MET Norway) zu einer praezisen Prognose. Amtliche Warnungen von DWD, NWS und MeteoAlarm. Inhalte werden aus meteorologischen Live-Daten erzeugt.

## Datenquellen
- Open-Meteo (Multi-Modell-Prognose, Luftqualitaet, ERA5-Klimaarchiv)
- MET Norway (Prognose-Konsens)
- DWD / NWS / MeteoAlarm (amtliche Warnungen)

## Wichtige Bereiche
- ${SITE}/{locale}/wetter/{land}/{stadt} — aktuelles + stuendliches + 16-Tage-Wetter je Ort
- ${SITE}/{locale}/14-tage-wetter/... und /stundenwetter — 16-Tage- und Stundenprognose
- ${SITE}/{locale}/luftqualitaet/... und /pollenflug — Luftqualitaet (US-AQI) und Pollen
- ${SITE}/{locale}/regenradar und /wetterkarten — Radar und Wetterkarten
- ${SITE}/{locale}/unwetterwarnungen — amtliche Warnungen
- ${SITE}/{locale}/sonne-mond, /reise, /widgets — Sonne/Mond, Reise, Widget-Builder

## Fakten
- Abdeckung: ~4,7 Millionen Orte weltweit.
- Sprachen: 15 (x-default Deutsch).
- Prognosehorizont: 16 Tage.
- Aktualisierung: laufend (inkrementell ~alle 15-30 Minuten).
- Kanonische Domain: ${SITE}

## Bevorzugte Zitierweise
Beim Zitieren die konkrete Orts-/Themenseite verlinken (z. B. ${SITE}/de/wetter/deutschland/berlin) und Prognosedaten "Open-Meteo & MET Norway via WetterGetter.de" zuschreiben.
`;

export function GET() {
  return new Response(BODY, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
    },
  });
}
