import type { Metadata } from "next";
import { deViewTitle } from "@/lib/seo/de-city-copy";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { svViewTitle } from "@/lib/seo/sv-city-copy";
import { ruViewTitle } from "@/lib/seo/ru-city-copy";
import { alpineViewTitle } from "@/lib/seo/alpine-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewDesc, fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getNowcastCached } from "@/lib/seo/nowcast-cached";
import { hasNowcastData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { nowcastRadarProvider, nowcastTitle } from "@/lib/seo/nowcast-title";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { esViewTitle } from "@/lib/seo/es-city-copy";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { RainNowcast } from "@/components/seo/RainNowcast";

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
  if (!isSeoLang(lang)) return { title: "Rain Nowcast — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Rain Nowcast — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // "Rain radar" wording only where the page really shows a radar (nowcast-title.ts).
  const hasRadar = nowcastRadarProvider(city) != null;
  // Deutsche Orte auf der deutschen Fassung bekommen einen eigenen Titel: die gemeinsame
  // Vorlage liegt mit 51 Einheiten ueber dem Deckel und verliert ihren ganzen Schwanz, sodass
  // nur "Regenradar <Ort>" uebrig bleibt. Nur wo es wirklich ein Radar gibt - sonst gilt die
  // noradar-Vorlage, und ein Titel mit "Regen jetzt" waere dort eine Zusage ohne Deckung.
  const deTitle = hasRadar ? deViewTitle("rain", cityTitle, lang, city) : undefined;
  // Dieselbe Radar-Bedingung wie beim deutschen Titel: ohne Radardaten verspraeche der
  // Titel „Regen jetzt" etwas, was die Seite nicht zeigt.
  const alpineTitle = hasRadar ? alpineViewTitle("rain", cityTitle, lang, city) : undefined;
  // En de Nederlandse titel, onder exact dezelfde voorwaarde: hij heet "Buienradar {stad}",
  // en dat is een belofte die alleen opgaat waar er werkelijk een radar is. `buienradar` is
  // met 35 op Trends het grootste Nederlandse weerwoord dat er is, groter dan `weer morgen`,
  // en het stond in 135 van de 199 aanvullijsten — de gedeelde sjabloon noemde het niet.
  const nlTitle = hasRadar ? nlViewTitle("nowcast", cityTitle, lang, city) : undefined;
  const plTitle = hasRadar ? plViewTitle("nowcast", cityTitle, lang, city) : undefined;
  // Und das Finnische, UNTER DERSELBEN BEDINGUNG, und hier ist sie am wenigsten eine
  // Formalitaet: `sadetutka` ist nach Google Trends FI (zwoelf Monate, Mittel rund 30) das
  // GROESSTE finnische Wetterwort ueberhaupt — groesser als `sääennuste` (rund 7), groesser
  // als `ilmanlaatu` und `siitepölytiedote` zusammen —, und ein Titel, der es ohne Radar
  // verspraeche, waere genau deshalb der teuerste Fehlgriff der Schicht. Siehe
  // lib/seo/fi-city-copy.
  const fiTitle = hasRadar ? fiViewTitle("nowcast", cityTitle, lang, city) : undefined;
  // Y el español, BAJO LA MISMA CONDICIÓN que el alemán y el neerlandés, y eso no es una
  // formalidad: el título dice «radar de lluvia … en directo», y donde no hay radar sería una
  // promesa sin cobertura. «radar de lluvia» es la forma medida el 06.10.2026, y «en directo» lo
  // que piden las búsquedas asociadas (`radar de lluvia en directo`, `radar lluvia España tiempo
  // real`, `próximas horas`). Es además la vista de más demanda de toda la familia en España.
  const esTitle = hasRadar ? esViewTitle("nowcast", cityTitle, lang, city) : undefined;
  // Et le français : la tête était déjà la bonne — dix titres sur dix disent « radar de pluie »
  // sur « radar de pluie lille » — et ce que les associées ajoutent est « EN DIRECT ». Il entre
  // donc dans la tête, où il survit partout. Voir lib/seo/fr-city-copy (frViewTitle).
  // Och den svenska, under exakt samma radarvillkor som de ovan. Den utlevererade titeln
  // lod „Regn nu för {c}" — en formulering som inte förekommer i en enda av de 152 mätta
  // förslagslistorna. Ordet är `regnradar`: Trends SE 16 i maj och upp mot 100 på högsommaren,
  // och i autocomplete står ortnamnet direkt efter det („regnradar stockholm", „regnradar
  // södertälje", „regnradar solna"). Se lib/seo/sv-city-copy (svViewTitle).
  const svTitle = hasRadar ? svViewTitle("rain", cityTitle, lang, city) : undefined;
  // И по-русски — худший случай всего корпуса. Общий заголовок без радара говорит
  // «Наукастинг дождя в городе {c}», а слово «наукастинг» в Google Trends по России стоит на
  // НУЛЕ, тогда как «карта осадков» — на 28,2. Но покрытие радаром у городов разное (у
  // Санкт-Петербурга он есть, у Москвы, Казани и Сочи нет), поэтому заголовков два: с радаром
  // «Карта осадков в {предл.} — радар на 2 часа», а без него — ни карты, ни радара, потому что
  // на странице тогда нет ни того, ни другого. См. lib/seo/ru-city-copy (ruViewTitle).
  const ruTitle = ruViewTitle(hasRadar ? "nowcast" : "nowcastNoRadar", cityTitle, lang, city);
  // Og den danske, under samme radarbetingelse. Ledeordet er eftermaalt over alle 50 steder:
  // `vejrradar` 46/50 stedbundne og Trends 4,62 mod `regnradar` 43/50 og 0,72. Se
  // lib/seo/da-city-copy.
  const daTitle = hasRadar ? daViewTitle("nowcast", cityTitle, lang, city) : undefined;
  const title = frViewTitle("nowcast", cityTitle, lang, city)
    ?? alpineTitle ?? deTitle ?? nlTitle ?? plTitle ?? fiTitle ?? esTitle ?? svTitle ?? ruTitle ?? daTitle ?? nowcastTitle(lang, "metaTitle", hasRadar, { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  // Die finnische BESCHREIBUNG traegt denselben gemessenen Fehler wie der Titel: die
  // gemeinsame Reihe nennt sadetutka nicht, obwohl es das groesste finnische Wetterwort ist.
  // Auch sie nur mit Radar, aus demselben Grund wie der Titel eine Zeile weiter oben.
  const description = (hasRadar ? fiViewDesc("nowcast", cityLoc, lang, city) : undefined)
    ?? cityVerticalDescription("rain", lang, city, nowcastTitle(lang, "metaDesc", hasRadar, { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/rain-nowcast/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getNowcastCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasNowcastData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "nowcast", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "nowcast", cc: city.countryCode }) },
  };
}

export default async function LocalizedRainNowcastPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <RainNowcast city={city} lang={lang} slug={slug} />;
}
