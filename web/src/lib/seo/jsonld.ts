// Schema.org JSON-LD builders for the SEO weather pages. Emitted into a
// <script type="application/ld+json"> so Google can surface breadcrumb + FAQ rich
// results and understand the place. Only valid schema.org types are used
// (there is no schema.org/WeatherForecast — the live conditions live in the FAQ
// answers + the page body instead).
import { SITE_URL } from "@/lib/site";
import type { City } from "@/lib/world-cities";
import { countryName, countrySlug, cityPath } from "./locations";

export function breadcrumbLd(city: City, prefix = ""): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}${prefix || ""}` },
      { "@type": "ListItem", position: 2, name: countryName(city.countryCode), item: `${SITE_URL}${prefix}/country/${countrySlug(city.countryCode)}` },
      { "@type": "ListItem", position: 3, name: city.name, item: `${SITE_URL}${prefix}${cityPath(city)}` },
    ],
  };
}

export function countryBreadcrumbLd(countryCode: string): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: countryName(countryCode), item: `${SITE_URL}/country/${countrySlug(countryCode)}` },
    ],
  };
}

export function countryLd(countryCode: string): object {
  return {
    "@context": "https://schema.org",
    "@type": "Country",
    name: countryName(countryCode),
    url: `${SITE_URL}/country/${countrySlug(countryCode)}`,
  };
}

export function placeLd(city: City, prefix = ""): object {
  return {
    "@context": "https://schema.org",
    "@type": "City",
    name: city.name,
    url: `${SITE_URL}${prefix}${cityPath(city)}`,
    geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lon },
    address: { "@type": "PostalAddress", addressCountry: city.countryCode },
    containedInPlace: { "@type": "Country", name: countryName(city.countryCode) },
  };
}

interface AirportLike {
  iata: string;
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
}

export function airportBreadcrumbLd(a: AirportLike): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: countryName(a.countryCode), item: `${SITE_URL}/country/${countrySlug(a.countryCode)}` },
      { "@type": "ListItem", position: 3, name: `${a.name} Airport (${a.iata})`, item: `${SITE_URL}/airport/${a.iata.toLowerCase()}` },
    ],
  };
}

export function airportLd(a: AirportLike): object {
  return {
    "@context": "https://schema.org",
    "@type": "Airport",
    name: `${a.name} Airport`,
    iataCode: a.iata,
    address: { "@type": "PostalAddress", addressCountry: a.countryCode },
    geo: { "@type": "GeoCoordinates", latitude: a.lat, longitude: a.lon },
    url: `${SITE_URL}/airport/${a.iata.toLowerCase()}`,
  };
}

export function itemListLd(name: string, items: Array<{ name: string; url: string }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: `${SITE_URL}${it.url}`,
    })),
  };
}

export function faqLd(qas: Array<{ q: string; a: string }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qas.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Serialize a list of JSON-LD objects for a <script> tag, escaping `<` so a
 *  value can never break out of the script element. */
export function jsonLdScript(blocks: object[]): string {
  return JSON.stringify(blocks).replace(/</g, "\\u003c");
}
