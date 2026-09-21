"use client";

import { useEffect } from "react";
import { pagePlaceStore } from "@/lib/page-place";

/**
 * Tells the shell which place this SEO page is about, so a deep-link/Google arrival shows the
 * page's city + flag in the top bar instead of the visitor's geolocated home — and, when the
 * page also passes its current `weatherCode`/`isDay`, so the animated background + menu accent
 * follow the VIEWED location's weather. Clears on unmount.
 */
export function SetPagePlace({
  name,
  countryCode,
  admin1,
  weatherCode,
  isDay,
  isCountry,
}: {
  name: string;
  countryCode: string;
  admin1?: string;
  weatherCode?: number;
  isDay?: boolean;
  isCountry?: boolean;
}) {
  useEffect(() => {
    pagePlaceStore.set({ name, countryCode, admin1, weatherCode, isDay, isCountry });
    return () => pagePlaceStore.set(null);
  }, [name, countryCode, admin1, weatherCode, isDay, isCountry]);
  return null;
}
