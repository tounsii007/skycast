"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "framer-motion";
import { LocaleProvider } from "@/lib/i18n";
import { LocationProvider } from "@/lib/location-context";
import { ForecastProvider } from "@/lib/forecast-context";
import { ThemeProvider } from "@/lib/theme-context";
import { LegacyWeatherRequestsProvider } from "@/lib/legacy-weather-requests";

// LazyMotion: the animation feature bundle (domMax — incl. layout + drag, used by
// Sidebar/AppShell/WeatherMap) is loaded DYNAMICALLY, so it leaves the critical
// first-load JS and arrives after the initial paint. Every animated component now uses
// the lightweight `m` (not the full `motion`); `strict` enforces that so the heavy
// bundle can never re-enter the critical path. framer-motion's official LCP/TBT
// pattern — animations are unchanged.
const loadMotionFeatures = () => import("framer-motion").then((mod) => mod.domMax);

export function Providers({ children, controlledWeather = false }: { children: ReactNode; controlledWeather?: boolean }) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <ThemeProvider>
        <LocaleProvider>
          <LegacyWeatherRequestsProvider enabled={!controlledWeather}>
            <LocationProvider primeLegacyWeather={!controlledWeather}>
              <ForecastProvider enabled={!controlledWeather}>{children}</ForecastProvider>
            </LocationProvider>
          </LegacyWeatherRequestsProvider>
        </LocaleProvider>
      </ThemeProvider>
    </LazyMotion>
  );
}
