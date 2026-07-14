// Forecast data provenance — a truthful, structured record of WHERE a forecast came from
// (providers, models, run time, data age, horizon, fallback) for the E-E-A-T "data source"
// line and the safety separation between an official warning and a model-derived assessment.
// Pure: it only describes what it's given; it never invents a source. Numbers/labels here are
// safe to render or to feed a Dataset/`provenance` note.

export interface ForecastProvenanceInput {
  providers: string[]; // e.g. ["Open-Meteo"] or ["Open-Meteo", "MET Norway"]
  models: string[]; // e.g. ["ICON", "GFS", "ECMWF"] — empty for single-model / fallback
  fetchedAt: string; // ISO timestamp of the render/fetch
  forecastHorizonHours?: number;
  historicalSource?: string; // e.g. "ERA5 reanalysis"
  fallbackUsed?: boolean;
  fallbackReason?: string;
}

export interface ForecastProvenance {
  providers: string[];
  models: string[];
  fetchedAt: string;
  /** Whole minutes since fetchedAt at `now` (data age). Null if fetchedAt is unparseable. */
  dataAgeMinutes: number | null;
  forecastHorizonHours: number | null;
  historicalSource: string | null;
  fallbackUsed: boolean;
  fallbackReason: string | null;
  /** True when we have ≥2 models (a real multi-model blend was used). */
  multiModel: boolean;
}

/** Build a provenance record. `now` defaults are NOT taken here (pure) — the caller passes
 *  the current time so this stays deterministic + testable. */
export function buildProvenance(input: ForecastProvenanceInput, now: Date): ForecastProvenance {
  const fetched = Date.parse(input.fetchedAt);
  const ageMin = Number.isFinite(fetched) ? Math.max(0, Math.round((now.getTime() - fetched) / 60000)) : null;
  return {
    providers: input.providers.filter(Boolean),
    models: input.models.filter(Boolean),
    fetchedAt: input.fetchedAt,
    dataAgeMinutes: ageMin,
    forecastHorizonHours: input.forecastHorizonHours ?? null,
    historicalSource: input.historicalSource ?? null,
    fallbackUsed: input.fallbackUsed ?? false,
    fallbackReason: input.fallbackUsed ? input.fallbackReason ?? null : null,
    multiModel: input.models.filter(Boolean).length >= 2,
  };
}

/** Localized-ish (en/de) one-line source note. Kept minimal; the full localized copy already
 *  lives in city-page-locales provenanceText — this is for surfaces that lack it. */
export function provenanceLine(p: ForecastProvenance, lang: string): string {
  const models = p.models.length ? p.models.join(", ") : lang === "de" ? "Einzelmodell" : "single model";
  const age = p.dataAgeMinutes != null ? (lang === "de" ? `, aktualisiert vor ${p.dataAgeMinutes} Min.` : `, updated ${p.dataAgeMinutes} min ago`) : "";
  const providers = p.providers.join(" / ");
  return lang === "de"
    ? `Quelle: ${providers} · Modelle: ${models}${age}`
    : `Source: ${providers} · Models: ${models}${age}`;
}

/** Safety disclaimer separating a Weathervio model assessment from an official warning. */
export function modelAssessmentDisclaimer(lang: string): string {
  return lang === "de"
    ? "Diese Einschätzung basiert auf Wettermodellen und ersetzt keine amtliche Warnung."
    : "This assessment is based on weather models and does not replace an official warning.";
}
