import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { getAirQualityDirect } from "@/lib/forecast-server";
import { aqiBand } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { placeLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);

function healthAdvice(aqi: number): string {
  if (aqi <= 50) return "Air quality is good — outdoor activities are safe for everyone.";
  if (aqi <= 100) return "Air quality is moderate — unusually sensitive people should consider limiting prolonged outdoor exertion.";
  if (aqi <= 150) return "Unhealthy for sensitive groups — people with respiratory or heart conditions should reduce prolonged outdoor exertion.";
  if (aqi <= 200) return "Unhealthy — everyone should limit prolonged outdoor exertion; sensitive groups should stay indoors.";
  if (aqi <= 300) return "Very unhealthy — avoid outdoor activity; sensitive groups should remain indoors.";
  return "Hazardous — everyone should avoid all outdoor exertion.";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Air quality — location not found | SKYCAST" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Air Quality — AQI, PM2.5 & Pollen | SKYCAST`;
  const description = `Live air quality in ${r.city.name}, ${country}: US AQI, PM2.5, PM10, ozone, NO₂ and health recommendations, updated hourly.`;
  const canonical = `${SITE_URL}/air-quality/${slug.join("/")}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AirQualityPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);

  let air: Awaited<ReturnType<typeof getAirQualityDirect>> | null = null;
  try {
    air = await getAirQualityDirect(city.lat, city.lon);
  } catch {
    air = null;
  }

  if (!air) {
    return (
      <div className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Air Quality in {city.name}, {country}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live air-quality data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const band = aqiBand(air.aqi, "en");
  const advice = healthAdvice(air.aqi);
  const summary =
    `Current air quality in ${city.name}, ${country}: US AQI ${round(air.aqi)} (${band.label}). ` +
    `PM2.5 ${round(air.pm25)} µg/m³, PM10 ${round(air.pm10)} µg/m³, ozone ${round(air.ozone)} µg/m³. ${advice}`;

  const pollutants: Array<[string, string]> = [
    ["PM2.5", `${round(air.pm25)} µg/m³`],
    ["PM10", `${round(air.pm10)} µg/m³`],
    ["Ozone (O₃)", `${round(air.ozone)} µg/m³`],
    ["NO₂", `${round(air.no2)} µg/m³`],
    ["SO₂", `${round(air.so2)} µg/m³`],
    ["CO", `${round(air.co)} µg/m³`],
  ];

  const faqs = [
    { q: `What is the air quality in ${city.name} today?`, a: summary },
    { q: `Is it safe to go outside in ${city.name}?`, a: advice },
  ];
  const ld = jsonLdScript([placeLd(city), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Air Quality</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Air Quality in {city.name}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Air quality index">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold tracking-tight" style={{ background: `${band.color}1f`, color: band.color }}>
            {round(air.aqi)}
          </span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">US AQI</div>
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
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/pollen/${slug.join("/")}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Pollen forecast</Link>
        </div>
      </section>
    </div>
  );
}
