import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { microNicheRobots } from "@/lib/seo/robots";
import { getAirHistoryCached } from "@/lib/seo/air-cached";
import { hasAirHistoryData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { aht, airHistoryLanguages, isAirHistoryTranslated } from "@/lib/seo/air-history-i18n";
import { isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { AirQualityHistory } from "@/components/seo/AirQualityHistory";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { composeMetaDesc } from "@/lib/seo/meta-description";

export const revalidate = 604800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `air-cached` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Air quality history — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Air quality history — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  // Dansk titel for danske steder. Se lib/seo/da-city-copy.
  const title = daViewTitle("airhistory", cityLabelWithRegion(cityLoc, city, lang), lang, city)
    ?? aht(lang, "metaTitle", { city: cityLabelWithRegion(cityLoc, city, lang) });
  // Για τους ελληνικούς τόπους οδηγεί η ελληνική παράγραφος, όπως σε όλες τις άλλες όψεις:
  // αλλιώς κάθε πόλη μπαίνει στα αποτελέσματα με την ίδια φόρμα. undefined αλλού, άρα η
  // περιγραφή μένει ακριβώς ό,τι ήταν. Δες lib/seo/el-city-copy.
  // Y lo mismo para los municipios españoles en español (lib/seo/es-city-copy). El `??` une DOS
  // llamadas completas; metido en el tercer argumento de una de ellas —`city ?? esCityCopy(…)`—
  // compilaría igual, porque la expresión se estrecha a `City`, y el párrafo no saldría nunca.
  const description = composeMetaDesc(
    esCityCopy("airhistory", lang as PageLang, city) ?? elCityCopy("airhistory", lang as PageLang, city),
    aht(lang, "metaDesc", { city: cityLoc, country: countryLoc }),
  );
  // From the RESOLVED place, not the requested slug — see the note in the (en) twin. It matters
  // twice as much here: `path` also feeds airHistoryLanguages(), so an alias echoed back would put
  // the dead slug into all ~34 hreflang alternates at once.
  const path = cityPath(city).replace("/weather/", "/air-quality-history/");
  const enUrl = `${SITE_URL}${path}`;
  // Untranslated languages render the English copy → canonicalise to the English URL so 31
  // near-duplicate pages never enter the index. Translated languages self-canonicalise.
  const translated = isAirHistoryTranslated(lang);
  const canonical = translated ? `${SITE_URL}/${lang}${path}` : enUrl;
  const h = await getAirHistoryCached(city.lat, city.lon);
  const robots = microNicheRobots(city, hasAirHistoryData(h), lang);
  return {
    robots,
    title,
    description,
    alternates: !robots && translated ? { canonical, languages: cityHreflang(airHistoryLanguages(path, SITE_URL), city) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang as PageLang), type: "website", images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "airHistory", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "airHistory", cc: city.countryCode }) },
  };
}

export default async function LocalizedAirQualityHistoryPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <AirQualityHistory city={city} lang={lang as PageLang} slug={slug} />;
}
