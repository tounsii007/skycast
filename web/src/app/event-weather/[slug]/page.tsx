import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { EVENTS, EVENT_SLUGS } from "@/lib/seo/events";
import { getForecastDirect, getBriefsDirect } from "@/lib/forecast-server";
import { getClimateBrief } from "@/lib/climate-server";
import { weatherKind } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, festivalEventLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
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
    const description = `Day-by-day weather for Oktoberfest ${y} on Munich's Theresienwiese (${fmt(ed.start)} – ${fmt(ed.end)}): typical temperature, rain, wind and cloud for every day of the fest, upgraded to a live forecast as it nears.`;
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

  const title = `${e.name} Weather — Forecast & Typical Conditions`;
  const description = `Weather for ${e.name} in ${e.primary.city}, ${e.country} (${e.when}): the typical climate during the event plus live conditions when it is within range.`;
  const canonical = `${SITE_URL}/event-weather/${slug}`;
  const images = ogCityImage(e.name, `${e.primary.city}, ${e.country}`, "en", title);
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function EventWeatherPage({ params }: Props) {
  const { slug } = await params;
  const e = EVENTS[slug];
  if (!e) notFound();

  if (slug === "oktoberfest") return <OktoberfestPage />;

  const year = new Date().getUTCFullYear();

  // Climate normals for the event months in the host city — the headline "weather to
  // expect", since most events fall outside the 16-day live forecast window.
  let climate: ClimMonth[] = [];
  let baseline: string | null = null;
  try {
    const clim = await getClimateBrief(SITE_URL, e.primary.lat, e.primary.lon, year);
    if (clim) {
      baseline = clim.baseline;
      climate = e.months.map((m) => ({ month: m, temp: clim.monthlyTempNormal[m - 1] ?? null, precip: clim.monthlyPrecipNormal[m - 1] ?? null }));
    }
  } catch {
    climate = [];
  }

  // Live conditions — only meaningful when the event is within the forecast window.
  const multi = e.locations && e.locations.length > 0;
  let live: EventLive | null = null;
  let hosts: Array<{ city: string; temp: number; kind: string; precip: number }> = [];
  if (multi) {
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
  } else {
    try {
      const f = await getForecastDirect(e.primary.lat, e.primary.lon);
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
  const enMonths = e.months.map(enMonth).join("–");
  const cTemps = climate.map((c) => c.temp).filter((x): x is number => x != null);
  const cPrecs = climate.map((c) => c.precip).filter((x): x is number => x != null);
  const enTemp = cTemps.length ? `${round(cTemps.reduce((a, b) => a + b, 0) / cTemps.length)}°C` : "—";
  const enRain = cPrecs.length ? `${round(cPrecs.reduce((a, b) => a + b, 0) / cPrecs.length)} mm` : "—";
  const fp = { name: e.name, city: e.primary.city, country: e.country, months: enMonths, temp: enTemp, rain: enRain };
  const faqs = [
    { q: interp(EN["ev.faqQ1"], fp), a: interp(EN["ev.faqA1"], fp) },
    { q: interp(EN["ev.faqQ2"], fp), a: interp(EN["ev.faqA2"], fp) },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(e.countryCode), url: `/country/${countrySlug(e.countryCode)}` },
      { name: `${e.name} weather`, url: `/event-weather/${slug}` },
    ]),
    geoPlaceLd({ type: "Place", name: e.name, path: `/event-weather/${slug}`, lat: e.primary.lat, lon: e.primary.lon, countryCode: e.countryCode }),
    webPageLd({ path: `/event-weather/${slug}`, name: `${e.name} Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <>
      <SetPagePlace name={e.primary.city} countryCode={e.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventView
        name={e.name}
        city={e.primary.city}
        countryCode={e.countryCode}
        country={e.country}
        months={e.months}
        climate={climate}
        baseline={baseline}
        live={live}
        hosts={hosts}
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
