import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { isLocale, ROUTE, type Locale } from "@/i18n/config";
import { countryBySlug, topPlacesByCountry, countryPlaceCount, resolvePlaceBySlug, type CountryInfo, type LinkedPlace } from "./db";
import { SITE, altLanguages, countryDisplayName } from "./seo";
import { CountryHub } from "@/components/pages/CountryHub";

type P = Promise<{ locale: string; country: string }>;

export interface CountryHubData {
  country: CountryInfo;
  label: string;
  places: LinkedPlace[];
  total: number;
}

export async function loadCountryHub(slug: string, locale: Locale): Promise<CountryHubData | null> {
  const country = await countryBySlug(slug);
  if (!country) return null;
  const [places, total] = await Promise.all([
    topPlacesByCountry(country.code, 60),
    countryPlaceCount(country.code),
  ]);
  if (places.length === 0) return null;
  return {
    country,
    label: countryDisplayName(country.code, locale) ?? country.name,
    places: places.map((p) => ({ ...p, countrySlug: country.slug })),
    total,
  };
}

export function countryHubTexts(label: string, total: number, locale: Locale) {
  const n = new Intl.NumberFormat(locale === "en" ? "en-GB" : locale).format(total);
  if (locale === "en") return {
    h1: `Weather in ${label}`,
    title: `Weather ${label} – forecasts for cities & places`,
    description: `Weather for ${n} places in ${label}: current conditions, rain radar, air quality and 16-day forecast for every city, town and district.`,
    intro: `Current weather and 16-day forecasts for ${n} places in ${label} — from major cities down to villages and districts.`,
    topCities: `Popular places in ${label}`,
  };
  if (locale === "fr") return {
    h1: `Météo en ${label}`,
    title: `Météo ${label} – prévisions pour villes & localités`,
    description: `Météo pour ${n} localités en ${label} : conditions actuelles, radar de pluie, qualité de l'air et prévisions 16 jours pour chaque ville et quartier.`,
    intro: `Météo actuelle et prévisions 16 jours pour ${n} localités en ${label} — des grandes villes aux villages et quartiers.`,
    topCities: `Localités populaires en ${label}`,
  };
  return {
    h1: `Wetter ${label}`,
    title: `Wetter ${label} – Vorhersage für Städte & Orte`,
    description: `Wetter für ${n} Orte in ${label}: aktuelle Werte, Regenradar, Luftqualität und 16-Tage-Prognose für jede Stadt, jede Gemeinde und jeden Ortsteil.`,
    intro: `Aktuelles Wetter und 16-Tage-Prognosen für ${n} Orte in ${label} — von der Großstadt bis zum Ortsteil.`,
    topCities: `Beliebte Orte in ${label}`,
  };
}

export async function countryMetadata(params: P): Promise<Metadata> {
  const { locale, country } = await params;
  if (!isLocale(locale)) return {};
  const data = await loadCountryHub(country, locale);
  if (!data) return { title: "Not found" };
  const t = countryHubTexts(data.label, data.total, locale);
  const canonical = `${SITE}/${locale}/${ROUTE[locale].weather}/${data.country.slug}`;
  return {
    title: { absolute: `${t.title} | WetterGetter.de` },
    description: t.description,
    alternates: {
      canonical,
      languages: altLanguages((l) => `/${l}/${ROUTE[l].weather}/${data.country.slug}`),
    },
    openGraph: {
      type: "website", title: t.title, description: t.description, url: canonical,
      images: [{ url: `${SITE}/og?city=${encodeURIComponent(data.label)}`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description },
  };
}

export async function CountryRoute({ params }: { params: P }) {
  const { locale, country } = await params;
  if (!isLocale(locale)) notFound();
  const data = await loadCountryHub(country, locale);
  if (!data) {
    // Not a country slug. It may be a PLACE slug reached via an OLD / short link that dropped
    // the country segment ("/de/wetter/rafraf" instead of "/de/wetter/tunesien/rafraf") — a
    // stale bookmark, shared URL or history entry from before search emitted the country
    // segment. Recover it: if a real place carries this slug, permanent-redirect to the
    // canonical /{weather}/{country}/{place} URL instead of 404ing.
    const place = await resolvePlaceBySlug(country, country);
    if (place?.countrySlug) {
      permanentRedirect(`/${locale}/${ROUTE[locale].weather}/${place.countrySlug}/${place.slug}`);
    }
    notFound();
  }
  return <CountryHub data={data} locale={locale} />;
}
