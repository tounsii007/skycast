// Locale-aware air-quality page body — rendered by both /air-quality/<…> (en) and
// /<lang>/air-quality/<…>. Server component, ISR. AQI band labels localize via
// aqiBand(aqi, lang); the rest via the ps() secondary-page strings.
import Link from "next/link";
import { countryName, cityPath } from "@/lib/seo/locations";
import { getAirQualityDirect } from "@/lib/forecast-server";
import { aqiBand } from "@/lib/units";
import { placeLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { ps } from "@/lib/seo/i18n-seo-pages";
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

const round = (n: number) => Math.round(n);
const bandIndex = (aqi: number) => (aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5);

export async function AirQuality({ city, lang, slug }: { city: City; lang: PageLang; slug: string[] }) {
  const country = countryName(city.countryCode);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const weatherHref = `${prefix}${cityPath(city)}`;
  const pollenHref = `${prefix}/pollen/${slug.join("/")}`;

  let air: Awaited<ReturnType<typeof getAirQualityDirect>> | null = null;
  try {
    air = await getAirQualityDirect(city.lat, city.lon);
  } catch {
    air = null;
  }

  if (!air) {
    return (
      <div className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "aqi.h1", { city: city.name, country })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{ps(lang, "aqi.unavailable")}</p>
      </div>
    );
  }

  const band = aqiBand(air.aqi, lang);
  const advice = ps(lang, `aqi.advice.${bandIndex(air.aqi)}`);
  const summary = `${band.label} — ${ps(lang, "aqi.usAqi")} ${round(air.aqi)}. ${advice}`;

  const pollutants: Array<[string, string]> = [
    ["PM2.5", `${round(air.pm25)} µg/m³`],
    ["PM10", `${round(air.pm10)} µg/m³`],
    ["Ozone (O₃)", `${round(air.ozone)} µg/m³`],
    ["NO₂", `${round(air.no2)} µg/m³`],
    ["SO₂", `${round(air.so2)} µg/m³`],
    ["CO", `${round(air.co)} µg/m³`],
  ];

  const faqs = [
    { q: ps(lang, "aqi.faqQ1", { city: city.name }), a: summary },
    { q: ps(lang, "aqi.faqQ2", { city: city.name }), a: advice },
  ];
  const ld = jsonLdScript([placeLd(city), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={weatherHref} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps(lang, "aqi.breadcrumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "aqi.h1", { city: city.name, country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Air quality index">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold tracking-tight" style={{ background: `${band.color}1f`, color: band.color }}>
            {round(air.aqi)}
          </span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{ps(lang, "aqi.usAqi")}</div>
            <div className="text-lg font-semibold text-ink">{band.label}</div>
            <div className="max-w-md text-sm text-ink-dim">{advice}</div>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {pollutants.map(([k, v]) => (
            <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
              <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: city.name })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          <Link href={pollenHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.pollenForecast")}</Link>
        </div>
      </section>
    <FaqList faqs={faqs} lang={lang} />
    </div>
  );
}
