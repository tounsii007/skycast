"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useForecast } from "./hooks";
import { useLocation } from "./location-context";
import type { Forecast } from "./types";

interface ForecastState {
  forecast: Forecast | null;
  loading: boolean;
  error: string | null;
}

const Ctx = createContext<ForecastState | null>(null);

export function ForecastProvider({ children }: { children: ReactNode }) {
  const { place } = useLocation();
  const state = useForecast(place.latitude, place.longitude);
  return (
    <Ctx.Provider
      value={{ forecast: state.data, loading: state.loading, error: state.error }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useForecastData(): ForecastState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useForecastData must be used within ForecastProvider");
  return ctx;
}
