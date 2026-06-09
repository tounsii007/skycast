"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useForecast } from "./hooks";
import { useLocation } from "./location-context";
import { applyWeatherPreview, EMPTY_PREVIEW, type PreviewParams } from "./weather-preview";
import type { Forecast } from "./types";

interface ForecastState {
  forecast: Forecast | null;
  loading: boolean;
  error: string | null;
}

const Ctx = createContext<ForecastState | null>(null);

/** Read the `?wx=…&night=…&temp=…` preview override once, on the client only. */
function readPreview(): PreviewParams {
  if (typeof window === "undefined") return EMPTY_PREVIEW;
  const p = new URLSearchParams(window.location.search);
  return { wx: p.get("wx"), night: p.get("night"), temp: p.get("temp") };
}

export function ForecastProvider({ children }: { children: ReactNode }) {
  const { place } = useLocation();
  const state = useForecast(place.latitude, place.longitude);
  // Demo/QA preview override — a no-op unless a `?wx=` param is present, so real
  // forecasts are untouched. Read once; the initial (loading) render is param-
  // independent, so there is no hydration mismatch.
  const [preview] = useState<PreviewParams>(readPreview);
  const forecast = useMemo(
    () => applyWeatherPreview(state.data, preview),
    [state.data, preview],
  );

  return (
    <Ctx.Provider value={{ forecast, loading: state.loading, error: state.error }}>
      {children}
    </Ctx.Provider>
  );
}

export function useForecastData(): ForecastState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useForecastData must be used within ForecastProvider");
  return ctx;
}
