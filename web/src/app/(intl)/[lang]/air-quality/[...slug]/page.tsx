import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { hasAirQualityData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { deViewTitle } from "@/lib/seo/de-city-copy";
import { alpineViewTitle } from "@/lib/seo/alpine-city-copy";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { maghrebViewTitle } from "@/lib/seo/maghreb-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { ptViewTitle } from "@/lib/seo/pt-city-copy";
import { brViewTitle } from "@/lib/seo/br-city-copy";
import { esViewTitle } from "@/lib/seo/es-city-copy";
import { elViewDesc, elViewTitle } from "@/lib/seo/el-city-copy";
import { ruViewTitle } from "@/lib/seo/ru-city-copy";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { AirQuality } from "@/components/seo/AirQuality";

export const revalidate = 1800;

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
  if (!isSeoLang(lang)) return { title: "Air quality — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Air quality — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // Les communes françaises sur la version française prennent leur propre titre : le titre
  // commun dit « AQI », qui n'est pas le mot français de la chose — la France lit sa qualité
  // de l'air sur l'indice ATMO. Le porter dans le titre de la page française de Milan serait
  // en revanche une erreur de fait, d'où la porte langue + pays. Voir lib/seo/fr-city-copy.
  // Deutsch vor Franzoesisch vor der gemeinsamen Vorlage: beide Schichten geben ausserhalb
  // ihres eigenen Landes undefined zurueck, sie schliessen sich also aus.
  // E o mesmo do lado portugues, por tres defeitos medidos a 06.10.2026 no titulo comum
  // «{city}: qualidade do ar — AQI, PM2.5 e pólen»: «AQI» e um acronimo ingles que a pesquisa
  // portuguesa nao usa, «PM2.5» escreve o decimal com ponto onde o portugues escreve virgula,
  // e «pólen» poe esta pagina a concorrer com a pagina de polen do proprio sitio.
  // Ver lib/seo/pt-city-copy (ptViewTitle).
  // En hetzelfde voor Nederland, om twee gemeten redenen. "AQI" komt in geen enkele
  // Nederlandse aanvulling voor — de woorden zijn luchtkwaliteit, fijnstof en smog — en
  // "pollen" hoorde hier niet thuis, omdat /pollen een eigen pagina met een eigen titel
  // heeft en twee pagina's van deze site dus op dezelfde zoekopdracht meededen.
  const title = alpineViewTitle("air", cityTitle, lang, city)
    ?? deViewTitle("air", cityTitle, lang, city)
    ?? frViewTitle("air", cityTitle, lang, city)
    // Et le Maghreb francophone, où le mot n'est ni « AQI » ni « ATMO ». Mesuré le 08.10.2026
    // sur « qualité de l'air casablanca » (gl=ma) : le premier résultat organique s'intitule
    // « Indice de Qualité de l'Air (IQA) à Casablanca et Pollution… » et la source officielle
    // est « Indice de l'air | MINISTÈRE DE L'ÉQUIPEMENT ET DE L'EAU ». Les recherches
    // associées ajoutent « pollution » (« Carte pollution Casablanca », « Casablanca pollution
    // classement »), et « pollens » sort du titre parce que /pollen a sa propre page — deux
    // pages du même site concouraient sur la même requête. Voir lib/seo/maghreb-city-copy.
    ?? maghrebViewTitle("air", cityTitle, lang, city)
    ?? ptViewTitle("air", cityTitle, lang, city)
    ?? brViewTitle("air", cityTitle, lang, city)
    ?? nlViewTitle("air", cityTitle, lang, city)
    ?? fiViewTitle("air", cityTitle, lang, city)
    ?? plViewTitle("air", cityTitle, lang, city)
    ?? daViewTitle("air", cityTitle, lang, city)
  // Y lo mismo en español: el título común decía «AQI», que no es la palabra española de esto.
  // Medido el 06.10.2026 en «calidad del aire madrid», los primeros resultados son el «Índice de
  // la calidad del aire (ICA)» y el portal municipal, y las asociadas añaden mapa, hoy y CALIMA.
  // El ICA es un índice nacional español, así que la puerta exige el país y no solo la lengua.
    ?? esViewTitle("air", cityTitle, lang, city)
    ?? elViewTitle("air", cityTitle, lang, city)
    // И по-русски. Общий заголовок «{c} — качество воздуха, AQI, PM2.5» несёт верное
    // ключевое слово, но ставит город в ИМЕНИТЕЛЬНЫЙ падеж, тогда как все десять органических
    // результатов пишут его в предложном, и ведёт англоязычным сокращением AQI там, где
    // автодополнение показывает «индекс качества воздуха». PM2.5 остаётся: это измеренный
    // запрос, и по-русски он тоже пишется латиницей. См. lib/seo/ru-city-copy (ruViewTitle).
    ?? ruViewTitle("air", cityTitle, lang, city)
    // Και στα ελληνικά, για τα ίδια τρία μετρημένα σφάλματα του κοινού τίτλου «{city}: ποιότητα
    // αέρα — AQI, PM2.5 και γύρη»: το «AQI» είναι αγγλικό ακρωνύμιο εκεί όπου η ελληνική
    // διοίκηση γράφει «δείκτης ποιότητας αέρα», το «PM2.5» είναι λατινική συντομογραφία με
    // αγγλικό δεκαδικό εκεί όπου το ΥΠΕΝ γράφει ΑΣ10 και ΑΣ2,5, και η «γύρη» βάζει αυτή τη
    // σελίδα να ανταγωνίζεται τη σελίδα γύρης του ίδιου ιστότοπου. Δες lib/seo/el-city-copy.
    ?? ps(lang, "aqi.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  // Η ελληνική ουρά για ελληνικούς τόπους. Ο τίτλος διορθώθηκε στην v1.38.40, η περιγραφή όχι —
  // και μετρημένο στις 07.10.2026 το «US AQI, PM2.5, PM10» της κοινής ελληνικής ουράς επιζούσε
  // μέσα στους 160 χαρακτήρες για τη Θεσσαλονίκη, τα Χανιά και τη Ρόδο. Δες lib/seo/el-city-copy.
  const description = cityVerticalDescription("air", lang, city,
    elViewDesc("air", cityLoc, lang, city) ?? ps(lang, "aqi.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/air-quality/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const ext = await getAirExtCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasAirQualityData(ext), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "aqi", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "aqi", cc: city.countryCode }) },
  };
}

export default async function LocalizedAirQualityPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <AirQuality city={city} lang={lang} slug={slug} />;
}
