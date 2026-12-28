import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { getWindEnergyCached } from "@/lib/seo/wind-energy-cached";
import { hasWindEnergyData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { WindEnergy } from "@/components/seo/WindEnergy";
import { RETIRED_ROBOTS, isRetiredView } from "@/lib/seo/retired-views";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `resolve-city-server` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Wind-energy weather — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Wind-energy weather — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // HIER GAB ES NOCH KEINE KETTE — diese Ansicht trug in jeder der 34 Sprachen die
  // gemeinsame Vorlage, und die lautet auf Finnisch in der Produktion (09.10.2026)
  // „Tampere: tuulienergia – napakorkeuden tuuli". „napakorkeus" ist die Nabenhoehe einer
  // Windkraftanlage: Fachsprache, die kein Suchender tippt. Der finnische Befund daneben ist
  // der schaerfste der ganzen Messung:
  // `tuulennopeus` in EINEM Wort traegt 3 von 30 Listen, `tuulen nopeus` in zwei
  // Woertern 25 von 30. Derselbe Begriff, zehnmal so gross, und der Unterschied ist ein
  // Leerzeichen. Siehe lib/seo/fi-city-copy.
  const title = fiViewTitle("wind", cityTitle, lang, city)
    // Og den danske: det maalte danske ledeord er VINDSTOEDET (Trends DK 9,72 mod
    // `vindstyrke` 0,70), og det staar foerst, saa laengdedaekslet ikke naar det.
    // Se lib/seo/da-city-copy.
    ?? daViewTitle("wind", cityTitle, lang, city)
    ?? ps(lang, "windenergy.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("wind", lang, city, ps(lang, "windenergy.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/wind-energy/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getWindEnergyCached(city.lat, city.lon);
  const robots = isRetiredView("windenergy") ? RETIRED_ROBOTS : cityDataRobotsLang(city, hasWindEnergyData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "windenergy", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "windenergy", cc: city.countryCode }) },
  };
}

export default async function LocalizedWindEnergyPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <WindEnergy city={city} lang={lang} slug={slug} />;
}
