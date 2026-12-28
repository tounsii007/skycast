import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { resolveCity, buildCityMetadata } from "./seo-city";
import { CityWeather, cityH1 } from "@/components/pages/CityWeather";
import { CITIES } from "./cities";
import { getForecast } from "./api";
import { codeToLabel } from "./weather";
import { controlledWeather } from "./controlled-weather";

type P = Promise<{ locale: string; country: string; city: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

export async function cityMetadata(params: P, searchParams: SP): Promise<Metadata> {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) return {};
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) return { title: "Not found" };
  if (controlledWeather) return buildCityMetadata(ref, locale as Locale, undefined, cityH1(ref.name, locale as Locale));
  // Current conditions for the OG card (same cached fetch the page itself makes).
  let wx: { temp: number; cond: string } | undefined;
  try {
    const f = await getForecast(ref.lat, ref.lon);
    wx = { temp: f.current.temperature, cond: codeToLabel(f.current.weatherCode, locale as Locale, f.current.isDay) };
  } catch { /* card renders without temperature */ }
  return buildCityMetadata(ref, locale as Locale, wx);
}

export async function CityRoute({ params, searchParams }: { params: P; searchParams: SP }) {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) notFound();
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) notFound();
  return <CityWeather city={ref} locale={locale as Locale} />;
}

// Pre-render the curated flagship cities for one locale (fast, indexable core set).
export function cityStaticParams(locale: Locale) {
  return CITIES.map((c) => ({ locale, country: c.countrySlug, city: c.slug }));
}
