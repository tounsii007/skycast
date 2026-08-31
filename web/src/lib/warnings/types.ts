// Shared contract for OFFICIAL severe-weather warning SOURCES. Each source is an
// async adapter (country → upstream feed → normalized Warn[]) that the /api/warnings
// route dispatches by country code. Every adapter MUST degrade to [] (never throw)
// on any upstream failure — this route is safety-relevant and brokers untrusted feeds.
import type { Severity } from "../alerts";
import { classifyWarnKind, type WarnKind } from "../warn-i18n";

export type { Severity, WarnKind };
export { classifyWarnKind };

/** Normalized warning the route returns (mirrors WeatherAlert + official-source tags). */
export interface Warn {
  id: string;
  severity: Severity;
  icon: string;
  title: string;
  detail: string;
  /** Name der AMTLICHEN Stelle, die gewarnt hat („DWD", „Meteoalarm", „NWS"). Leer, wenn
   *  die Warnung nicht von einer Behörde kommt — dann steht auch kein Herkunfts-Abzeichen
   *  in der Oberfläche. Bis v1.24.20 trug die abgeleitete Warnung hier „weathervio-backend",
   *  also eine interne Kennung, und die stand sichtbar als Abzeichen in der Karte. */
  source: string;
  kind: WarnKind;
  area: string;
  /** Aus der Vorhersage BERECHNET, nicht von einer Behörde gemeldet. Trägt kein
   *  Herkunfts-Abzeichen und verliert bei gleicher Warnart gegen eine amtliche Warnung
   *  und gegen die im Browser berechnete Fassung (die ist übersetzt und einheitenrichtig). */
  derived?: boolean;
}

/** Everything an adapter needs to resolve warnings for one place. */
export interface WarnCtx {
  lat: number;
  lon: number;
  /** Upper-cased ISO country code. */
  country: string;
  /** Place (city) name — used by name-matching sources (Meteoalarm). */
  name: string;
  /** admin1 (region/state/prefecture) name — used for region routing/matching. */
  admin1: string;
  signal?: AbortSignal;
}

export const SEV_RANK: Record<Severity, number> = { warning: 3, watch: 2, advisory: 1 };

/** Emoji for a warning, chosen from its English event/title text. */
export function iconFor(s: string): string {
  const t = s.toLowerCase();
  if (/thunder|storm|lightning/.test(t)) return "⛈️";
  if (/wind|gale|gust/.test(t)) return "🌬️";
  if (/snow|ice|icy|freez|frost/.test(t)) return "❄️";
  if (/fog|mist/.test(t)) return "🌫️";
  if (/heat|high.?temp|hot|extreme.?high/.test(t)) return "🥵";
  if (/cold|low.?temp|extreme.?low/.test(t)) return "🥶";
  if (/flood/.test(t)) return "🌊";
  if (/coast|wave|surf|sea|tsunami/.test(t)) return "🌊";
  if (/fire/.test(t)) return "🔥";
  if (/avalanche/.test(t)) return "🏔️";
  if (/rain|precip|shower/.test(t)) return "🌧️";
  return "⚠️";
}

/** MeteoAlarm-style colour level in a title → severity tier (red/orange/yellow). */
export const sevFromColor = (title: string): Severity | null =>
  /\bred\b/i.test(title) ? "warning"
    : /\borange\b/i.test(title) ? "watch"
      : /\byellow\b/i.test(title) ? "advisory"
        : null;

/** CAP severity word → severity tier (Extreme/Severe→warning, Moderate→watch, else advisory). */
export const sevFromWord = (s: string): Severity => {
  const t = (s || "").toLowerCase();
  if (t === "extreme" || t === "severe") return "warning";
  if (t === "moderate") return "watch";
  return "advisory";
};

/** Sort by severity (desc) and cap the list — a shared CWE-770 unbounded-output guard
 *  so no single feed can return an unbounded number of alerts. */
export function finalize(warns: Warn[], cap = 6): Warn[] {
  // Copy before sorting: `Array.sort` reorders in place, so sorting `warns` directly
  // would mutate the caller's array (a subtle side effect when a source's list is reused).
  return [...warns].sort((a, b) => SEV_RANK[b.severity] - SEV_RANK[a.severity]).slice(0, cap);
}
