import type { Metadata } from "next";
import { after } from "next/server";
import { findCityByCountry, findCity } from "./cities";
import { CITY_IMAGES, imgUrl, imageForPlace } from "./city-images";
import { wikiCityImage, wikiCityImageResult, commonsImage } from "./wiki";
import { curatedImage, countryPoolImage, SKIP_LIVE_WIKI } from "./curated-images";
import { WIKI_CACHE } from "./wiki-cache";
import { resolvePlaceBySlug, parentCityName, primaryCountryForSlug, getPlaceImage, putPlaceImage } from "./db";
import { slugify } from "./utils";
import { altLanguages, countryDisplayName } from "./seo";
import { LOCALE_META, ROUTE, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import type { CityRef } from "./types";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wettergetter.de";

// Resolve a city URL to a CityRef: curated flagship first (has landmark imagery),
// then the Postgres places store (5M rows), then a ?lat/lon fallback.
export async function resolveCity(
  countrySlug: string,
  citySlug: string,
  sp?: Record<string, string | string[] | undefined>
): Promise<CityRef | null> {
  const flagship = findCityByCountry(countrySlug, citySlug) ?? findCity(citySlug);
  if (flagship) {
    // Flagship keeps its curated (grid-consistent) photo; ones without a curated entry
    // (e.g. Hamburg, Tunis) fall back to their real Wikidata photo before the static one.
    const image = CITY_IMAGES[flagship.slug]
      ? imgUrl(CITY_IMAGES[flagship.slug])
      : WIKI_CACHE[flagship.slug]
        ? commonsImage(WIKI_CACHE[flagship.slug])
        : (await wikiCityImage(flagship.name, flagship.lat, flagship.lon)) ?? flagship.image;
    return { ...flagship, image };
  }

  const place = await resolvePlaceBySlug(countrySlug, citySlug);
  if (place) {
    const ref: CityRef = {
      slug: citySlug, name: place.name, country: place.country, countryCode: place.countryCode,
      // Canonical country slug from the DB ("germany"): localized alias URLs
      // (/wetter/spanien/…) keep rendering, but canonical/hreflang normalize onto
      // ONE URL scheme so aliases never compete in the index.
      countrySlug: place.countrySlug ?? countrySlug,
      lat: place.latitude, lon: place.longitude, population: place.population ?? undefined,
      // District/village → which city it belongs to (hero shows "Name · Parent",
      // and the parent's photo is the image fallback for photo-less places).
      parent: (await parentCityName(place.latitude, place.longitude, place.population ?? 0, place.featureCode, place.countryCode, place.id, place.admin1, place.name)) ?? undefined,
      image: null as string | null,
    };
    ref.image = await bestImage(citySlug, place.name, place.countryCode, ref.parent ?? undefined, place.latitude, place.longitude);
    return ref;
  }

  const lat = sp && typeof sp.lat === "string" ? Number(sp.lat) : undefined;
  const lon = sp && typeof sp.lon === "string" ? Number(sp.lon) : undefined;
  if (lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
    const name = citySlug.split("-").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
    const cc = sp && typeof sp.cc === "string" ? sp.cc : undefined;
    return {
      slug: citySlug, name, country: countrySlug, countryCode: cc ?? "", countrySlug, lat, lon,
      image: await bestImage(citySlug, name, cc, undefined, lat, lon),
    };
  }
  return null;
}

// Baked slug-images whose depicted country is NOT the most-populous bearer of that slug,
// so `primaryCountryForSlug` (the default proxy for "which country the image shows") would
// mis-assign them. Audited across all 375 baked images vs the DB: only these differ. Add
// a slug→ISO2 entry when a baked photo belongs to a smaller same-name city. E.g. the baked
// "valencia" photo is the Torre del Miguelete = Valencia/SPAIN, but Valencia/VENEZUELA is
// more populous — so the image must be shown to ES, not VE.
const BAKED_IMAGE_CC: Record<string, string> = {
  valencia: "ES",
};

// Image priority for a resolved (non-flagship) place: a hand-verified curated photo,
// then the city's real Wikidata photo (skyline/monument/old town). All of these key on
// the slug/name, which resolve to the GLOBALLY FAMOUS bearer of that name — so they are
// only safe when THIS place IS that bearer. A namesake guard (baked image's country) and
// coordinate-verified live lookup (wikiCityImage w/ lat/lon) ensure a same-name place in
// another country never inherits the famous one's photo (Monastir/IT ≠ Monastir/TN,
// Kalifornien/DE ≠ California/US, Valencia/VE ≠ Valencia/ES) — a mismatch yields null →
// weather-mood gradient.
async function ownImage(slug: string, name: string, cc?: string, lat?: number, lon?: number): Promise<string | null> {
  // Which country does the slug-keyed baked/curated image actually depict? Usually the
  // most-populous same-name place (primaryCountryForSlug), overridden for the audited
  // exceptions. If THIS place is in that country, the baked image is safe; otherwise skip
  // it (it belongs to a same-name place elsewhere) and use the coordinate-verified lookup.
  const bakedCc = BAKED_IMAGE_CC[slug] ?? (await primaryCountryForSlug(slug));
  const imageIsForThisPlace = !bakedCc || !cc || bakedCc === cc;

  if (imageIsForThisPlace) {
    const curated = curatedImage(slug); if (curated) return curated; // hand-picked, top priority
    if (CITY_IMAGES[slug]) return imgUrl(CITY_IMAGES[slug]);
    if (WIKI_CACHE[slug]) return commonsImage(WIKI_CACHE[slug]);      // baked, instant
  }
  return SKIP_LIVE_WIKI.has(slug) ? null : await cachedWikiImage(name, lat, lon); // coord-verified
}

// The live Wikipedia/Wikidata photo lookup is the slow part of a cold render, so we guard it
// with (1) a PERSISTENT Postgres cache (getPlaceImage/putPlaceImage) — the ~18-call chain runs
// once globally, not per cold render — and (2) a TIME BUDGET: if the lookup exceeds the budget
// the page renders NOW with a gradient (image: null) while the lookup finishes in the background
// (long-lived Node container → the floating promise completes) and writes the result to the
// cache, so the very next visitor gets the photo. Net effect: no request ever blocks > ~1 s on
// an image, yet photos still appear reliably.
const IMG_BUDGET_MS = 900;
async function cachedWikiImage(name: string, lat?: number, lon?: number): Promise<string | null> {
  if (!name) return null;
  const key = typeof lat === "number" && typeof lon === "number"
    ? `${name}@${lat.toFixed(2)},${lon.toFixed(2)}` : name;
  const hit = await getPlaceImage(key);
  if (hit !== undefined) return hit.url; // persistent cache: instant (photo or "no photo")

  // Cache miss → resolve. Persist a null ONLY when the lookup was DEFINITIVE ("no photo
  // exists") — never a transient 429 / timeout, which would otherwise mark a genuinely-
  // photographed town photo-less for the whole negative-TTL. A found URL is always persisted.
  const inflight = wikiCityImageResult(name, lat, lon)
    .then(({ url, transient }) => ({ url, persist: url !== null || !transient }))
    .catch(() => ({ url: null as string | null, persist: false }));
  const persist = (r: { url: string | null; persist: boolean }) => (r.persist ? putPlaceImage(key, r.url) : Promise.resolve());

  const TIMEOUT = Symbol("timeout");
  const budget = new Promise<typeof TIMEOUT>((r) => setTimeout(() => r(TIMEOUT), IMG_BUDGET_MS));
  const raced = await Promise.race([inflight, budget]);
  if (raced !== TIMEOUT) {
    await persist(raced); // resolved in time → persist inline (a ~ms DB write); permanent cache
    return raced.url;
  }
  // Over budget → render the gradient NOW; finish the lookup and persist AFTER the response is
  // sent. `after()` (unlike a floating promise) is GUARANTEED to run in the prod runtime, so the
  // photo reliably lands in the cache for the next visitor. Falls back to a floating promise if
  // called outside a request scope (e.g. static generation).
  try { after(async () => { await persist(await inflight); }); }
  catch { void inflight.then(persist); }
  return null;
}

// Hero image policy: ONLY a photo of the place itself, or of its parent city.
// Never a capital/country/pool stand-in — small towns without a photo get a
// weather-mood gradient in the hero instead (HeroCard handles image: null).
export async function bestImage(slug: string, name: string, cc?: string, parentName?: string, lat?: number, lon?: number): Promise<string | null> {
  const own = await ownImage(slug, name, cc, lat, lon);
  if (own) return own;
  // Parent city is nearby + same country, so the place's own coords still verify it.
  if (parentName) return ownImage(slugify(parentName), parentName, cc, lat, lon);
  return null;
}

export function buildCityMetadata(
  city: CityRef,
  locale: Locale,
  wx?: { temp: number; cond: string }
): Metadata {
  const dict = getDict(locale);
  const brand = `${dict.brand}.de`;
  const title = locale === "en" || locale === "en-us"
    ? `Weather ${city.name} today – 16-day forecast | ${brand}`
    : locale === "fr"
    ? `Météo ${city.name} aujourd’hui – prévisions 16 jours | ${brand}`
    : locale === "es"
    ? `El tiempo en ${city.name} hoy – pronóstico de 16 días | ${brand}`
    : locale === "it"
    ? `Meteo ${city.name} oggi – previsioni a 16 giorni | ${brand}`
    : locale === "nl"
    ? `Weer ${city.name} vandaag – 16-daagse verwachting | ${brand}`
    : locale === "tr"
    ? `${city.name} hava durumu bugün – 16 günlük tahmin | ${brand}`
    : locale === "ru"
    ? `Погода в ${city.name} сегодня – прогноз на 16 дней | ${brand}`
    : locale === "el"
    ? `Καιρός ${city.name} σήμερα – πρόγνωση 16 ημερών | ${brand}`
    : locale === "sv"
    ? `Väder ${city.name} idag – 16-dygnsprognos | ${brand}`
    : locale === "nb"
    ? `Vær ${city.name} i dag – 16-dagersvarsel | ${brand}`
    : locale === "fi"
    ? `Sää ${city.name} tänään – 16 päivän ennuste | ${brand}`
    : locale === "pl"
    ? `Pogoda ${city.name} dzisiaj – prognoza 16-dniowa | ${brand}`
    : locale === "pt"
    ? `Tempo em ${city.name} hoje – previsão a 16 dias | ${brand}`
    : `Wetter ${city.name} heute – 16 Tage Wettervorhersage | ${brand}`;
  const description = locale === "en" || locale === "en-us"
    ? `Current weather in ${city.name} with temperature, rain radar, air quality, UV index, wind and 16-day forecast. Precise weather data on ${brand}.`
    : locale === "fr"
    ? `Météo actuelle à ${city.name} : température, radar de pluie, qualité de l’air, indice UV, vent et prévisions 16 jours. Données précises sur ${brand}.`
    : locale === "es"
    ? `El tiempo actual en ${city.name}: temperatura, radar de lluvia, calidad del aire, índice UV, viento y pronóstico de 16 días. Datos precisos en ${brand}.`
    : locale === "it"
    ? `Il meteo attuale a ${city.name}: temperatura, radar pioggia, qualità dell'aria, indice UV, vento e previsioni a 16 giorni. Dati precisi su ${brand}.`
    : locale === "nl"
    ? `Het actuele weer in ${city.name}: temperatuur, buienradar, luchtkwaliteit, UV-index, wind en 16-daagse verwachting. Nauwkeurige gegevens op ${brand}.`
    : locale === "tr"
    ? `${city.name} için güncel hava durumu: sıcaklık, yağış radarı, hava kalitesi, UV indeksi, rüzgar ve 16 günlük tahmin. ${brand} üzerinde hassas veriler.`
    : locale === "ru"
    ? `Текущая погода в ${city.name}: температура, радар осадков, качество воздуха, УФ-индекс, ветер и прогноз на 16 дней. Точные данные на ${brand}.`
    : locale === "el"
    ? `Ο καιρός τώρα στην πόλη ${city.name}: θερμοκρασία, ραντάρ βροχής, ποιότητα αέρα, δείκτης UV, άνεμος και πρόγνωση 16 ημερών. Ακριβή δεδομένα στο ${brand}.`
    : locale === "sv"
    ? `Aktuellt väder i ${city.name}: temperatur, regnradar, luftkvalitet, UV-index, vind och 16-dygnsprognos. Exakta väderdata på ${brand}.`
    : locale === "nb"
    ? `Aktuelt vær i ${city.name}: temperatur, regnradar, luftkvalitet, UV-indeks, vind og 16-dagersvarsel. Presise værdata på ${brand}.`
    : locale === "fi"
    ? `Ajantasainen sää: ${city.name} — lämpötila, sadetutka, ilmanlaatu, UV-indeksi, tuuli ja 16 päivän ennuste. Tarkat säätiedot: ${brand}.`
    : locale === "pl"
    ? `Aktualna pogoda: ${city.name} — temperatura, radar opadów, jakość powietrza, indeks UV, wiatr i prognoza 16-dniowa. Dokładne dane pogodowe na ${brand}.`
    : locale === "pt"
    ? `O tempo atual em ${city.name}: temperatura, radar de chuva, qualidade do ar, índice UV, vento e previsão a 16 dias. Dados meteorológicos precisos em ${brand}.`
    : `Aktuelles Wetter in ${city.name} mit Temperatur, Regenradar, Luftqualität, UV-Index, Wind und 16-Tage-Prognose. Präzise Wetterdaten auf ${brand}.`;

  // hreflang alternates (incl. x-default): same city path with each locale's weather-word.
  const cs = city.countrySlug || slugify(city.country);
  const languages = altLanguages((l) => `/${l}/${ROUTE[l].weather}/${cs}/${city.slug}`);
  const canonical = `${SITE}/${locale}/${ROUTE[locale].weather}/${cs}/${city.slug}`;
  const countryLabel = countryDisplayName(city.countryCode, locale) ?? city.country;
  const ogParams = new URLSearchParams({ city: city.name, country: countryLabel });
  if (wx) {
    ogParams.set("temp", String(Math.round(wx.temp)));
    ogParams.set("cond", wx.cond);
  }
  const og = `${SITE}/og?${ogParams.toString()}`;

  return {
    title: { absolute: title }, description,
    alternates: { canonical, languages },
    openGraph: {
      type: "website", title, description, url: canonical, siteName: brand,
      locale: LOCALE_META[locale].ogLocale,
      images: [{ url: og, width: 1200, height: 630, alt: city.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}
