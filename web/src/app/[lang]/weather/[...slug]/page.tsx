import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityPath, resolveRegion, countryName, cityPath, cityIsIndexable } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { CityWeather } from "@/components/seo/CityWeather";
import { RegionHub } from "@/components/seo/RegionHub";

// Localized city pages /<lang>/weather/<country>/<city>. The [lang] segment is a
// dynamic root sibling of the static routes (weather, country, …), which win for
// their own first segment; [lang] only ever matches an unknown first segment, and
// the strict isSeoLang() gate 404s anything that is not a supported language.
export const revalidate = 1800;

// Pure ISR — no build-time fan-out across langs × cities; rendered on first hit.
export async function generateStaticParams(): Promise<{ lang: string; slug: string[] }[]> {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Weather — not found" };
  const r = resolveCityPath(slug);
  if (r) {
    const t = seoDict(lang);
    const country = countryName(r.city.countryCode);
    const title = t.metaTitle(r.city.name);
    const description = t.metaDesc(r.city.name, country);
    const path = cityPath(r.city);
    const canonical = `${SITE_URL}/${lang}${path}`;
    return {
      title,
      description,
      // Mirror the EN gate: pop=0 placeholders noindex, EXCEPT in full-index countries
      // (whose whole long tail indexes) so the localized surface matches the EN one and
      // hreflang never points an indexed page at a noindex alternate.
      robots: cityIsIndexable(r.city.countryCode, r.city.pop) ? undefined : { index: false, follow: true },
      alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  const reg = resolveRegion(slug);
  if (reg) {
    const country = countryName(reg.countryCode);
    const vars = { region: reg.regionName, country };
    const path = `/weather/${reg.countrySlug}/${reg.regionSlug}`;
    const canonical = `${SITE_URL}/${lang}${path}`;
    const title = ps(lang, "region.metaTitle", vars);
    const description = ps(lang, "region.metaDesc", vars);
    return {
      title,
      description,
      alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  // Not in the curated dataset (e.g. a reverse-geocoded admin name) — geocode it so the
  // localized page is reachable + (if populated) indexable instead of 404ing. Canonical
  // points at the resolved city's clean path so Google consolidates messy aliases.
  const fb = await resolveCityServer(slug);
  if (fb) {
    const t = seoDict(lang);
    const country = countryName(fb.countryCode);
    const path = cityPath(fb);
    const canonical = `${SITE_URL}/${lang}${path}`;
    const title = t.metaTitle(fb.name);
    const description = t.metaDesc(fb.name, country);
    return {
      title,
      description,
      robots: cityIsIndexable(fb.countryCode, fb.pop) ? undefined : { index: false, follow: true },
      alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  return { title: "Weather — location not found" };
}

export default async function LocalizedCityWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = resolveCityPath(slug);
  if (r) return <CityWeather city={r.city} lang={lang} />;
  const reg = resolveRegion(slug);
  if (reg) return <RegionHub region={reg} lang={lang} />;
  const fb = await resolveCityServer(slug);
  if (fb) return <CityWeather city={fb} lang={lang} />;
  notFound();
}
