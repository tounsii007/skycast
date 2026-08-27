import "server-only";
// The one thing a region sub-hub can say about its own list without fetching anything.
//
// Two of the region-hub FAQ answers appeal to LATITUDE by name — the beach hub's "when is the
// water warm enough?" and the ski hub's "when does the season run?" — and neither gave the
// region's. The entity lists have carried every coordinate all along; nobody took the minimum and
// the maximum.
//
// Formatted HERE rather than in the hubs because the hubs are client components and
// `localizedLatitude` pulls the 34-language climate-prose module in behind it — the same weight
// the comparison view spent a campaign getting out of its client bundle.
import { localizedLatitude } from "./city-page-locales";
import type { PageLang } from "./i18n-seo";

/** The list's two ends, already formatted for `lang`, or null when the span says nothing. */
export interface LatSpan {
  south: string;
  north: string;
}

/** Minimum degrees of latitude before "the two ends behave differently" is a fact rather than
 *  arithmetic. Below this, a Malta or a Cyprus hub would get a confident sentence about a coast
 *  you can drive across in an hour. */
const LAT_SPAN_MIN = 2;

export function latSpanOf(entities: ReadonlyArray<{ lat: number }>, lang: PageLang): LatSpan | null {
  const lats = entities.map((e) => e.lat).filter((v) => Number.isFinite(v));
  if (lats.length < 2) return null;
  const south = Math.min(...lats);
  const north = Math.max(...lats);
  return north - south >= LAT_SPAN_MIN
    ? { south: localizedLatitude(lang, south), north: localizedLatitude(lang, north) }
    : null;
}
