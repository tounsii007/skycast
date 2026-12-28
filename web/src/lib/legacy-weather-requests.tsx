"use client";

import { createContext, useContext, type ReactNode } from "react";

const LegacyWeatherRequests = createContext(true);

export function LegacyWeatherRequestsProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <LegacyWeatherRequests.Provider value={enabled}>{children}</LegacyWeatherRequests.Provider>;
}

export function useLegacyWeatherRequests(): boolean {
  return useContext(LegacyWeatherRequests);
}
