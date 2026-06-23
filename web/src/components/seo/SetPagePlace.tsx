"use client";

import { useEffect } from "react";
import { pagePlaceStore } from "@/lib/page-place";

/**
 * Tells the header which place this SEO page is about, so a deep-link/Google
 * arrival shows the page's city + flag in the top bar instead of the visitor's
 * geolocated home. Clears on unmount.
 */
export function SetPagePlace({ name, countryCode, admin1 }: { name: string; countryCode: string; admin1?: string }) {
  useEffect(() => {
    pagePlaceStore.set({ name, countryCode, admin1 });
    return () => pagePlaceStore.set(null);
  }, [name, countryCode, admin1]);
  return null;
}
