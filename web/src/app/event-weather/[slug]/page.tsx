import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EVENTS, EVENT_SLUGS } from "@/lib/seo/events";
import { getForecastDirect, getBriefsDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return EVENT_SLUGS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = EVENTS[slug];
  if (!e) return { title: "Event weather — not found" };
  const title = `${e.name} Weather — Live Forecast & Conditions`;
  const description = `Weather for ${e.name} in ${e.primary.city}, ${e.country} (${e.when}): live temperature, conditions, rain chance and wind to plan around the event.`;
  const canonical = `${SITE_URL}/event-weather/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SkyCast", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function EventWeatherPage({ params }: Props) {
  const { slug } = await params;
  const e = EVENTS[slug];
  if (!e) notFound();

  // Multi-city event → batched briefs; single-location → full current forecast.
  const multi = e.locations && e.locations.length > 0;
  let single: Awaited<ReturnType<typeof getForecastDirect>> | null = null;
  let hosts: Array<{ city: string; temp: number; code: number; precip: number }> = [];
  if (multi) {
    try {
      const briefs = await getBriefsDirect(e.locations!.map((l) => ({ lat: l.lat, lon: l.lon })));
      hosts = e.locations!.map((l, i) => {
        const b = briefs[i];
        return b ? { city: l.city, temp: b.temperature, code: b.weatherCode, precip: b.precipProbMax } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null);
    } catch {
      hosts = [];
    }
  } else {
    try {
      single = await getForecastDirect(e.primary.lat, e.primary.lon);
    } catch {
      single = null;
    }
  }

  const lead = `${e.name} takes place in ${e.primary.city}, ${e.country} (${e.when}) — ${e.blurb}. Here is the live weather where it happens.`;
  const faqs = [
    { q: `What is the weather like for ${e.name}?`, a: lead },
    { q: `When does ${e.name} take place?`, a: `${e.name} runs ${e.when} in ${e.primary.city}, ${e.country}.` },
  ];
  const ld = jsonLdScript([trailLd([{ name: "Home", url: "" }, { name: `${e.name} weather`, url: `/event-weather/${slug}` }]), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Event · {e.name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{e.name} Weather</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </header>

      {!multi && single && (
        (() => {
          const c = single.current;
          const today = single.daily[0];
          const cond = conditionLabel(weatherInfo(c.weatherCode).kind, "en");
          return (
            <section className="rounded-3xl glass p-5" aria-label="Current conditions">
              <div className="flex items-end gap-4">
                <span className="tnum text-6xl font-light leading-none text-ink">{round(c.temperature)}°</span>
                <div className="pb-1">
                  <div className="text-lg font-medium text-ink">{cond}</div>
                  <div className="text-sm text-ink-soft">{e.primary.city} · feels like {round(c.apparentTemperature)}°C</div>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {([
                  ["Today", today ? `${round(today.tempMin)}–${round(today.tempMax)}°C` : "—"],
                  ["Rain chance", `${round(today?.precipitationProbability ?? 0)}%`],
                  ["Wind", `${round(c.windSpeed)} km/h ${compass(c.windDirection)}`],
                  ["UV index", `${round(c.uvIndex)}`],
                ] as const).map(([k, v]) => (
                  <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
                    <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })()
      )}

      {multi && hosts.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label="Host cities">
          <h2 className="text-sm font-semibold text-ink">Weather across the host cities</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {hosts.map((h) => (
              <div key={h.city} className="inset-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-ink">{h.city}</div>
                  <div className="truncate text-xs text-ink-dim">{conditionLabel(weatherInfo(h.code).kind, "en")} · {round(h.precip)}% rain</div>
                </div>
                <span className="tnum text-lg font-semibold text-ink">{round(h.temp)}°</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {((multi && hosts.length === 0) || (!multi && !single)) && (
        <p className="text-sm text-ink-dim">Live weather is temporarily unavailable. Please refresh in a moment.</p>
      )}
      <NearbyCityLink lat={e.primary.lat} lon={e.primary.lon} />
    <FaqList faqs={faqs} />
    </div>
  );
}
