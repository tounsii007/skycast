import { svViewTitle } from "@/lib/seo/sv-city-copy";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace, localizedRiverName } from "@/lib/seo/flood-rivers";
import { viewPath, riverViewPath, withLangPrefix } from "@/lib/seo/view-path";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps, isFloodTranslated } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { RiverFlood } from "@/components/seo/RiverFlood";

export const revalidate = 21600;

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
  if (!isSeoLang(lang)) return { title: "River weather — not found" };
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "River weather — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  // Den svenska titeln, men BARA på ortsgrenen: en flodsida titlas efter floden, och dess
  // namn är inte tvetydigt på det sätt som en orts är. Den utlevererade ortstiteln löd
  // „Flodväder för {c}" — „flodväder" är inget ord som söks. Det mätta är `vattenstånd`,
  // som i autocomplete bär både orter och vatten direkt efter sig (smhi, luleå, stockholm,
  // östersjön, vänern, vättern, mälaren). Se lib/seo/sv-city-copy (svViewTitle).
  const svTitle = riverCity ? undefined : svViewTitle("river", cityLabelWithRegion(cityLoc, city, lang), lang, city);
  // Og den danske, med samme forbehold og af samme grund. Se lib/seo/da-city-copy.
  const daTitle = riverCity ? undefined : daViewTitle("river", cityLabelWithRegion(cityLoc, city, lang), lang, city);
  const title = riverCity
    ? ps(lang, "river.metaTitleRiver", { river: localizedRiverName(riverCity.slug ?? "", lang) })
    : (svTitle ?? daTitle ?? ps(lang, "river.metaTitle", { city: cityLabelWithRegion(cityLoc, city, lang) }));
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", lang, city, ps(lang, "river.metaDesc", { city: cityLoc, country: countryLoc }));
  // Cross-canonical to the flood-risk Fluss-Seite (same GloFAS data): translated languages point
  // to their flood-risk /<lang> twin, untranslated ones to the English flood-risk URL. river-weather
  // never enters the index on its own — all signals consolidate onto flood-risk. No hreflang here.
  // Built by the SAME rule flood-risk builds its own canonical with — see the (en) twin. The
  // consolidation target has to be a URL flood-risk actually claims, so it comes from the resolved
  // subject, never from the request segments.
  const floodPath = riverCity ? riverViewPath("flood-risk", riverCity) : viewPath("flood-risk", city);
  // withLangPrefix is mechanical; the translation gate (untranslated → the bare English twin,
  // which is the URL that language's flood-risk page also canonicalises to) stays here.
  const translated = isFloodTranslated(lang);
  const canonical = floodPath ? `${SITE_URL}${withLangPrefix(floodPath, translated ? lang : undefined)}` : undefined;
  const data = await getFloodCached(city.lat, city.lon);
  // No flood-risk URL to consolidate onto ⇒ no canonical, and no index slot of its own either.
  const robots = floodPath ? cityDataRobotsLang(city, hasFloodData(data), lang) : { index: false, follow: true };
  return {
    robots,
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang as PageLang), type: "website", images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "river", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "river", cc: city.countryCode }) },
  };
}

export default async function LocalizedRiverWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  // See the (en) twin: the curated pair rides on `city`, so no request segment reaches a URL.
  return <RiverFlood city={city} lang={lang as PageLang} variant="river" river={!!riverCity} />;
}
