import type { ActiveLocation } from "@/components/providers/Settings";

// Append the active location to a nav href so server sub-pages render that city's data.
// Section pages read ?lat/&lon/&name/&cc (see resolvePage); city pages/overview ignore it.
export function withLoc(href: string, loc: ActiveLocation | null): string {
  if (!loc) return href;
  const q = new URLSearchParams();
  q.set("lat", String(loc.lat));
  q.set("lon", String(loc.lon));
  q.set("name", loc.name);
  if (loc.cc) q.set("cc", loc.cc);
  return `${href}?${q.toString()}`;
}

// Section slugs that are city-specific (should carry the active location). The overview
// and the locations manager stay location-agnostic.
export const CITY_AWARE = new Set([
  "stundenwetter", "14-tage-wetter", "wetterkarten", "regenradar", "luftqualitaet",
  "pollenflug", "unwetterwarnungen", "sonne-mond", "reise", "widgets",
]);
