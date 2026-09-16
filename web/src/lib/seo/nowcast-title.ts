// The rain-nowcast city page may only PROMISE a rain radar ("Regenradar Berlin", "Rain Radar
// Chicago") where it actually shows one — i.e. where a licence-safe national radar covers the city
// (lib/radar/coverage.ts). Everywhere else the page keeps its previous, reviewed nowcast wording
// (`…_noradar` keys — the suffix form the title clamp recognises — restored byte-exact from before the radar retitle).
//
// The breadcrumb / chip label `nowcast.breadcrumb` stays the neutral nowcast label for every city:
// city-vertical-links renders it without knowing the city's radar coverage.
import { radarProviderFor } from "@/lib/radar/coverage";
import type { RadarProvider } from "@/lib/radar/providers";
import { ps } from "@/lib/seo/i18n-seo-pages";
import type { PageLang } from "@/lib/seo/i18n-seo";

export type NowcastTitleField = "metaTitle" | "metaDesc" | "h1";

export function nowcastRadarProvider(city: { lat: number; lon: number; countryCode?: string | null }): RadarProvider | null {
  return radarProviderFor(city.lat, city.lon, city.countryCode);
}

export function nowcastTitleKey(field: NowcastTitleField, hasRadar: boolean): string {
  return hasRadar ? `nowcast.${field}` : `nowcast.${field}_noradar`;
}

/** ps() for a title field, switched on radar coverage. */
export function nowcastTitle(
  lang: PageLang,
  field: NowcastTitleField,
  hasRadar: boolean,
  vars: Record<string, string | number>,
): string {
  return ps(lang, nowcastTitleKey(field, hasRadar), vars);
}
