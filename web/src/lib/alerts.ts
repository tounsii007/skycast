import type { AirQuality, Forecast, UnitSystem } from "./types";
import { toSpeed, toTemp } from "./units";
import { weatherKind } from "./weather-codes";
import { ACCENTS } from "./colors";
import type { WarnKind } from "./warn-i18n";

export type Severity = "advisory" | "watch" | "warning";

export interface WeatherAlert {
  id: string;
  severity: Severity;
  icon: string;
  title: string;
  detail: string;
  /** Official-source tag (e.g. "Meteoalarm", "NWS"); absent for derived advisories. */
  source?: string;
  /** Aus der Vorhersage berechnet statt von einer Behörde gemeldet — siehe Warn.derived. */
  derived?: boolean;
  /** Classified awareness type (official warnings) so the title can be localized. */
  kind?: WarnKind;
  /** Proper-noun area the warning covers (kept verbatim, used as the localized detail). */
  area?: string;
}

const SEV_RANK: Record<Severity, number> = { warning: 3, watch: 2, advisory: 1 };

/* ─────────────────────── Eine Warnung, nicht zwei ────────────────────────────────
 *
 * Live gesehen am 31.08.2026 auf weathervio.com/de: die Gewitterlage stand ZWEIMAL in
 * derselben Karte — einmal als „Gewitter · Rot" mit englischem Text und dem Abzeichen
 * „WEATHERVIO-BACKEND", einmal als „Gewitterwarnung" auf Deutsch. Dieselbe Lage, aus
 * derselben Vorhersage, nur an zwei Stellen berechnet:
 *
 *   1. im Java-Backend (`/api/v1/alerts`), von dort über /api/warnings hereingereicht,
 *   2. hier im Browser über deriveAlerts().
 *
 * Zusammengeführt wurden sie nie: die Karte hängte die Listen bloss aneinander
 * (`[...official, ...deriveAlerts(...)]`). Der Abgleich in dispatch.ts prüft
 * abgeleitet gegen AMTLICH — nicht abgeleitet gegen abgeleitet, denn die zweite
 * Rechnung passiert erst im Browser.
 *
 * `mergeAlerts` führt sie an EINER Stelle zusammen: je Warnart bleibt genau ein
 * Eintrag. Die Rangfolge ist bewusst nicht „was zuerst kam":
 *
 *   1. AMTLICH schlägt alles. Eine Behörde weiss mehr als unsere Rechnung, und nur sie
 *      darf das Herkunfts-Abzeichen tragen.
 *   2. Sonst gewinnt die im BROWSER berechnete Fassung. Sie ist in alle Sprachen
 *      übersetzt und rechnet Einheiten um (mph/°F); die Backend-Fassung liefert
 *      englischen Text, weil localizeWarning ohne `area` auf das Original zurückfällt —
 *      genau das war im Screenshot zu sehen.
 *   3. Bei gleichem Rang die höhere Warnstufe.
 */

/** Warnart einer LOKAL berechneten Meldung. deriveAlerts vergibt stabile ids; nur über
 *  die lassen sich die beiden Welten vergleichen (amtliche Warnungen tragen `kind`). */
const DERIVED_KIND: Record<string, WarnKind> = {
  storm: "thunderstorm",
  flood: "flood",
  wind: "wind",
  heat: "heat",
  cold: "cold",
  // UV und Luftqualität haben keine Entsprechung in der amtlichen Systematik — sie
  // fallen auf "other" und bekommen deshalb unten ihren eigenen Schlüssel.
  uv: "other",
  air: "other",
};

const kindOf = (a: WeatherAlert): string =>
  a.kind && a.kind !== "other" ? a.kind : (DERIVED_KIND[a.id] === "other" ? `id:${a.id}` : DERIVED_KIND[a.id] ?? `id:${a.id}`);

/** Rang der Herkunft: amtlich (2) > im Browser berechnet (1) > vom Backend berechnet (0). */
const originRank = (a: WeatherAlert): number => (a.source ? 2 : a.derived ? 0 : 1);

/**
 * Amtliche und selbst berechnete Warnungen zu EINER Liste zusammenführen — je Warnart
 * genau ein Eintrag, absteigend nach Warnstufe sortiert.
 *
 * Rein und ohne Seiteneffekte (die Eingabelisten bleiben unangetastet), damit die
 * Ratsche in alerts-merge.test.ts sie direkt prüfen kann.
 */
export function mergeAlerts(official: WeatherAlert[], local: WeatherAlert[]): WeatherAlert[] {
  const best = new Map<string, WeatherAlert>();
  for (const a of [...official, ...local]) {
    const key = kindOf(a);
    const cur = best.get(key);
    if (!cur) {
      best.set(key, a);
      continue;
    }
    const better =
      originRank(a) - originRank(cur) || SEV_RANK[a.severity] - SEV_RANK[cur.severity];
    if (better > 0) best.set(key, a);
  }
  return [...best.values()].sort((x, y) => SEV_RANK[y.severity] - SEV_RANK[x.severity]);
}


export const severityColor: Record<Severity, string> = {
  warning: ACCENTS.bad,
  watch: ACCENTS.warn,
  advisory: ACCENTS.mod,
};

/** Fill {placeholder} tokens in an already-localized alert string. */
function fill(s: string, vars: Record<string, string | number>): string {
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

export function deriveAlerts(
  f: Forecast,
  air: AirQuality | null | undefined,
  // Injected localized lookup: the full-table tstr(lang, …) on the server, or the
  // per-locale seeded t() on the client. deriveAlerts no longer imports the ~1.6 MB
  // all-languages EXTRA table itself — importing it used to drag that whole table into
  // every client bundle that renders alerts (the homepage AlertsCard, severe/warnings views).
  t: (key: string) => string,
  units: UnitSystem = "metric",
): WeatherAlert[] {
  if (f.example) return [];
  const tr = (key: string, vars: Record<string, string | number> = {}) => fill(t(key), vars);
  const out: WeatherAlert[] = [];
  const now = new Date(f.current.time).getTime();
  // Imperial: convert the numbers AND swap the unit notation baked into the
  // localized alert strings (km/h → mph, °C → °F).
  const unitize = (s: string) =>
    units === "imperial" ? s.replace(/km\/h/g, "mph").replace(/°C/g, "°F") : s;

  const stormSoon = f.hourly.some((h) => {
    const t = new Date(h.time).getTime();
    return t >= now && t <= now + 12 * 3600_000 && weatherKind(h.weatherCode) === "thunder";
  });
  if (stormSoon) {
    out.push({
      id: "storm", severity: "warning", icon: "⛈️",
      title: tr("alert.storm.t"),
      detail: tr("alert.storm.d"),
    });
  }

  const today = f.daily[0];
  if (today && today.precipitationSum >= 25) {
    out.push({
      id: "flood", severity: "watch", icon: "🌊",
      title: tr("alert.flood.t"),
      detail: tr("alert.flood.d", { mm: today.precipitationSum.toFixed(0) }),
    });
  }

  // A "gust" alert must use a GUST figure, not the daily SUSTAINED-wind max (the
  // old today.windSpeedMax understated the hazard — real gusts run well above the
  // sustained mean). Fall back to the live current gust when the provider omits a
  // daily gust max (met.no → windGustsMax 0).
  const maxGust = Math.max(f.current.windGusts, today?.windGustsMax ?? 0);
  if (maxGust >= 60) {
    out.push({
      id: "wind", severity: maxGust >= 90 ? "warning" : "watch", icon: "💨",
      title: tr("alert.wind.t"),
      detail: unitize(tr("alert.wind.d", { gust: toSpeed(maxGust, units).toFixed(0) })),
    });
  }

  const hotDay = f.daily.slice(0, 3).find((d) => d.tempMax >= 35);
  if (hotDay) {
    out.push({
      id: "heat", severity: hotDay.tempMax >= 40 ? "warning" : "watch", icon: "🔥",
      title: tr("alert.heat.t"),
      detail: unitize(tr("alert.heat.d", { temp: toTemp(hotDay.tempMax, units).toFixed(0) })),
    });
  }

  const coldDay = f.daily.slice(0, 3).find((d) => d.tempMin <= -12);
  if (coldDay) {
    out.push({
      id: "cold", severity: "watch", icon: "🥶",
      title: tr("alert.cold.t"),
      detail: unitize(tr("alert.cold.d", { temp: toTemp(coldDay.tempMin, units).toFixed(0) })),
    });
  }

  if (f.current.uvIndex >= 8) {
    out.push({
      id: "uv", severity: "advisory", icon: "☀️",
      title: tr("alert.uv.t"),
      detail: tr("alert.uv.d", { uv: f.current.uvIndex.toFixed(0) }),
    });
  }

  if (air && air.aqi >= 150) {
    out.push({
      id: "air", severity: air.aqi >= 200 ? "warning" : "advisory", icon: "😷",
      title: tr("alert.air.t"),
      detail: tr("alert.air.d", { aqi: Math.round(air.aqi) }),
    });
  }

  return out.sort((a, b) => SEV_RANK[b.severity] - SEV_RANK[a.severity]);
}
