// Shared, locale-aware city weather page body — rendered by BOTH the English
// /weather/<country>/<city> route and the localized /<lang>/weather/... route, so
// there is one implementation. Server component: fetches forecast + air-quality
// directly (ISR) and renders localized SEO content + an embedded interactive chart.
import Link from "next/link";
import { countryName, countrySlug, cityPath, nearbyCities } from "@/lib/seo/locations";
import { getForecastDirect, getAirQualityDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass, aqiBand } from "@/lib/units";
import { breadcrumbLd, placeLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { seoDict, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { CityHourly } from "@/app/weather/[...slug]/CityHourly";
import type { City } from "@/lib/world-cities";

const round = (n: number) => Math.round(n);

export async function CityWeather({ city, lang }: { city: City; lang: PageLang }) {
  const t = seoDict(lang);
  const bcp = BCP47[lang];
  const country = countryName(city.countryCode);
  const near = nearbyCities(city, 8);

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
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t.h1(city.name, country)}</h1>
      </div>
    );
  }

  const c = fc.current;
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang);
  const today = fc.daily[0];
  const feels = Number.isFinite(c.apparentTemperature) && Math.abs(c.apparentTemperature - c.temperature) >= 1 ? c.apparentTemperature : null;

  const startIdx = Math.max(0, fc.hourly.findIndex((h) => h.time >= c.time));
  const hours = fc.hourly.slice(startIdx, startIdx + 24);
  const aqi = air ? aqiBand(air.aqi, lang) : null;

  const summary = t.summary({
    city: city.name,
    country,
    temp: c.temperature,
    cond,
    feels,
    humidity: c.humidity,
    wind: c.windSpeed,
    compass: compass(c.windDirection),
    tMin: today ? today.tempMin : null,
    tMax: today ? today.tempMax : null,
    precipProb: today ? today.precipitationProbability : null,
  });

  const kmh = lang === "nl" ? "km/u" : "km/h"; // Dutch uses km/u
  const facts: Array<[string, string]> = [
    [t.facts.temperature, `${round(c.temperature)}°C`],
    [t.facts.feelsLike, `${round(c.apparentTemperature)}°C`],
    [t.facts.humidity, `${round(c.humidity)}%`],
    [t.facts.pressure, `${round(c.pressure)} hPa`],
    [t.facts.wind, `${round(c.windSpeed)} ${kmh} ${compass(c.windDirection)}`],
    [t.facts.cloud, `${round(c.cloudCover)}%`],
    [t.facts.uv, `${round(c.uvIndex)}`],
    [t.facts.visibility, c.visibility > 0 ? `${round(c.visibility / 1000)} km` : "—"],
  ];

  const fmtDay = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

  const faqs = [
    { q: t.faqWeatherToday(city.name), a: summary },
    { q: t.faqTempNow(city.name), a: `${round(c.temperature)}°C, ${cond.toLowerCase()}.` },
  ];
  if (today) {
    faqs.push({
      q: t.faqRain(city.name),
      a: today.precipitationProbability >= 30 ? `${round(today.precipitationProbability)}%.` : `${round(today.precipitationProbability)}%.`,
    });
  }
  const ld = jsonLdScript([breadcrumbLd(city), placeLd(city), faqLd(faqs)]);

  // Weather, air-quality and pollen are all localized, so their links keep the
  // language prefix; country / best-weather (not yet localized) link to their
  // English route to avoid 404s. Home → "/".
  const weatherPrefix = lang === "en" ? "" : `/${lang}`;
  const aqiHref = `${weatherPrefix}${cityPath(city).replace("/weather/", "/air-quality/")}`;
  const pollenHref = `${weatherPrefix}${cityPath(city).replace("/weather/", "/pollen/")}`;

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">{t.home}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/country/${countrySlug(city.countryCode)}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{city.name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t.h1(city.name, country)}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Current conditions">
        <div className="flex items-end gap-4">
          <span className="tnum text-6xl font-light leading-none text-ink">{round(c.temperature)}°</span>
          <div className="pb-1">
            <div className="text-lg font-medium text-ink">{cond}</div>
            <div className="text-sm text-ink-soft">{t.feelsLike} {round(c.apparentTemperature)}°C</div>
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
          <h2 className="text-sm font-semibold text-ink">{t.next24h(city.name)}</h2>
          <div className="mt-3">
            <CityHourly times={hours.map((h) => h.time)} temps={hours.map((h) => h.temperature)} precip={hours.map((h) => h.precipitationProbability)} label={city.name} />
          </div>
        </section>
      )}

      {air && aqi && (
        <section className="rounded-3xl glass p-5" aria-label="Air quality">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">{t.airPollen}</h2>
            <Link href={aqiHref} className="text-xs text-ink-dim transition hover:text-ink">{t.details}</Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-bold tnum" style={{ background: `${aqi.color}1f`, color: aqi.color }}>{round(air.aqi)}</span>
            <div>
              <div className="text-sm font-medium text-ink">{t.usAqi} · {aqi.label}</div>
              <div className="text-xs text-ink-dim">PM2.5 {round(air.pm25)} · PM10 {round(air.pm10)} · O₃ {round(air.ozone)} µg/m³</div>
            </div>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label="16-day forecast">
        <h2 className="text-sm font-semibold text-ink">{t.forecast16}</h2>
        <ul className="mt-3 divide-y divide-white/5">
          {fc.daily.map((d) => (
            <li key={d.date} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="w-28 shrink-0 text-ink-soft">{fmtDay(d.date)}</span>
              <span className="flex-1 truncate text-ink-dim">{conditionLabel(weatherInfo(d.weatherCode).kind, lang)}</span>
              <span className="tnum w-10 text-right text-ink-dim">{round(d.precipitationProbability)}%</span>
              <span className="tnum w-20 text-right font-medium text-ink">{round(d.tempMin)}° / {round(d.tempMax)}°</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t.moreFor(city.name)}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={aqiHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.airQuality}</Link>
          <Link href={pollenHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.pollenForecast}</Link>
          <Link href={`/best-weather/${countrySlug(city.countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.bestWeatherIn(country)}</Link>
        </div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="Nearby cities">
        <h2 className="text-sm font-semibold text-ink">{t.nearbyCities}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {near.map((n) => (
            <Link key={`${n.name}-${n.lat}-${n.lon}`} href={`${weatherPrefix}${cityPath(n)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{n.name}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
