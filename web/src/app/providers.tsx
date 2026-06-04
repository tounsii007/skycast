"use client";

import type { ReactNode } from "react";
import { LocaleProvider } from "@/lib/i18n";
import { LocationProvider } from "@/lib/location-context";
import { ForecastProvider } from "@/lib/forecast-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <LocationProvider>
        <ForecastProvider>{children}</ForecastProvider>
      </LocationProvider>
    </LocaleProvider>
  );
}
