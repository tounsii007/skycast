import { inRegion } from "@/lib/travel";

// A dezent per-continent accent hue so grouped country cards feel alive and differ at a
// glance instead of reading as identical panels. Ordered so overlapping regions (e.g. the
// Arab world spanning Asia + Africa) resolve to a single, stable colour. Client-safe.
export function continentAccent(cc: string): string {
  if (inRegion(cc, "europe")) return "#4aa3ff";
  if (inRegion(cc, "americas")) return "#5ad1b3";
  if (inRegion(cc, "oceania")) return "#56b4e9";
  if (inRegion(cc, "arab")) return "#e0a83a";
  if (inRegion(cc, "asia")) return "#9a7bff";
  if (inRegion(cc, "africa")) return "#ff8f6b";
  return "#4aa3ff";
}
