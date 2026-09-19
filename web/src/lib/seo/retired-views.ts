import type { Metadata } from "next";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

/**
 * Views taken OUT of the search surface on 16.09.2026 — out of the index, out of the sitemap and out
 * of every crawlable internal link. The pages themselves stay: a visitor who reaches one (menu,
 * bookmark, "my place" button) still gets the full view.
 *
 * WHY. Since 25.08.2026 the property's average position fell from ~14 to 60–75 and Googlebot's crawl
 * from 6–16k to ~1.3k pages a day. The sitemap advertised 346k URLs with 3.4 million hreflang
 * alternates; Google had 391,273 of them under "Discovered – currently not indexed". GSC over the
 * site's whole life (06.08.–14.09.2026), per family, with the sitemap URLs each one cost:
 *
 *   /wind-energy/…            12,061 URLs    0 clicks      1 impression
 *   /soaring-weather/…         1,971 URLs    0 clicks      8 impressions
 *   /forecast-confidence/…     1,971 URLs    0 clicks      9 impressions
 *   /air-quality-history/…     1,971 URLs    0 clicks      0 impressions
 *   /mountain-weather/…       12,061 URLs    1 click     276 impressions
 *
 * against e.g. /fire-weather (12,061 URLs, 60 clicks) or /rain-nowcast (12,061 URLs, 37 clicks).
 * Tens of thousands of template pages nobody searches for are exactly what Google's site-level
 * quality signal discounts, and every fetch of one is a fetch the pages that do rank did not get.
 *
 * Operator decision 16.09.2026 ("Tote Familien raus"). To bring a view back, remove it here — the
 * robots gate, the sitemap and the link builders all read this one set.
 */
/*
 * AM 19.09.2026 DAZUGEKOMMEN, auf Betreiberentscheidung („variants und /climate/*​/future:
 * noindex, follow, raus aus der Sitemap"): die vier Varianten-Familien je Stadt.
 *
 *   /outdoor-weather/<land>/<ort>       13.238 URLs
 *   /faq/<land>/<ort>                   13.238
 *   /weather-history/<land>/<ort>       13.238
 *   /long-range-forecast/<land>/<ort>   13.238
 *
 * Es sind vier weitere Vorlagenseiten hinter einer Vorhersage, bei der die Suche ohnehin selten
 * ankommt — dieselbe Begruendung wie bei den fuenf Familien darueber, und dieselbe Folge: die
 * Seiten bleiben erreichbar, wer sie oeffnet bekommt sie vollstaendig.
 *
 * NICHT hier, obwohl sie auch aus der Sitemap fliegen: /uv-index, /solar-weather, /heat-stress,
 * /fire-weather, /farming-weather, /rain-nowcast, /air-quality und /surf-weather. Die bleiben
 * INDEXIERBAR und verlinkt — sie werden nur nicht mehr beworben. Der Unterschied ist der ganze
 * Punkt, und er steht in lib/seo/search-surface.ts.
 */
export const RETIRED_VIEWS = new Set([
  "windenergy", "soaring", "confidence", "air-history", "mountain",
  "outdoor", "faq", "history", "longrange",
]);

/** URL segment → view key, for the callers that only know the path. */
export const RETIRED_SEGMENTS: Record<string, string> = {
  "wind-energy": "windenergy",
  "soaring-weather": "soaring",
  "forecast-confidence": "confidence",
  "air-quality-history": "air-history",
  "mountain-weather": "mountain",
  "outdoor-weather": "outdoor",
  faq: "faq",
  "weather-history": "history",
  "long-range-forecast": "longrange",
};

export function isRetiredView(view: string): boolean {
  return RETIRED_VIEWS.has(view);
}

/** True for any path under a retired view's segment, with or without a language prefix. */
export function isRetiredPath(path: string): boolean {
  const segs = path.split("/").filter(Boolean);
  // Gegen die LISTE der Sprachen, nicht gegen ein Muster. Seit „faq" ein Ruhestandssegment ist,
  // haette `[a-z]{2,3}` es fuer einen Sprachcode gehalten und /faq/china/shanghai als „china"
  // gelesen — die Familie waere durch das eigene Sieb gefallen.
  const first = segs.length > 1 && segs[0] && (SEO_LANGS as readonly string[]).includes(segs[0]) ? segs[1] : segs[0];
  return !!first && first in RETIRED_SEGMENTS;
}

export const RETIRED_ROBOTS: NonNullable<Metadata["robots"]> = { index: false, follow: true };

/**
 * Apply retirement to a page's finished metadata: noindex,follow and no hreflang cluster (an
 * alternate set on a noindex page is a crawl invitation for 34 more noindex URLs). The canonical
 * stays, so the URL still consolidates onto itself.
 */
export function retireMetadata(meta: Metadata): Metadata {
  const canonical = meta.alternates?.canonical;
  return { ...meta, robots: RETIRED_ROBOTS, alternates: canonical ? { canonical } : undefined };
}
