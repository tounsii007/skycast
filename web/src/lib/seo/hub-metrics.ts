import "server-only";

// ── Die Kennzahl, die den Hub ausmacht — fuer VIELE Orte in EINER Anfrage ──────────────────────
//
// Befund vom 02.10.2026, gegen die Produktion gemessen (v1.35.76, curl, Skript- und Style-Bloecke
// nicht-gierig entfernt): sechs Vertikalen-Hubs trugen NULL Messwerte im ausgelieferten HTML.
//
//   /de/heat-stress   0 · /de/uv-index 0 · /de/solar-weather 0
//   /de/fire-weather  0 · /de/farming-weather 0 · /de/surf-weather 0
//
// Die 24 Ortslinks waren da (ViewExplore liefert sie serverseitig) — aber nur Namen. Die Seite
// sagte, was auf der UNTERSEITE steht, und zeigte nichts davon. Die Unterseiten dagegen tragen die
// Werte laengst: /de/solar-weather/germany/marburg-an-der-lahn 46 Messwerte, /de/farming-weather/…
// 50, /de/fire-weather/… 29. Es fehlte nicht die Quelle, es fehlte die Zeile auf der Uebersicht.
//
// WARUM EIN MODUL UND NICHT DIE VORHANDENEN ABRUFE: die Ortsseite holt ihre Werte je Ort
// (getSolarCached, getFireDirect, getFarmingDirect — Stundenreihen ueber sieben Tage). Fuer 24
// Orte auf einem Hub waeren das 24 Anfragen je Zwischenspeicher-Fenster, und bei acht Hubs in 34
// Sprachen ist das die Groessenordnung, an der Open-Meteo drosselt ([[openmeteo-load]]). Die
// Mehrpunkt-Form der Schnittstelle (komma-getrennte latitude/longitude, Antwort als Array) macht
// daraus EINE Anfrage je Hub — und weil ihr Schluessel die Koordinaten plus die Felder sind,
// teilen sich alle 34 Sprachfassungen denselben Abruf. Dieselbe Rechnung, die
// seo/collection-live.ts fuer die Sammel-Hubs schon macht.
//
// WARUM DIE SCHWELLEN NICHT HIER STEHEN: ein Hub, der anders einstuft als die Seite dahinter, ist
// schlimmer als ein Hub ohne Wert. Die Bandgrenzen kommen deshalb aus denselben Funktionen, die
// die Ortsseiten benutzen — heatStressLevel (heatstress-server), uvBand (units), fireTodayFromDaily
// (fire-server), sprayWindowOf (farming-server), dailyYieldFromGhiSumMj (solar). Hier steht nur
// die Verdrahtung und die Formatierung.
//
// KEIN ERFUNDENER WERT UND KEIN PLATZHALTER: wo ein Abruf nichts liefert, ist `value` null, und
// die Zeile wird OHNE Wert ausgegeben — nicht mit Strich und nicht mit Null.
import { getBriefsSparse, getMarineSparse, getPointsSparse } from "@/lib/forecast-server";
import { heatStressLevel } from "@/lib/heatstress-server";
import { fireTodayFromDaily } from "@/lib/fire-server";
import { sprayWindowOf } from "@/lib/farming-server";
import { dailyYieldFromGhiSumMj } from "@/lib/solar";
import { fmtNum, fmtPercent, fmtTemp, speedUnit, uvBand } from "@/lib/units";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { hubMetricLabel } from "@/lib/seo/hub-metric-label";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import type { HubMetricView } from "@/lib/seo/hub-metric-views";

export type { HubMetricView };
export { HUB_METRIC_VIEWS, hasHubMetric } from "@/lib/seo/hub-metric-views";

export interface HubMetricRow {
  /** Die EINE Zahl, die den Hub ausmacht, fertig formatiert MIT Einheit. `null` ohne Messung. */
  value: string | null;
  /** Das Bandwort dazu („hoch", „sehr hoch", „gut") — in der Sprache der Seite. */
  band: string | null;
  /** Die Treiber dahinter, fertig formatiert, als zweite kleinere Zeile. `null`, wo keiner misst. */
  detail: string | null;
}

export interface HubMetricSet {
  /** Was in der Wertespalte steht. Geht in die Ueberschrift und als sr-only-Wort an jede Zeile —
   *  „34°" neben einem Ortsnamen ist fuer einen Screenreader sonst eine Zahl ohne Gegenstand. */
  label: string;
  /** Index-gleich zur Eingabe. */
  rows: HubMetricRow[];
}

const EMPTY: HubMetricRow = { value: null, band: null, detail: null };
const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const num = (o: Record<string, unknown> | undefined, k: string): number | null =>
  o && fin(o[k]) ? (o[k] as number) : null;
/** Erster Eintrag einer Tagesreihe (forecast_days=1 → genau einer). */
const day0 = (o: Record<string, unknown> | undefined, k: string): number | null => {
  const a = o?.[k];
  return Array.isArray(a) && fin(a[0]) ? (a[0] as number) : null;
};
const list = (o: Record<string, unknown> | undefined, k: string): Array<number | null> =>
  Array.isArray(o?.[k]) ? (o![k] as Array<number | null>) : [];

type Pt = { lat: number; lon: number };

/**
 * Die Kennzahl je Ort fuer `view`, in der Sprache der Seite.
 *
 * EIN Netzabruf fuer die ganze Liste (zwei bei /surf-weather: Meer und Luft, nebeneinander statt
 * nacheinander — zwei Fremdaufrufe hintereinander verdoppeln die Zeit bis zum ersten Byte einer
 * Seite, die vorher gar keine Werte hatte).
 *
 * Wirft NIE. Die Seite trug bis heute ueberhaupt keine Werte; sie darf an ihnen nicht sterben.
 */
export async function hubMetrics(view: HubMetricView, points: Pt[], lang: PageLang): Promise<HubMetricSet> {
  const tag = BCP47[lang];
  const n1 = (v: number) => fmtNum(v, tag, { maximumFractionDigits: 1 });
  const n0 = (v: number) => fmtNum(v, tag, { maximumFractionDigits: 0 });
  const blank = (label: string): HubMetricSet => ({ label, rows: points.map(() => EMPTY) });

  try {
    if (view === "heatstress") {
      // apparent_temperature steht schon im gebuendelten Kurzabruf — kein eigener noetig.
      const label = hubMetricLabel(view, lang);
      const briefs = await getBriefsSparse(points);
      return {
        label,
        rows: points.map((_, i) => {
          const b = briefs[i];
          if (!b || !fin(b.apparentTemperature)) return EMPTY;
          // Ohne Feuchtkugeltemperatur: heatStressLevel stuft dann nach der Gefuehlten ein
          // (27/32/38/41 °C) — derselbe Rueckfall, den die Ortsseite fuer ihre Tageszeile nimmt.
          const level = heatStressLevel(null, b.apparentTemperature);
          return {
            value: fmtTemp(b.apparentTemperature, "metric", true, tag),
            // ERST AB STUFE 1. `heatstress.level.0` ist „Kein" / „None" — ein Wert, der in einem
            // beschrifteten Feld steht („Hitzestress-Grad: Kein"), nicht allein hinter einer Zahl.
            // Gerendert als „Madrid · 13° · Kein" fehlt ihm das Bezugswort, und in einer Sprache
            // mit Genus ist „Kein" ohne Substantiv schlicht kein Satzteil. Bei Stufe 0 gibt es
            // ausserdem nichts zu melden: die Zahl sagt bereits alles.
            band: level > 0 ? ps(lang, `heatstress.level.${level}`) : null,
            detail: fin(b.humidity) ? `${ps(lang, "fire.humidity")} ${fmtPercent(b.humidity, tag)}` : null,
          };
        }),
      };
    }

    if (view === "uv") {
      // uv_index_max steht ebenfalls schon im Kurzabruf (BRIEF_DAILY_VARS).
      const label = hubMetricLabel(view, lang);
      const briefs = await getBriefsSparse(points);
      return {
        label,
        rows: points.map((_, i) => {
          const b = briefs[i];
          if (!b || !fin(b.uvIndexMax)) return EMPTY;
          return {
            // Der UV-Index ist einheitenlos — die Beschriftung oben nennt ihn, deshalb steht hier
            // nur die Zahl, nicht „UV 7" (das waere die Beschriftung zweimal).
            value: n0(b.uvIndexMax),
            band: uvBand(b.uvIndexMax, lang).label,
            // Die beiden Groessen, die neben dem UV-Wert zaehlen: die Bewoelkung drueckt ihn (sie
            // steht auf der Ortsseite neben der UV-Kurve), und die Tageshoechsttemperatur ist das
            // Zweite, was jemand nachsieht, der wissen will, wie die Sonne heute steht.
            detail: [
              fin(b.cloudCover) ? `${tstr(lang, "m.cloud")} ${fmtPercent(b.cloudCover, tag)}` : null,
              fin(b.tempMax) ? `${tstr(lang, "chart.high")} ${fmtTemp(b.tempMax, "metric", true, tag)}` : null,
            ]
              .filter(Boolean)
              .join(" · ") || null,
          };
        }),
      };
    }

    if (view === "solar") {
      const label = hubMetricLabel(view, lang);
      const raw = await getPointsSparse<{ daily?: Record<string, unknown> }>(
        points,
        "daily=shortwave_radiation_sum,sunshine_duration&timezone=auto&forecast_days=1",
      );
      return {
        label,
        rows: points.map((_, i) => {
          const d = raw[i]?.daily;
          const y = dailyYieldFromGhiSumMj(day0(d, "shortwave_radiation_sum"));
          if (y == null) return EMPTY;
          const sun = day0(d, "sunshine_duration");
          return {
            value: `${n1(y)} kWh/kWp`,
            band: null,
            detail: sun != null ? `${ps(lang, "solar.sunshine")} ${n1(sun / 3600)} h` : null,
          };
        }),
      };
    }

    if (view === "fire") {
      const label = hubMetricLabel(view, lang);
      const raw = await getPointsSparse<{ current?: Record<string, unknown>; daily?: Record<string, unknown> }>(
        points,
        "current=temperature_2m&daily=temperature_2m_max,relative_humidity_2m_min,wind_speed_10m_max,precipitation_sum" +
          "&past_days=10&forecast_days=1&timezone=auto",
      );
      return {
        label,
        rows: points.map((_, i) => {
          const el = raw[i];
          const d = el?.daily;
          const dates = (Array.isArray(d?.time) ? (d!.time as string[]) : []).filter((t) => typeof t === "string");
          const today = typeof el?.current?.time === "string" ? (el!.current!.time as string) : undefined;
          const t = fireTodayFromDaily(
            dates,
            list(d, "temperature_2m_max"),
            list(d, "relative_humidity_2m_min"),
            list(d, "wind_speed_10m_max"),
            list(d, "precipitation_sum"),
            today,
          );
          if (!t) return EMPTY;
          return {
            // Einheitenlos wie der UV-Index: 0–100, die Beschriftung nennt ihn.
            value: n0(t.score),
            band: ps(lang, `fire.danger.${t.danger}`),
            // Die zwei Treiber, aus denen der Wert kommt — dieselben, die die Ortsseite je Tag
            // auflistet. Ohne sie ist „72" eine Zahl, die man nicht nachrechnen kann.
            detail: [
              t.rhMinPct != null ? `${ps(lang, "fire.humidity")} ${fmtPercent(t.rhMinPct, tag)}` : null,
              t.windMaxKmh != null ? `${ps(lang, "fire.wind")} ${n0(t.windMaxKmh)} ${speedUnit("metric", lang)}` : null,
            ]
              .filter(Boolean)
              .join(" · ") || null,
          };
        }),
      };
    }

    if (view === "farming") {
      const label = hubMetricLabel(view, lang);
      const raw = await getPointsSparse<{ current?: Record<string, unknown>; daily?: Record<string, unknown> }>(
        points,
        "current=soil_temperature_0cm,wind_speed_10m&daily=precipitation_sum,et0_fao_evapotranspiration" +
          "&timezone=auto&forecast_days=1",
      );
      return {
        label,
        rows: points.map((_, i) => {
          const el = raw[i];
          const soil = num(el?.current, "soil_temperature_0cm");
          if (soil == null) return EMPTY;
          const spray = sprayWindowOf(num(el?.current, "wind_speed_10m"), day0(el?.daily, "precipitation_sum"));
          const et0 = day0(el?.daily, "et0_fao_evapotranspiration");
          return {
            value: fmtTemp(soil, "metric", true, tag),
            // „gut / grenzwertig / schlecht" — das Fenster, nach dem die Ortsseite ihren
            // Spritzhinweis formuliert. Ohne Wind UND Regen bleibt es leer, statt zu raten.
            band: spray ? ps(lang, `farming.spray.${spray}`) : null,
            detail: et0 != null ? `${ps(lang, "farming.et0Short")} ${n1(et0)} mm` : null,
          };
        }),
      };
    }

    // surf
    const label = hubMetricLabel(view, lang);
    const [marine, briefs] = await Promise.all([
      getMarineSparse(points),
      getBriefsSparse(points).catch(() => [] as Awaited<ReturnType<typeof getBriefsSparse>>),
    ]);
    return {
      label,
      rows: points.map((_, i) => {
        const m = marine[i];
        if (!m || !fin(m.waveHeight)) return EMPTY;
        const period = fin(m.wavePeriod) ? m.wavePeriod : null;
        const water = fin(m.waterTemp) ? m.waterTemp : null;
        const wind = briefs[i]?.windSpeed;
        return {
          value: `${n1(m.waveHeight)} m`,
          // Die Periode ist kein Band, sie ist die zweite Haelfte der Angabe: 2,4 m bei 12 s ist
          // eine Duenung, 2,4 m bei 5 s ist Kabbelwasser. Deshalb steht sie direkt daneben.
          band: period != null ? `${n0(period)} s` : null,
          detail: [
            water != null ? `${ps(lang, "surf.waterTemp")} ${fmtTemp(water, "metric", true, tag)}` : null,
            fin(wind) ? `${ps(lang, "mountain.wind")} ${n0(wind)} ${speedUnit("metric", lang)}` : null,
          ]
            .filter(Boolean)
            .join(" · ") || null,
        };
      }),
    };
  } catch {
    // Eine tote Quelle darf die Seite nicht mitnehmen: der Block zeigt dann seine Namen ohne
    // Werte, und das ist genau der Zustand von vorher — kein neuer Schaden.
    return blank("");
  }
}
