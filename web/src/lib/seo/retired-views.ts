import type { Metadata } from "next";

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
export const RETIRED_VIEWS = new Set(["windenergy", "soaring", "confidence", "air-history", "mountain"]);

/** URL segment → view key, for the callers that only know the path. */
export const RETIRED_SEGMENTS: Record<string, string> = {
  "wind-energy": "windenergy",
  "soaring-weather": "soaring",
  "forecast-confidence": "confidence",
  "air-quality-history": "air-history",
  "mountain-weather": "mountain",
};

export function isRetiredView(view: string): boolean {
  return RETIRED_VIEWS.has(view);
}

/** True for any path under a retired view's segment, with or without a language prefix. */
export function isRetiredPath(path: string): boolean {
  const segs = path.split("/").filter(Boolean);
  const first = segs[0] && /^[a-z]{2,3}(-[A-Z]{2})?$/.test(segs[0]) && segs.length > 1 ? segs[1] : segs[0];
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
