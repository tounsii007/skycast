import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound, permanentRedirect } from "next/navigation";
import { EVENTS, EVENT_SLUGS } from "@/lib/seo/events";
import { currentEdition as currentEventEdition, editionPhase, editionMonths, editionDates, daysUntil, type Edition } from "@/lib/seo/event-schedule";
import { getEventDays, type EventDay } from "@/lib/event-weather-server";
import { resolveEventTheme, THEME_ACCENT } from "@/lib/seo/event-theme";
import { getForecastDirect, getBriefsDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { getClimateCoreCached } from "@/lib/seo/climate-cached";
import { hasClimateData } from "@/lib/seo/climate-quality";
import { weatherKind } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, eventLd, festivalEventLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { EXTRA } from "@/lib/i18n-extra";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { EventView, type ClimMonth, type EventLive } from "@/components/seo/EventView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { OktoberfestView } from "@/components/seo/OktoberfestView";
import { currentEdition, THERESIENWIESE, OKTOBERFEST_FACTS, OKTOBERFEST_PATH, BAVARIA_PLACES, type FestPlaceLink } from "@/lib/seo/oktoberfest";
import { getFestWeather } from "@/lib/oktoberfest-server";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return EVENT_SLUGS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const EN = EXTRA["en"];
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const enMonth = (m: number) => new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(Date.UTC(2001, m - 1, 1));
// English date-range label for the JSON-LD / metadata (matches what a default-'en' crawler
// sees). Single-day editions collapse to one date.
const enDates = (ed: Edition) => {
  const dm = { day: "numeric", month: "long", timeZone: "UTC" } as const;
  const s = new Intl.DateTimeFormat("en", dm).format(new Date(`${ed.start}T00:00:00Z`));
  const e = new Intl.DateTimeFormat("en", { ...dm, year: "numeric" }).format(new Date(`${ed.end}T00:00:00Z`));
  return ed.start === ed.end ? e : `${s} – ${e}`;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = EVENTS[slug];
  if (!e) return { title: "Event weather — not found" };

  // Oktoberfest gets a dedicated, dated title/description (the real edition dates + venue).
  if (slug === "oktoberfest") {
    const ed = currentEdition();
    const y = ed.year;
    const fmt = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
    const fmtShort = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
    const title = `Oktoberfest ${y} Weather — Daily Forecast & What to Pack`;
    // ~160 characters: the previous wording ran to 223 and Google cut it mid-sentence.
    const description = `Oktoberfest ${y} weather, day by day on Munich's Theresienwiese (${fmt(ed.start)} – ${fmt(ed.end)}): temperature, rain and wind for every day of the fest.`;
    const canonical = `${SITE_URL}${OKTOBERFEST_PATH}`;
    // Fest-specific Bavarian OG card (dates + venue) instead of the generic city card.
    const ogParams = new URLSearchParams({ y: String(y), d: `${fmtShort(ed.start)} – ${fmt(ed.end)}`, v: "Theresienwiese · Munich, Germany" });
    const images = [{ url: `${SITE_URL}/og/oktoberfest?${ogParams.toString()}`, width: 1200, height: 630, alt: title }];
    return {
      title,
      description,
      alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
      twitter: { card: "summary_large_image", title, description, images },
    };
  }

  // Current edition → dated title/description with the correct year, so the page never reads
  // as a stale or year-less event page. A concluded one-time event redirects (below) before
  // this metadata matters, so we don't special-case it here.
  const ed = currentEventEdition(e.schedule);
  const yearInName = /\b\d{4}\b/.test(e.name); // e.g. "FIFA World Cup 2026" already carries its year
  const titleName = yearInName ? e.name : `${e.name} ${ed.year}`;
  const title = `${titleName} Weather — Forecast & What to Expect`;
  const description = `Weather for ${titleName} in ${e.primary.city}, ${e.country} (${enDates(ed)}): a live forecast once it's within range, plus the typical climate to expect the rest of the time.`;
  const canonical = `${SITE_URL}/event-weather/${slug}`;
  // Themed social card (accent + category by theme), so a shared link previews as its own
  // event rather than the generic city card.
  const ogTheme = resolveEventTheme(e.name, e.eventType, e.theme);
  const ogCat = e.eventType === "SportsEvent" ? "Sport" : ogTheme === "music" ? "Music" : "Festival";
  const ogQuery = new URLSearchParams({ n: titleName, d: enDates(ed), v: `${e.primary.city}, ${e.country}`, a: THEME_ACCENT[ogTheme], e: `${ogCat} · ${e.primary.city}` });
  const images = [{ url: `${SITE_URL}/og/event?${ogQuery.toString()}`, width: 1200, height: 630, alt: title }];
  // Thin-content gate: climate normals are the stable, year-round weather substance of every
  // event page. Validate them in every phase instead of assuming an in-window live forecast is
  // available. A transient forecast failure must not leave a blurb-only URL indexable.
  // Constrained builds skip the internal SITE_URL probe so pages are not baked noindex merely
  // because that build environment cannot call itself.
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
    alternates: hasData ? { canonical, languages: selfHreflang(canonical, SITE_URL) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function EventWeatherPage({ params }: Props) {
  const { slug } = await params;
  const e = EVENTS[slug];
  if (!e) notFound();

  if (slug === "oktoberfest") return <OktoberfestPage />;

  // Current edition + lifecycle phase — the freshness core. A concluded one-time event
  // (e.g. a past World Cup) must not linger as stale content: 301 to its host hub if it has
  // a redirect target, otherwise fall through to a 404 rather than serve a dead page.
  const edition = currentEventEdition(e.schedule);
  if (e.schedule.kind === "oneTime" && edition.concluded) {
    if (e.schedule.concludedRedirect) permanentRedirect(e.schedule.concludedRedirect);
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
      climate = months.map((m) => ({ month: m, temp: clim.monthlyTempNormal[m - 1] ?? null, precip: clim.monthlyPrecipNormal[m - 1] ?? null }));
    }
  } catch {
    climate = [];
  }

  // Per-day weather series for the whole edition — the same day-by-day treatment the
  // Oktoberfest page has (climatology by day, upgraded to the live forecast within 16 days).
  // Never throws; an empty array just falls back to the month-normals cards below.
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

  // English FAQ for the JSON-LD, built from the SAME templates the EN locale renders, so
  // the structured data matches what a default-'en' crawler sees on the page.
  const enMonths = months.map(enMonth).join("–");
  const dates = enDates(edition);
  const cTemps = climate.map((c) => c.temp).filter((x): x is number => x != null);
  const cPrecs = climate.map((c) => c.precip).filter((x): x is number => x != null);
  const enTemp = cTemps.length ? `${round(cTemps.reduce((a, b) => a + b, 0) / cTemps.length)}°C` : "—";
  const enRain = cPrecs.length ? `${round(cPrecs.reduce((a, b) => a + b, 0) / cPrecs.length)} mm` : "—";
  // Day-grid rain aggregates for the EN rain FAQ (mirror EventView's client maths).
  const dRainProbs = days.map((d) => d.rainProb).filter((x): x is number => x != null);
  const enWet = dRainProbs.length ? Math.round(dRainProbs.reduce((s, x) => s + x, 0) / 100) : 0;
  const enRainProb = dRainProbs.length ? Math.round(dRainProbs.reduce((s, x) => s + x, 0) / dRainProbs.length) : 0;
  const fp = { name: e.name, city: e.primary.city, country: e.country, months: enMonths, dates, temp: enTemp, rain: enRain, wet: String(enWet), total: String(days.length), rainProb: String(enRainProb) };
  const faqs = [
    { q: interp(EN["ev.faqQ1"], fp), a: interp(EN["ev.faqA1"], fp) },
    { q: interp(EN["ev.faqQ2"], fp), a: interp(EN["ev.faqA2"], fp) },
    ...(days.length > 0 && dRainProbs.length ? [{ q: interp(EN["ev.faqQ3"], fp), a: interp(EN["ev.faqA3"], fp) }] : []),
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(e.countryCode), url: `/country/${countrySlug(e.countryCode)}` },
      { name: `${e.name} weather`, url: `/event-weather/${slug}` },
    ]),
    // A dated Event node (Festival / SportsEvent) with the CURRENT edition's start/end, so
    // Google understands the page is about a specific, dated occurrence — not a year-less page.
    eventLd({
      name: `${e.name}${/\b\d{4}\b/.test(e.name) ? "" : ` ${edition.year}`}`,
      type: e.eventType,
      path: `/event-weather/${slug}`,
      startDate: edition.start,
      endDate: edition.end,
      description: interp(EN["ev.datedLead"], fp),
      city: e.primary.city,
      countryCode: e.countryCode,
      lat: e.primary.lat,
      lon: e.primary.lon,
    }),
    geoPlaceLd({ type: "Place", name: e.name, path: `/event-weather/${slug}`, lat: e.primary.lat, lon: e.primary.lon, countryCode: e.countryCode }),
    webPageLd({ path: `/event-weather/${slug}`, name: `${e.name} Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    // Per-day weather series → a Dataset node (as the Oktoberfest page has), so the day-by-day
    // data is machine-readable. Only when the series is actually present.
    ...(days.length > 0
      ? [datasetLd({
          name: `${e.name}${/\b\d{4}\b/.test(e.name) ? "" : ` ${edition.year}`} daily weather`,
          description: `Per-day typical and forecast weather (max/min temperature, rainfall, wind and cloud cover) for every day of ${e.name} in ${e.primary.city}, ${e.country}.`,
          path: `/event-weather/${slug}`,
          temporalCoverage: `${edition.start}/${edition.end}`,
          spatialPlace: `${e.primary.city}, ${e.country}`,
          variables: ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "wind_speed_10m_max", "cloud_cover_mean"],
          dateModified: new Date().toISOString(),
        })]
      : []),
    faqLd(faqs),
  ]);

  return (
    <>
      <SetPagePlace name={e.primary.city} countryCode={e.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventView
        slug={e.slug}
        name={e.name}
        blurb={e.blurb}
        context={e.context ?? null}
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
        <NearbyCityLink lat={e.primary.lat} lon={e.primary.lon} countryCode={e.countryCode} />
      </EventView>
      <FreshnessNote lang="en" />
    </>
  );
}

// Dedicated, data-rich Oktoberfest page: exact edition dates + a per-day weather series
// (climatology, upgraded to a live forecast near the fest), a Festival Event graph and a
// day-by-day Dataset. The user-facing content is localized client-side by OktoberfestView;
// the JSON-LD below is English, matching what a default-'en' crawler sees.
async function OktoberfestPage() {
  const ed = currentEdition();
  const { lat, lon, city, country, countryCode, name: venueName, street, postalCode } = THERESIENWIESE;

  const days = await getFestWeather(ed, lat, lon);
  const near = await nearestCityToCoord(lat, lon);
  const cityHref = near ? cityPath(near) : null;

  // Onward links: resolve each curated seed to the nearest dataset city + its weather path
  // (dedup by href so two nearby seeds can't produce the same link twice).
  const seenHref = new Set<string>();
  const places: FestPlaceLink[] = [];
  // Resolve all Bavaria seed places in PARALLEL (was a serial for-await → ~18 back-to-back DB
  // round-trips on a cold cache). Promise.all preserves order, so the dedup below is unchanged.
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

  // Fest-wide English averages for the JSON-LD FAQ (mirror OktoberfestView's client maths).
  const pick = (sel: (d: (typeof days)[number]) => number | null) => days.map(sel).filter((x): x is number => x != null);
  const meanOf = (a: number[]) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
  const avgMax = meanOf(pick((d) => d.tempMax));
  const avgMin = meanOf(pick((d) => d.tempMin));
  const wetDays = Math.round(pick((d) => d.rainProb).reduce((s, x) => s + x, 0) / 100);
  const fmtEn = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const fmtEnY = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

  const P = { year: String(ed.year), city, country, start: fmtEn(ed.start), end: fmtEn(ed.end), venue: venueName, max: avgMax != null ? `${avgMax}°C` : "—", min: avgMin != null ? `${avgMin}°C` : "—", wet: String(wetDays), total: String(days.length) };
  const faqs = [
    { q: interp(EN["okt.faqQ1"], P), a: interp(EN["okt.faqA1"], P) },
    { q: interp(EN["okt.faqQ2"], P), a: interp(EN["okt.faqA2"], P) },
    { q: interp(EN["okt.faqQ3"], P), a: interp(EN["okt.faqA3"], P) },
  ];

  const title = `Oktoberfest ${ed.year} Weather`;
  const description = `Day-by-day weather for Oktoberfest ${ed.year} on Munich's Theresienwiese (${fmtEnY(ed.start)} – ${fmtEnY(ed.end)}).`;
  const ogImage = `${SITE_URL}/og/oktoberfest?${new URLSearchParams({ y: String(ed.year), d: `${fmtEn(ed.start)} – ${fmtEnY(ed.end)}`, v: "Theresienwiese · Munich, Germany" }).toString()}`;
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(countryCode), url: `/country/${countrySlug(countryCode)}` },
      { name: `Oktoberfest ${ed.year} weather`, url: OKTOBERFEST_PATH },
    ]),
    festivalEventLd({
      name: `Oktoberfest ${ed.year}`,
      path: OKTOBERFEST_PATH,
      startDate: ed.start,
      endDate: ed.end,
      description,
      venueName,
      street,
      postalCode,
      city,
      countryCode,
      lat,
      lon,
      image: ogImage,
    }),
    geoPlaceLd({ type: "Place", name: `${venueName} (Oktoberfest)`, path: OKTOBERFEST_PATH, lat, lon, countryCode }),
    webPageLd({ path: OKTOBERFEST_PATH, name: title, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `Oktoberfest ${ed.year} daily weather`,
      description: `Per-day typical and forecast weather (max/min temperature, rainfall, wind and cloud cover) for every day of Oktoberfest ${ed.year} in Munich, Germany.`,
      path: OKTOBERFEST_PATH,
      temporalCoverage: `${ed.start}/${ed.end}`,
      spatialPlace: "Theresienwiese, Munich, Germany",
      variables: ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "wind_speed_10m_max", "cloud_cover_mean"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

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
        <NearbyCityLink lat={lat} lon={lon} countryCode={countryCode} />
      </OktoberfestView>
      <FreshnessNote lang="en" />
    </>
  );
}
