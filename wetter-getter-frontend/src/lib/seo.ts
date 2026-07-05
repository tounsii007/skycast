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
    "@id": `${SITE}/#website`,
    name,
    url: `${SITE}/${locale}`,
    description,
    inLanguage: LOCALE_META[locale].htmlLang,
    publisher: { "@id": `${SITE}/#organization` },
    // Sitelinks searchbox → the SSR /suche results page (a real, resolvable target).
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE}/${locale}/suche?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

// Social profiles for the Organization `sameAs` — entity/brand signals for Google. Kept
// env-driven so we never ship fake links: set NEXT_PUBLIC_SOCIAL_* to real profile URLs.
export function socialProfiles(): string[] {
  return [
    process.env.NEXT_PUBLIC_SOCIAL_TWITTER,
    process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK,
    process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM,
    process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN,
    process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE,
    process.env.NEXT_PUBLIC_SOCIAL_GITHUB,
  ].filter((u): u is string => typeof u === "string" && u.startsWith("http"));
}

export function organizationLd(name: string) {
  const sameAs = socialProfiles();
  const email = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name,
    legalName: name,
    url: SITE,
    description:
      "Präzise Wettervorhersage, Regenradar, Luftqualität, Pollen und 16-Tage-Prognose für Orte weltweit — werbefinanziert, in 15 Sprachen.",
    // A raster logo is the safest for rich-result consumers (Google prefers PNG/JPG here).
    logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE}/icon-512.png`,
    areaServed: "Worldwide",
    ...(sameAs.length ? { sameAs } : {}),
    ...(email
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            email,
            contactType: "customer support",
            availableLanguage: ["de", "en", "fr", "es", "it"],
          },
        }
      : {}),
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

// WebPage node carrying a freshness signal (dateModified) + a SpeakableSpecification for
// voice/AI answer engines. cssSelector targets the [data-speakable] nodes (H1 + lead).
export function webPageLd(url: string, name: string, dateModified: string, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name,
    inLanguage: LOCALE_META[locale].htmlLang,
    dateModified,
    isPartOf: { "@id": `${SITE}/#website` },
    // Attribute the content to the operator entity (E-E-A-T). We attribute to the
    // Organization rather than inventing a named person — a fabricated author byline is
    // itself a trust violation Google penalizes. A real named expert is an operator step.
    publisher: { "@id": `${SITE}/#organization` },
    author: { "@id": `${SITE}/#organization` },
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
  };
}
