"use client";
import { useEffect } from "react";
import { useSettings, type ActiveLocation } from "./Settings";

// Rendered on the dashboard (home city) and on city pages (the viewed city). Persists
// that city as the "active location" so sub-views (Pollen, Air quality, …) follow it.
export function SetActiveLocation(loc: ActiveLocation) {
  const { setLocation } = useSettings();
  useEffect(() => {
    setLocation(loc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.lat, loc.lon, loc.name]);
  return null;
}
