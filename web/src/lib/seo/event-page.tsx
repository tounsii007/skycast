// The event DETAIL page, shared by /event-weather/<slug> (the English x-default) and
// /<lang>/event-weather/<slug> (its 33 native twins).
//
// Everything a search result shows used to be an English string literal in the un-prefixed
// route: title, description, breadcrumb, Dataset node, FAQ. Only the body switched language,
// client-side, and there was no localized URL at all — so 724 pages had one canonical, one
// language, in markets where the events themselves are national institutions.
//
// This module is the single implementation, parameterized by language:
//   • metadata + JSON-LD in the route's language (eventMetaStrings),
//   • dates, city and country names formatted for that language,
//   • the per-event prose resolved SERVER-SIDE (lib/seo/event-copy) so the browser never
//     downloads 33 languages of copy,
//   • a reciprocal hreflang cluster across all 34 URLs.
import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound, permanentRedirect } from "next/navigation";
import { EVENTS, type SkyEvent } from "@/lib/seo/events";
import { currentEdition as currentEventEdition, editionPhase, editionMonths, editionDates, daysUntil, type Edition } from "@/lib/seo/event-schedule";
import { getEventDays, type EventDay } from "@/lib/event-weather-server";
import { resolveEventTheme, THEME_ACCENT } from "@/lib/seo/event-theme";
import { getForecastDirect, getBriefsDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { getClimateCoreCached } from "@/lib/seo/climate-cached";
import { hasClimateData } from "@/lib/seo/climate-quality";
import { weatherKind } from "@/lib/weather-codes";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { BCP47, localizedHreflang, OG_LOCALE, RTL_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { eventMetaStrings } from "@/lib/seo/event-meta-i18n";
import { eventCopy } from "@/lib/seo/event-copy";
import { fitMetaDesc } from "@/lib/seo/meta-description";
import { eventGraphLd } from "@/lib/seo/jsonld";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { EXTRA } from "@/lib/i18n-extra";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { EventView, type ClimMonth, type EventLive } from "@/components/seo/EventView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { OktoberfestView } from "@/components/seo/OktoberfestView";
import { currentEdition, THERESIENWIESE, OKTOBERFEST_FACTS, BAVARIA_PLACES, type FestPlaceLink } from "@/lib/seo/oktoberfest";
import { getFestWeather } from "@/lib/oktoberfest-server";
import { dsVars } from "@/lib/seo/dataset-variables";
import { clampTitle } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";
import { wideRange } from "@/lib/i18n-punctuation";

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

/** UI string in `lang`, falling back per key to English (EXTRA is complete, but a locale that
 *  ever lost a key must degrade to English rather than render "undefined"). */
function tr(lang: PageLang, key: string): string {
  const table = EXTRA[lang] as Record<string, string> | undefined;
  return table?.[key] ?? (EXTRA["en"] as Record<string, string>)[key] ?? key;
}

/** The page's own URL path for a language — the un-prefixed route IS the English one. */
export function eventPath(slug: string, lang: PageLang): string {
  return lang === "en" ? `/event-weather/${slug}` : `/${lang}/event-weather/${slug}`;
}

const monthName = (m: number, lang: PageLang) =>
  new Intl.DateTimeFormat(BCP47[lang], { month: "long", timeZone: "UTC" }).format(Date.UTC(2001, m - 1, 1));

/** Date-range label in the route's language, matching what the page body renders. A single-day
 *  edition collapses to one date. */
function editionLabel(ed: Edition, lang: PageLang): string {
  const tag = BCP47[lang];
  const dm = { day: "numeric", month: "long", timeZone: "UTC" } as const;
  const s = new Intl.DateTimeFormat(tag, dm).format(new Date(`${ed.start}T00:00:00Z`));
  const e = new Intl.DateTimeFormat(tag, { ...dm, year: "numeric" }).format(new Date(`${ed.end}T00:00:00Z`));
  return ed.start === ed.end ? e : wideRange(s, e, lang);
}

/**
 * The language to render the SOCIAL CARD in.
 *
 * The OG image is rendered by satori, whose text shaper cannot do Arabic/Persian joining
 * ("lookupType: 5 - substFormat: 3 is not yet supported") — it throws, and the route 500s, which
 * turns the card into a broken image on every RTL page. Latin, Cyrillic, Greek and CJK all shape
 * correctly. So RTL languages get an English card; every other language gets its own.
 */
const ogLangFor = (lang: PageLang): PageLang => (RTL_LANGS.has(lang) ? "en" : lang);

/** Name with the edition year appended, unless the name already carries one
 *  (e.g. "FIFA World Cup 2026"). */
const titleName = (name: string, year: number) => (/\b\d{4}\b/.test(name) ? name : `${name} ${year}`);

/** The event's OG card URL (satori-rendered /og/event). This is the real, page-specific
 *  image both the OpenGraph tags and the Event JSON-LD reference, so the structured-data
 *  `image` always matches the card a crawler already sees. RTL languages fall back to an
 *  English card (satori can't shape Arabic/Persian joining), mirroring the metadata path.
 *  `name`, `city`, `country`, `dates` are the values already localized for `lang`. */
function eventOgImageUrl(
  e: SkyEvent,
  ed: Edition,
  lang: PageLang,
  name: string,
  city: string,
  country: string,
  dates: string,
): string {
  const ogTheme = resolveEventTheme(e.name, e.eventType, e.theme);
  const ogLang = ogLangFor(lang);
  const ogCat = e.eventType === "SportsEvent" ? tr(ogLang, "evh.filterSports") : ogTheme === "music" ? tr(ogLang, "evh.filterMusic") : tr(ogLang, "evh.filterFestivals");
  const ogName = ogLang === lang ? name : titleName(e.name, ed.year);
  const ogCity = ogLang === lang ? city : e.primary.city;
  const ogCountry = ogLang === lang ? country : e.country;
  const ogDates = ogLang === lang ? dates : editionLabel(ed, "en");
  const ogQuery = new URLSearchParams({ n: ogName, d: ogDates, v: `${ogCity}, ${ogCountry}`, a: THEME_ACCENT[ogTheme], e: `${ogCat} · ${ogCity}` });
  return `${SITE_URL}/og/event?${ogQuery.toString()}`;
}

/* --------------------------------- metadata --------------------------------- */

export async function eventMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const e = EVENTS[slug];
  if (!e) return { title: SITE_NAME };
  const m = eventMetaStrings(lang);
  const canonical = `${SITE_URL}${eventPath(slug, lang)}`;
  // Every language has a route and falls back to English copy where a translation is missing,
  // so the cluster is complete for all 34 URLs.
  const languages = localizedHreflang(`/event-weather/${slug}`, SITE_URL, () => true);

  if (slug === "oktoberfest") {
    const ed = currentEdition();
    const dates = editionLabel({ start: ed.start, end: ed.end, year: ed.year, exact: true } as Edition, lang);
    const title = interp(m.oktTitleTpl, { year: String(ed.year), dates }, lang);
    const description = fitMetaDesc(interp(m.oktDescTpl, { year: String(ed.year), dates }, lang));
    const ogLang = ogLangFor(lang);
    const fmtShort = (iso: string) => new Intl.DateTimeFormat(BCP47[ogLang], { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
    const ogDates = ogLang === lang ? dates : editionLabel({ start: ed.start, end: ed.end, year: ed.year, exact: true } as Edition, "en");
    const venue = `Theresienwiese · ${localizedCity("Munich", ogLang)}, ${localizedCountry("DE", ogLang, "Germany")}`;
    const ogParams = new URLSearchParams({ y: String(ed.year), d: wideRange(fmtShort(ed.start), ogDates, ogLang), v: venue });
    const images = [{ url: `${SITE_URL}/og/oktoberfest?${ogParams.toString()}`, width: 1200, height: 630, alt: title }];
    return {
      title,
      description,
      alternates: { canonical, languages },
      openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: OG_LOCALE[lang], images },
      twitter: { card: "summary_large_image", title, description, images },
    };
  }

  // Current edition → dated title/description with the correct year, so the page never reads
  // as a stale or year-less event page. A concluded one-time event redirects before this
  // metadata matters, so we don't special-case it here.
  const ed = currentEventEdition(e.schedule);
  // The event's own name in this language, where one is established (e.g. "Cologne Carnival" →
  // "Kölner Karneval"). Most events are proper nouns and keep the English name.
  const { name: nativeName } = await eventCopy(slug, lang, e.name, e.blurb, e.context ?? null);
  const name = titleName(nativeName, ed.year);
  const city = localizedCity(e.primary.city, lang);
  const country = localizedCountry(e.countryCode, lang, e.country);
  const dates = editionLabel(ed, lang);
  // Event names are long ("Formula 1 Japanese Grand Prix 2027"), so the descriptive tail is
  // what has to give — measured at 87 characters live before the clamp. See title-clamp.ts.
  const title = clampTitle(interp(m.titleTpl, { name, city, country, dates }, lang));
  // Same budget on the description: a long native event name plus city and dates ran to 178
  // characters live (es). Fitted at a sentence/clause boundary, never mid-word.
  const description = fitMetaDesc(interp(m.descTpl, { name, city, country, dates }, lang));

  const images = [{ url: eventOgImageUrl(e, ed, lang, name, city, country, dates), width: 1200, height: 630, alt: title }];

  // Thin-content gate: climate normals are the stable, year-round weather substance of every
  // event page. Validate them in every phase instead of assuming an in-window live forecast is
  // available. A transient forecast failure must not leave a blurb-only URL indexable.
  // Constrained builds skip the internal probe so pages are not baked noindex merely because
  // that build environment cannot call itself.
  let hasData = SKIP_DETAIL_PRERENDER;
  if (!hasData) {
    try {
      hasData = hasClimateData(await getClimateCoreCached(e.primary.lat, e.primary.lon, new Date().getUTCFullYear()));
    } catch {
      hasData = false;
    }
  }
  return {
    ...(hasData ? {} : { robots: { index: false, follow: true } as const }),
    title,
    description,
    alternates: hasData ? { canonical, languages } : { canonical },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: OG_LOCALE[lang], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/* ----------------------------------- body ----------------------------------- */

export async function EventPageBody({ slug, lang }: { slug: string; lang: PageLang }) {
  const e = EVENTS[slug];
  if (!e) notFound();

  if (slug === "oktoberfest") return <OktoberfestPage lang={lang} />;

  // Current edition + lifecycle phase — the freshness core. A concluded one-time event
  // (e.g. a past World Cup) must not linger as stale content: 301 to its host hub if it has
  // a redirect target, otherwise fall through to a 404 rather than serve a dead page.
  const edition = currentEventEdition(e.schedule);
  if (e.schedule.kind === "oneTime" && edition.concluded) {
    if (e.schedule.concludedRedirect) permanentRedirect(lang === "en" ? e.schedule.concludedRedirect : `/${lang}${e.schedule.concludedRedirect}`);
    notFound();
  }
  const phase = editionPhase(edition);
  const months = editionMonths(edition);
  const daysToStart = Math.max(daysUntil(edition), 0);
  const year = new Date().getUTCFullYear();

  // Climate normals for the event months in the host city — the headline "weather to
  // expect", since most events fall outside the 16-day live forecast window.
  let climate: ClimMonth[] = [];
  let baseline: string | null = null;
  try {
    const clim = await getClimateCoreCached(e.primary.lat, e.primary.lon, year);
    if (clim) {
      baseline = clim.baseline;
      climate = months.map((mo) => ({ month: mo, temp: clim.monthlyTempNormal[mo - 1] ?? null, precip: clim.monthlyPrecipNormal[mo - 1] ?? null }));
    }
  } catch {
    climate = [];
  }

  // Per-day weather series for the whole edition (climatology by day, upgraded to the live
  // forecast within 16 days). Never throws; an empty array falls back to the month normals.
  let days: EventDay[] = [];
  try {
    days = await getEventDays(edition.year, editionDates(edition), e.primary.lat, e.primary.lon);
  } catch {
    days = [];
  }

  // Live conditions — fetched ONLY when the event is actually within the forecast window
  // (or running). Outside it, a "current conditions" block would be months-irrelevant, so
  // the page leads with the climate normals above instead.
  const inWindow = phase === "forecast" || phase === "running";
  const multi = e.locations && e.locations.length > 0;
  let live: EventLive | null = null;
  let hosts: Array<{ city: string; temp: number; kind: string; precip: number }> = [];
  if (inWindow && multi) {
    try {
      const briefs = await getBriefsDirect(e.locations!.map((l) => ({ lat: l.lat, lon: l.lon })));
      hosts = e.locations!
        .map((l, i) => {
          const b = briefs[i];
          return b ? { city: l.city, temp: b.temperature, kind: weatherKind(b.weatherCode), precip: b.precipProbMax } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    } catch {
      hosts = [];
    }
  } else if (inWindow) {
    try {
      const f = await getForecastDirect(e.primary.lat, e.primary.lon, 1800, await timezoneForCoords(e.primary.lat, e.primary.lon));
      if (f) {
        const c = f.current;
        const today = f.daily[0];
        live = {
          temp: c.temperature,
          apparent: c.apparentTemperature,
          kind: weatherKind(c.weatherCode),
          tempMin: today?.tempMin ?? c.temperature,
          tempMax: today?.tempMax ?? c.temperature,
          precipProb: today?.precipitationProbability ?? 0,
          windSpeed: c.windSpeed,
          windDir: c.windDirection,
          uv: c.uvIndex,
        };
      }
    } catch {
      live = null;
    }
  }

  // Per-event prose, resolved on the SERVER for this route's language (never in the client
  // bundle — see lib/seo/event-copy).
  const copy = await eventCopy(slug, lang, e.name, e.blurb, e.context ?? null);

  // The JSON-LD is built from the SAME templates the page renders in THIS language, so the
  // structured data always matches the visible text a crawler sees at this URL.
  const m = eventMetaStrings(lang);
  const path = eventPath(slug, lang);
  const lCity = localizedCity(e.primary.city, lang);
  const lCountry = localizedCountry(e.countryCode, lang, e.country);
  const name = titleName(copy.name, edition.year);
  const monthsLabel = months.map((mo) => monthName(mo, lang)).join("–");
  const dates = editionLabel(edition, lang);
  const cTemps = climate.map((c) => c.temp).filter((x): x is number => x != null);
  const cPrecs = climate.map((c) => c.precip).filter((x): x is number => x != null);
  const tempStr = cTemps.length ? `${round(cTemps.reduce((a, b) => a + b, 0) / cTemps.length)} °C` : "—";
  const rainStr = cPrecs.length ? `${round(cPrecs.reduce((a, b) => a + b, 0) / cPrecs.length)} mm` : "—";
  // Day-grid rain aggregates for the rain FAQ (mirror EventView's client maths).
  const dRainProbs = days.map((d) => d.rainProb).filter((x): x is number => x != null);
  const wet = dRainProbs.length ? Math.round(dRainProbs.reduce((s, x) => s + x, 0) / 100) : 0;
  const rainProb = dRainProbs.length ? Math.round(dRainProbs.reduce((s, x) => s + x, 0) / dRainProbs.length) : 0;
  const fp = {
    name,
    city: lCity,
    country: lCountry,
    months: monthsLabel,
    dates,
    temp: tempStr,
    rain: rainStr,
    wet: String(wet),
    total: String(days.length),
    rainProb: String(rainProb),
  };
  const faqs = [
    { q: interp(tr(lang, "ev.faqQ1"), fp, lang), a: interp(tr(lang, "ev.faqA1"), fp, lang) },
    { q: interp(tr(lang, "ev.faqQ2"), fp, lang), a: interp(tr(lang, "ev.faqA2"), fp, lang) },
    ...(days.length > 0 && dRainProbs.length ? [{ q: interp(tr(lang, "ev.faqQ3"), fp, lang), a: interp(tr(lang, "ev.faqA3"), fp, lang) }] : []),
  ];
  // One CONNECTED entity graph (WebPage → about Event, mainEntity Dataset; Dataset → about
  // Event, spatialCoverage Place; Event → location the SAME Place, image the OG card). This
  // says precisely what the URL is — a weather page ABOUT a dated event — instead of six loose
  // nodes. @type stays Festival/SportsEvent; performer/organizer stay out (no truthful per-event
  // data), and `offers` is emitted only for curated free events (e.free → price:0). Built locally
  // here; the site-wide jsonLdScript renderer is untouched.
  const nowIso = new Date().toISOString();
  const ld = eventGraphLd({
    path,
    eventType: e.eventType,
    eventName: name,
    startDate: edition.start,
    endDate: edition.end,
    eventDescription: interp(tr(lang, "ev.datedLead"), fp, lang),
    // The Place is the HOST CITY (localized) — never the event's own name. A Festival is not a Place.
    placeName: lCity,
    countryCode: e.countryCode,
    lat: e.primary.lat,
    lon: e.primary.lon,
    // Only curated free events carry isAccessibleForFree → a truthful price:0 Offer in the graph.
    isAccessibleForFree: e.free,
    // A truthful organizer only where the curated data names a stable organizing body; else omitted.
    organizer: e.organizer,
    image: { url: eventOgImageUrl(e, edition, lang, name, lCity, lCountry, dates), width: 1200, height: 630 },
    webPageName: interp(m.crumbTpl, { name }, lang),
    // The WebPage node says what the PAGE is, and the page's own meta description already says
    // it in this language — the same string, from the same template, rather than a second one
    // that could drift away from what the SERP shows.
    webPageDescription: interp(m.descTpl, fp, lang),
    inLanguage: BCP47[lang],
    dateModified: nowIso,
    breadcrumb: [
      { name: tr(lang, "ev.home"), url: lang === "en" ? "" : `/${lang}` },
      { name: lCountry || countryName(e.countryCode), url: lang === "en" ? `/country/${countrySlug(e.countryCode)}` : `/${lang}/country/${countrySlug(e.countryCode)}` },
      { name: interp(m.crumbTpl, { name }, lang), url: path },
    ],
    // Per-day weather series → a Dataset node, only when the series is actually present.
    dataset: days.length > 0
      ? {
          name: interp(m.datasetTpl, { name }, lang),
          description: interp(m.datasetDescTpl, { name, city: lCity, country: lCountry }, lang),
          temporalCoverage: `${edition.start}/${edition.end}`,
          variables: dsVars(lang, ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Maximum wind speed (km/h)", "Cloud cover"]),
        }
      : undefined,
    faqs,
  });

  return (
    <>
      <SetPagePlace name={e.primary.city} countryCode={e.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventView
        slug={e.slug}
        name={e.name}
        displayName={copy.name}
        blurb={e.blurb}
        copy={copy}
        city={e.primary.city}
        countryCode={e.countryCode}
        country={e.country}
        months={months}
        climate={climate}
        baseline={baseline}
        days={days}
        live={live}
        hosts={hosts}
        edition={{ start: edition.start, end: edition.end, year: edition.year, exact: edition.exact }}
        phase={phase}
        theme={resolveEventTheme(e.name, e.eventType, e.theme)}
        category={e.eventType === "SportsEvent" ? "sports" : resolveEventTheme(e.name, e.eventType, e.theme) === "music" ? "music" : "festivals"}
        daysUntil={daysToStart}
      >
        <NearbyCityLink lat={e.primary.lat} lon={e.primary.lon} countryCode={e.countryCode} lang={lang} prefix={lang === "en" ? "" : `/${lang}`} />
      </EventView>
      <FreshnessNote lang={lang} />
    </>
  );
}

/* -------------------------------- oktoberfest -------------------------------- */

/**
 * Oktoberfest has its own dedicated, data-rich page: exact edition dates from the official rule,
 * a per-day weather series (climatology, upgraded to a live forecast near the fest), a Festival
 * Event graph and a day-by-day Dataset. Same language contract as the generic page — the JSON-LD
 * is built in the route's language so it matches the text served at this URL.
 */
async function OktoberfestPage({ lang }: { lang: PageLang }) {
  const ed = currentEdition();
  const { lat, lon, city, country, countryCode, name: venueName, street, postalCode } = THERESIENWIESE;
  const m = eventMetaStrings(lang);
  const path = eventPath("oktoberfest", lang);
  const tag = BCP47[lang];
  const lCity = localizedCity(city, lang);
  const lCountry = localizedCountry(countryCode, lang, country);

  const days = await getFestWeather(ed, lat, lon);
  const near = await nearestCityToCoord(lat, lon);
  const cityHref = near ? cityPath(near) : null;

  // Onward links: resolve each curated seed to the nearest dataset city + its weather path
  // (dedup by href so two nearby seeds can't produce the same link twice). Resolved in
  // PARALLEL — serially this was ~18 back-to-back DB round-trips on a cold cache.
  const seenHref = new Set<string>();
  const places: FestPlaceLink[] = [];
  const resolved = await Promise.all(BAVARIA_PLACES.map((p) => nearestCityToCoord(p.lat, p.lon).then((c) => ({ p, c }))));
  for (const { p, c } of resolved) {
    if (!c) continue;
    const href = cityPath(c);
    if (seenHref.has(href)) continue;
    seenHref.add(href);
    places.push({ group: p.group, name: c.name, countryCode: c.countryCode, href });
  }
  // Whole-number epoch-day for today (UTC), computed from an ISO date so it stays a pure
  // expression (no Date.now()) — feeds the client countdown deterministically.
  const todayEpochDay = Math.floor(Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) / 86_400_000);

  // Fest-wide averages for the JSON-LD FAQ (mirror OktoberfestView's client maths).
  const pick = (sel: (d: (typeof days)[number]) => number | null) => days.map(sel).filter((x): x is number => x != null);
  const meanOf = (a: number[]) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
  const avgMax = meanOf(pick((d) => d.tempMax));
  const avgMin = meanOf(pick((d) => d.tempMin));
  const wetDays = Math.round(pick((d) => d.rainProb).reduce((s, x) => s + x, 0) / 100);
  const fmtDay = (iso: string) => new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const fmtDayY = (iso: string) => new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

  const P = {
    year: String(ed.year), city: lCity, country: lCountry,
    start: fmtDay(ed.start), end: fmtDay(ed.end), venue: venueName,
    max: avgMax != null ? `${avgMax} °C` : "—", min: avgMin != null ? `${avgMin} °C` : "—",
    wet: String(wetDays), total: String(days.length),
  };
  const faqs = [
    { q: interp(tr(lang, "okt.faqQ1"), P, lang), a: interp(tr(lang, "okt.faqA1"), P, lang) },
    { q: interp(tr(lang, "okt.faqQ2"), P, lang), a: interp(tr(lang, "okt.faqA2"), P, lang) },
    { q: interp(tr(lang, "okt.faqQ3"), P, lang), a: interp(tr(lang, "okt.faqA3"), P, lang) },
  ];

  const dates = wideRange(fmtDayY(ed.start), fmtDayY(ed.end), lang);
  const name = `Oktoberfest ${ed.year}`;
  const description = interp(m.oktDescTpl, { year: String(ed.year), dates }, lang);
  const ogLang = ogLangFor(lang);
  const ogTag = BCP47[ogLang];
  const ogDay = (iso: string) => new Intl.DateTimeFormat(ogTag, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const ogDayY = (iso: string) => new Intl.DateTimeFormat(ogTag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const ogImage = `${SITE_URL}/og/oktoberfest?${new URLSearchParams({ y: String(ed.year), d: wideRange(ogDay(ed.start), ogDayY(ed.end), ogLang), v: `${venueName} · ${localizedCity(city, ogLang)}, ${localizedCountry(countryCode, ogLang, country)}` }).toString()}`;
  // Same connected @graph as the generic event pages, but with Oktoberfest's real specifics
  // kept: the Place is the fixed VENUE (Theresienwiese, full street address), the Festival
  // carries its genuine organizer (the City of Munich) and free-admission fact. All entities
  // cross-reference by @id (WebPage → about Event / mainEntity Dataset; Dataset → about Event /
  // spatialCoverage the venue Place; Event → location the same Place).
  const nowIso = new Date().toISOString();
  const ld = eventGraphLd({
    path,
    eventType: "Festival",
    eventName: name,
    startDate: ed.start,
    endDate: ed.end,
    eventDescription: description,
    // The Place is the venue itself; the host city goes into addressLocality.
    placeName: venueName,
    addressLocality: lCity,
    street,
    postalCode,
    organizer: `City of ${city}`,
    isAccessibleForFree: true,
    countryCode,
    lat,
    lon,
    image: { url: ogImage, width: 1200, height: 630 },
    webPageName: interp(m.crumbTpl, { name }, lang),
    webPageDescription: description,
    inLanguage: tag,
    dateModified: nowIso,
    breadcrumb: [
      { name: tr(lang, "ev.home"), url: lang === "en" ? "" : `/${lang}` },
      { name: lCountry || countryName(countryCode), url: lang === "en" ? `/country/${countrySlug(countryCode)}` : `/${lang}/country/${countrySlug(countryCode)}` },
      { name: interp(m.crumbTpl, { name }, lang), url: path },
    ],
    dataset: days.length > 0
      ? {
          name: interp(m.datasetTpl, { name }, lang),
          description: interp(m.datasetDescTpl, { name, city: lCity, country: lCountry }, lang),
          temporalCoverage: `${ed.start}/${ed.end}`,
          variables: dsVars(lang, ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Maximum wind speed (km/h)", "Cloud cover"]),
        }
      : undefined,
    faqs,
  });

  return (
    <>
      <SetPagePlace name={city} countryCode={countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <OktoberfestView
        year={ed.year}
        start={ed.start}
        end={ed.end}
        todayEpochDay={todayEpochDay}
        days={days}
        facts={OKTOBERFEST_FACTS}
        venue={{ name: venueName, city, country, countryCode, street, postalCode, lat, lon }}
        cityHref={cityHref}
        places={places}
      >
        <NearbyCityLink lat={lat} lon={lon} countryCode={countryCode} lang={lang} prefix={lang === "en" ? "" : `/${lang}`} />
      </OktoberfestView>
      <FreshnessNote lang={lang} />
    </>
  );
}
