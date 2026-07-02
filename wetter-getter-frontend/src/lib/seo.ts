import type { Metadata } from "next";
import { LOCALES, LOCALE_META, ROUTE, DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wettergetter.de";

// ---------------------------------------------------------------------------
// URL helpers — one canonical URL scheme shared by pages, sitemaps and JSON-LD.
// ---------------------------------------------------------------------------

export function cityPath(locale: Locale, countrySlug: string, citySlug: string): string {
  return `/${locale}/${ROUTE[locale].weather}/${countrySlug}/${citySlug}`;
}

export function countryPath(locale: Locale, countrySlug: string): string {
  return `/${locale}/${ROUTE[locale].weather}/${countrySlug}`;
}

// hreflang map for a route that exists in every locale. `path(l)` returns the
// locale-relative path ("/de/wetter/…"). x-default points at the German version —
// wettergetter.de is a German-first product.
export function altLanguages(path: (l: Locale) => string): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(
    LOCALES.map((l) => [LOCALE_META[l].htmlLang, `${SITE}${path(l)}`])
  );
  languages["x-default"] = `${SITE}${path(DEFAULT_LOCALE)}`;
  return languages;
}

// Localized country display name from an ISO code ("DE" → Deutschland/Germany/
// Allemagne) — covers all 252 countries without a hand-written map.
export function countryDisplayName(code: string, locale: Locale): string | undefined {
  if (!code) return undefined;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code.toUpperCase());
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Section pages (14-tage-wetter, luftqualitaet, …): full metadata incl. the
// canonical/hreflang pair every locale variant was missing.
// ---------------------------------------------------------------------------

export function sectionMetadata(
  locale: Locale,
  slug: string,
  title: string,
  description: string,
  opts?: { noindex?: boolean }
): Metadata {
  const canonical = `${SITE}/${locale}/${slug}`;
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: altLanguages((l) => `/${l}/${slug}`),
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: [{ url: `${SITE}/og`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description },
    ...(opts?.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// ---------------------------------------------------------------------------
// JSON-LD builders. Rendered via <JsonLd data={…} /> (see city-shared / layout).
// ---------------------------------------------------------------------------

export function webSiteLd(locale: Locale, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: `${SITE}/${locale}`,
    description,
    inLanguage: LOCALE_META[locale].htmlLang,
    publisher: { "@id": `${SITE}/#organization` },
  };
}

export function organizationLd(name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name,
    url: SITE,
    logo: { "@type": "ImageObject", url: `${SITE}/icon.svg` },
  };
}

export function breadcrumbLd(items: { name: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.url ? { item: it.url } : {}),
    })),
  };
}

export function placeLd(name: string, country: string, lat: number, lon: number, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name,
    url,
    address: { "@type": "PostalAddress", addressCountry: country },
    geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lon },
  };
}
