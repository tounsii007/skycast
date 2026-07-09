import { SITE_URL } from "@/lib/site";

/** One social-card descriptor — assignable to Next's openGraph.images / twitter.images. */
export interface OgCardImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

// Builds the absolute URL of the DYNAMIC per-city social card served by the
// /og/city route handler (app/og/city/route.ts). Kept free of next/og so SEO
// pages can import it without pulling the image runtime into their bundle. The
// city + country are passed as query params (public place names, no PII); `lang`
// selects the natively-reviewed label set and is omitted for the EN default.
export function ogCityImage(city: string, country: string, lang = "en", alt?: string): OgCardImage[] {
  const p = new URLSearchParams({ c: city });
  if (country) p.set("co", country);
  if (lang && lang !== "en") p.set("lang", lang);
  // `alt` becomes og:image:alt / twitter:image:alt. Callers that have the page's already-
  // localized title pass it (fully localized, descriptive); otherwise fall back to an
  // English descriptor built from the place name.
  return [{ url: `${SITE_URL}/og/city?${p.toString()}`, width: 1200, height: 630, alt: alt ?? `${city} — weather forecast` }];
}
