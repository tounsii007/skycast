import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EVENTS, EVENT_SLUGS } from "@/lib/seo/events";
import { getForecastDirect, getBriefsDirect } from "@/lib/forecast-server";
import { getClimateBrief } from "@/lib/climate-server";
import { weatherKind } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug } from "@/lib/seo/locations";
import { ogCityImage } from "@/lib/seo/og-url";
import { EXTRA } from "@/lib/i18n-extra";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { EventView, type ClimMonth, type EventLive } from "@/components/seo/EventView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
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
