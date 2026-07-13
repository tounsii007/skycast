import { SITE_URL } from "@/lib/site";
import { seoDict, type PageLang } from "@/lib/seo/i18n-seo";
import { isForecastVariant, variantNavLabels } from "@/lib/seo/forecast-variant";

/** One social-card descriptor — assignable to Next's openGraph.images / twitter.images. */
export interface OgCardImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

/** Resolve the OG card's eyebrow (the small line above the city name), shared by the
 *  /og/city route and unit-testable in isolation:
 *   1. a localized forecast-variant window label when `v` is a real variant
 *      (tomorrow/weekend/14-days/hourly),
 *   2. else a caller-supplied FREE-TEXT eyebrow `e` (e.g. "Aviation", "FAQ") — this is why
 *      a non-variant `v` alone can't set the eyebrow; such pages must pass `e`,
 *   3. else the default "current conditions". */
export function ogEyebrow(v: string, e: string, lang: PageLang): string {
  if (v && isForecastVariant(v)) return variantNavLabels(lang)[v];
  if (e) return e;
  return seoDict(lang).currentConditions;
}

// Builds the absolute URL of the DYNAMIC per-city social card served by the
// /og/city route handler (app/og/city/route.ts). Kept free of next/og so SEO
// pages can import it without pulling the image runtime into their bundle. The
// city + country are passed as query params (public place names, no PII); `lang`
// selects the natively-reviewed label set and is omitted for the EN default.
export function ogCityImage(city: string, country: string, lang = "en", alt?: string, variant?: string, eyebrow?: string): OgCardImage[] {
  const p = new URLSearchParams({ c: city });
  if (country) p.set("co", country);
  if (lang && lang !== "en") p.set("lang", lang);
  // `v` = time-variant (tomorrow/weekend/14-days/hourly) → the OG card's eyebrow
  // shows that window instead of the generic "current conditions", so a shared
  // variant link previews as its own thing. NON-variant pages (airport, faq) must
  // use `eyebrow` (→ `e`) instead — a non-variant `v` is ignored by the renderer.
  if (variant) p.set("v", variant);
  if (eyebrow) p.set("e", eyebrow);
  // `alt` becomes og:image:alt / twitter:image:alt. Callers that have the page's already-
  // localized title pass it (fully localized, descriptive); otherwise fall back to an
  // English descriptor built from the place name.
  return [{ url: `${SITE_URL}/og/city?${p.toString()}`, width: 1200, height: 630, alt: alt ?? `${city} — weather forecast` }];
}
