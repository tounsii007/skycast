import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveCityPath, countryName, countrySlug, cityPath, nearbyCities, topCityParams } from "@/lib/seo/locations";
import { getForecastDirect, getAirQualityDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass, aqiBand } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { breadcrumbLd, placeLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { CityHourly } from "./CityHourly";

// ISR: each city page is generated on first request and re-validated every 30 min.
export const revalidate = 1800;

// Pre-render the busiest cities at build (SSG); the long tail (~19 k) is generated
// on-demand and cached (dynamicParams defaults to true).
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return topCityParams(50);
}

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityPath(slug);
  if (!r) return { title: "Weather — location not found | SKYCAST" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Weather — Today, Hourly & 16-Day Forecast | SKYCAST`;
  const description = `Live weather for ${r.city.name}, ${country}: current temperature, feels-like, humidity, wind, the hourly and 16-day forecast, air quality, pollen and UV.`;
  const canonical = `${SITE_URL}${cityPath(r.city)}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityPath(slug);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const near = nearbyCities(city, 8);

  // Forecast + air-quality in parallel (independent upstreams) — AQI is optional
  // enrichment, so its failure must not blank the page.
  const [fcRes, airRes] = await Promise.allSettled([
    getForecastDirect(city.lat, city.lon),
    getAirQualityDirect(city.lat, city.lon),
  ]);
  const fc = fcRes.status === "fulfilled" ? fcRes.value : null;
  const air = airRes.status === "fulfilled" ? airRes.value : null;

  if (!fc) {
    return (
      <div className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript([breadcrumbLd(city), placeLd(city)]) }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Weather in {city.name}, {country}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">
          Live weather data for {city.name} is temporarily unavailable. Please refresh in a moment.
        </p>
      </div>
    );
  }

  const c = fc.current;
  const info = weatherInfo(c.weatherCode);
  const cond = conditionLabel(info.kind, "en");
  const today = fc.daily[0];

  // Next-24h window for the embedded interactive chart (ISO strings sort
  // chronologically, so a string compare finds the current hour).
  const startIdx = Math.max(0, fc.hourly.findIndex((h) => h.time >= c.time));
  const hours = fc.hourly.slice(startIdx, startIdx + 24);
  const aqi = air ? aqiBand(air.aqi, "en") : null;

  // Unique, location-specific SEO summary (no duplicate boilerplate across cities).
  const feelsClause =
    Number.isFinite(c.apparentTemperature) && Math.abs(c.apparentTemperature - c.temperature) >= 1
      ? `, feels like ${round(c.apparentTemperature)}°C`
      : "";
  const todayClause = today
    ? ` Today's range is ${round(today.tempMin)}–${round(today.tempMax)}°C` +
      (today.precipitationProbability > 0
        ? ` with a ${round(today.precipitationProbability)}% chance of precipitation.`
        : `, with little precipitation expected.`)
    : "";
  const summary =
    `Current weather in ${city.name}, ${country}: ${round(c.temperature)}°C and ${cond.toLowerCase()}${feelsClause}. ` +
    `Humidity ${round(c.humidity)}%, wind ${round(c.windSpeed)} km/h ${compass(c.windDirection)}.${todayClause}`;

  const facts: Array<[string, string]> = [
    ["Temperature", `${round(c.temperature)}°C`],
    ["Feels like", `${round(c.apparentTemperature)}°C`],
    ["Humidity", `${round(c.humidity)}%`],
    ["Pressure", `${round(c.pressure)} hPa`],
    ["Wind", `${round(c.windSpeed)} km/h ${compass(c.windDirection)}`],
    ["Cloud cover", `${round(c.cloudCover)}%`],
    ["UV index", `${round(c.uvIndex)}`],
    ["Visibility", c.visibility > 0 ? `${round(c.visibility / 1000)} km` : "—"],
  ];

  const fmtDay = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

  // FAQ rich-result data, built from the live conditions (unique per city).
  const faqs: Array<{ q: string; a: string }> = [
    { q: `What is the weather in ${city.name} today?`, a: summary },
    {
      q: `What is the temperature in ${city.name} right now?`,
      a: `It is currently ${round(c.temperature)}°C in ${city.name}${feelsClause}, with ${cond.toLowerCase()}.`,
    },
  ];
  if (today) {
    faqs.push({
      q: `Will it rain in ${city.name} today?`,
      a:
        today.precipitationProbability >= 30
          ? `Yes — there is a ${round(today.precipitationProbability)}% chance of precipitation in ${city.name} today.`
          : `Little to no precipitation is expected in ${city.name} today (a ${round(today.precipitationProbability)}% chance).`,
    });
  }
  const ld = jsonLdScript([breadcrumbLd(city), placeLd(city), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/country/${countrySlug(city.countryCode)}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{city.name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Weather in {city.name}, {country}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Current conditions">
        <div className="flex items-end gap-4">
          <span className="tnum text-6xl font-light leading-none text-ink">{round(c.temperature)}°</span>
          <div className="pb-1">
            <div className="text-lg font-medium text-ink">{cond}</div>
            <div className="text-sm text-ink-soft">Feels like {round(c.apparentTemperature)}°C</div>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
              <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {hours.length >= 6 && (
        <section className="rounded-3xl glass p-5" aria-label="Hourly forecast">
          <h2 className="text-sm font-semibold text-ink">Next 24 Hours in {city.name}</h2>
          <div className="mt-3">
            <CityHourly
              times={hours.map((h) => h.time)}
              temps={hours.map((h) => h.temperature)}
              precip={hours.map((h) => h.precipitationProbability)}
              label={city.name}
            />
          </div>
        </section>
      )}

      {air && aqi && (
        <section className="rounded-3xl glass p-5" aria-label="Air quality">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">Air Quality &amp; Pollen</h2>
            <Link href={cityPath(city).replace("/weather/", "/air-quality/")} className="text-xs text-ink-dim transition hover:text-ink">Details →</Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-bold tnum" style={{ background: `${aqi.color}1f`, color: aqi.color }}>
              {round(air.aqi)}
            </span>
            <div>
              <div className="text-sm font-medium text-ink">US AQI · {aqi.label}</div>
              <div className="text-xs text-ink-dim">
                PM2.5 {round(air.pm25)} · PM10 {round(air.pm10)} · O₃ {round(air.ozone)} µg/m³
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label="16-day forecast">
        <h2 className="text-sm font-semibold text-ink">16-Day Forecast</h2>
        <ul className="mt-3 divide-y divide-white/5">
          {fc.daily.map((d) => (
            <li key={d.date} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="w-28 shrink-0 text-ink-soft">{fmtDay(d.date)}</span>
              <span className="flex-1 truncate text-ink-dim">{conditionLabel(weatherInfo(d.weatherCode).kind, "en")}</span>
              <span className="tnum w-10 text-right text-ink-dim">{round(d.precipitationProbability)}%</span>
              <span className="tnum w-20 text-right font-medium text-ink">
                {round(d.tempMin)}° / {round(d.tempMax)}°
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city).replace("/weather/", "/air-quality/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Air quality</Link>
          <Link href={cityPath(city).replace("/weather/", "/pollen/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Pollen forecast</Link>
          <Link href={`/best-weather/${countrySlug(city.countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best weather in {country}</Link>
        </div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="Nearby cities">
        <h2 className="text-sm font-semibold text-ink">Nearby Cities</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {near.map((n) => (
            <Link
              key={`${n.name}-${n.lat}-${n.lon}`}
              href={cityPath(n)}
              className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
            >
              {n.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
