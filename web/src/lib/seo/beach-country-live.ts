import "server-only";
import { getMarineSparse } from "@/lib/forecast-server";
import { fmtTemp } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";
import type { PlaceSeed } from "@/components/seo/BeachHubView";

/**
 * EIN Messwert je Laenderkarte des Strand-Verzeichnisses.
 *
 * Der Befund, der das ausgeloest hat (04.10.2026, /de/beach-weather, 390 px): die 178 Karten
 * tragen oben rechts die Zahl ihrer Straende, und **125 davon zeigen exakt „10"** — mit 11, 12
 * und 13 dazu liegen 84 % im selben Band. Eine Zahl, die auf vier von fuenf Karten dieselbe
 * ist, ordnet nichts; wer das Verzeichnis durchblaettert, liest 178-mal dasselbe. Genau das
 * Gegenteil von „je nach Werten anders darstellen".
 *
 * WARUM DAS JETZT GEHT, OBWOHL ES EINMAL VERWORFEN WURDE. Die Ablehnung galt der Idee, alle
 * 2.405 Straende zu messen — das waeren 13 gebuendelte Anfragen je Zwischenspeicher-Fenster.
 * Hier wird EIN Strand je Land gemessen, naemlich der, der auf der Karte ohnehin zuerst steht:
 * 178 Punkte, und `getMarineSparse` buendelt bis 200 je Anfrage. Also **eine** Anfrage, dieselbe
 * Groessenordnung wie die Live-Reihe (12 Punkte) ueber derselben Seite — und sie teilt sich den
 * Zwischenspeicher ueber alle 34 Sprachfassungen, weil der Schluessel die Koordinaten sind.
 *
 * UND DER WERT GEHOERT AN DEN STRAND, NICHT AN DAS LAND. „Spanien 21°" waere eine erfundene
 * Tatsache: die spanische Kueste reicht von den Kanaren bis ans Kantabrische Meer. Der Wert
 * steht deshalb auf dem CHIP des Strandes, den er misst, und wird ueber dessen Slug zugeordnet
 * — nicht ueber die Stellung, denn Suche und Buchstabenfilter ordnen die Chips um.
 */
export interface BeachCountryLive {
  /** Der Strand, DEM der Wert gehoert. Die Ansicht zeigt ihn nur an diesem Chip. */
  slug: string;
  /** Fertig formatiert, z. B. „27°". */
  chip: string;
  /** Die Farbe des Badekomfort-Bandes, oder `null` ausserhalb jedes Bandes. */
  color: string | null;
}

export interface BeachCountryLiveResult {
  byCc: Record<string, BeachCountryLive>;
  /** Das Vorlesewort zur Zahl — „Wassertemperatur", einmal fuer die ganze Seite. */
  label: string;
}

/** Hoechstens so viele Punkte, wie `getMarineSparse` in EINE Anfrage buendelt. */
export const BEACH_COUNTRY_LIVE_MAX = 200;

export async function beachCountryLive(seeds: PlaceSeed[], lang: PageLang): Promise<BeachCountryLiveResult> {
  const label = ps(lang, "surf.waterTemp");
  // Erster Strand je Land in der kuratierten Reihenfolge — derselbe, den die Karte zuerst zeigt.
  const first = new Map<string, PlaceSeed>();
  for (const s of seeds) if (!first.has(s.cc)) first.set(s.cc, s);
  const picked = [...first.entries()].slice(0, BEACH_COUNTRY_LIVE_MAX);
  if (!picked.length) return { byCc: {}, label };

  const marine = await getMarineSparse(picked.map(([, s]) => ({ lat: s.lat, lon: s.lon })));
  const tag = BCP47[lang];
  const byCc: Record<string, BeachCountryLive> = {};
  for (let i = 0; i < picked.length; i++) {
    const [cc, seed] = picked[i];
    const v = marine[i]?.waterTemp;
    if (v == null || !Number.isFinite(v)) continue;
    const k = seaComfortOf(v);
    byCc[cc] = {
      slug: seed.slug,
      chip: fmtTemp(v, "metric", true, tag),
      color: k ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(k)] : null,
    };
  }
  return { byCc, label };
}
