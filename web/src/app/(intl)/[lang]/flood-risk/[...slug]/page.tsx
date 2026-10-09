import type { Metadata } from "next";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { notFound } from "next/navigation";
import { countryName } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace, localizedRiverName } from "@/lib/seo/flood-rivers";
import { viewPath, riverViewPath, withLangPrefix } from "@/lib/seo/view-path";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps, floodLanguages, isFloodTranslated } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { RiverFlood } from "@/components/seo/RiverFlood";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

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
  if (!isSeoLang(lang)) return { title: "Flood risk — not found" };
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "Flood risk — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  // Et le français, pour la page de COMMUNE seulement — la page de rivière porte le nom du
  // cours d'eau et pas celui d'un lieu. « perspectives » est la traduction d'« outlook » et ne
  // survivait qu'à 1 % au clamp ; le mot que la recherche emploie est « vigilance crue ».
  // Voir lib/seo/fr-city-copy (frViewTitle), qui dit aussi pourquoi « zone inondable » reste
  // dehors : cette requête-là est institutionnelle et cette page ne la sert pas.
  // A po polsku: wspólny szablon mówił „ryzyko powodzi, przepływ rzeki”, a zmierzone hasła są
  // dwa i oba inne. W jednej serii Trendów PL `stan wody` 26,3 przy `zagrożenie powodziowe` 0,2,
  // ale z nazwą miejscowości autouzupełnianie podpowiada właśnie „zagrożenie powodziowe” na
  // MEDIANIE POZYCJI 1 w 11 z 22 list. Dlatego `stan wody` prowadzi, a drugie stoi za
  // separatorem. Patrz lib/seo/pl-city-copy.
  const title = riverCity
    ? ps(lang, "flood.metaTitleRiver", { river: localizedRiverName(riverCity.slug ?? "", lang) })
    : (plViewTitle("flood", cityLoc, lang, city)
      ?? frViewTitle("flood", cityLabelWithRegion(cityLoc, city, lang), lang, city)
      // Und auf Finnisch, wo die Flut SAISONAL gebunden ist: gemessen tragen `tulva` und
      // `vedenkorkeus` je 22 von 30 Listen, und die finnische Frage ist die kevaettulva — die
      // Schneeschmelze, nicht der Starkregen. Siehe lib/seo/fi-city-copy.
      ?? fiViewTitle("flood", cityLabelWithRegion(cityLoc, city, lang), lang, city)
      // Og på dansk, hvor ordet er OVERSVØMMELSE og ikke stormflod: Trends DK 6,53 mod 0,38.
      // Stormfloden er mekanismen, oversvømmelsen er det ord, folk skriver. Se
      // lib/seo/da-city-copy.
      ?? daViewTitle("flood", cityLabelWithRegion(cityLoc, city, lang), lang, city)
      ?? ps(lang, "flood.metaTitle", { city: cityLabelWithRegion(cityLoc, city, lang) }));
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", lang, city, ps(lang, "flood.metaDesc", { city: cityLoc, country: countryLoc }));
  // Resolved place for a city, curated pair for a river — see the (en) twin for why neither may be
  // the request segments. This matters MOST here: `path` also feeds floodLanguages(), so a wrongly
  // cased or aliased URL was not one bad canonical but 35 hreflang entries per page, and hreflang
  // is a crawl instruction (/de/flood-risk/Germany/RHINE, measured 2026-08-29).
  const path = riverCity ? riverViewPath("flood-risk", riverCity) : viewPath("flood-risk", city);
  // Untranslated languages render the English hydrology copy → canonicalise to the bare English URL
  // so near-duplicate pages never enter the index. Translated languages self-canonicalise.
  // withLangPrefix is mechanical, so the translation gate stays right here.
  const translated = isFloodTranslated(lang);
  const canonical = path ? `${SITE_URL}${withLangPrefix(path, translated ? lang : undefined)}` : undefined;
  const data = await getFloodCached(city.lat, city.lon);
  // No publishable path ⇒ no canonical to state and no cluster to advertise — see the (en) twin.
  const robots = path ? cityDataRobotsLang(city, hasFloodData(data), lang) : { index: false, follow: true };
  return {
    robots,
    title,
    description,
    alternates: path && !robots && translated ? { canonical, languages: cityHreflang(floodLanguages(path, SITE_URL), city) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang as PageLang), type: "website", images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "flood", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "flood", cc: city.countryCode }) },
  };
}

export default async function LocalizedFloodRiskPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  // See the (en) twin: the curated pair rides on `city`, so no request segment reaches a URL.
  return <RiverFlood city={city} lang={lang as PageLang} variant="flood" river={!!riverCity} />;
}
