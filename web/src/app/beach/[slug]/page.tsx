import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Droplets, Sun, Sunrise, Sunset, Thermometer, Waves, Wind } from "lucide-react";
import { resolveBeach, beachSlugs, curatedSlug } from "@/lib/seo/curated";
import { getForecastDirect, getMarineDirect, getMarineHourly } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { uvBand } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { hotStyle } from "@/lib/hot";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug } from "@/lib/seo/locations";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { DestinationSuggestions } from "@/components/seo/DestinationSuggestions";
import { InfoTip } from "@/components/ui/InfoTip";
import { BeachScene } from "@/components/seo/BeachScene";
import { SeaTideChart, type SeaTideHour } from "@/components/seo/SeaTideChart";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RingGauge } from "@/components/dashboard/MetricViz";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return beachSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const band = (v: number, lo: number, hi: number, f: number) => (v >= lo && v <= hi ? 100 : Math.max(0, 100 - (v < lo ? lo - v : v - hi) * f));
const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const compass = (deg: number) => COMPASS[Math.round(((deg % 360) / 45)) % 8];
const hhmm = (iso?: string) => (iso && iso.length >= 16 ? iso.slice(11, 16) : "—");
const minsOfDay = (iso?: string) => { const t = hhmm(iso); if (t === "—") return null; const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 60 ? ACCENTS.mod : s >= 40 ? ACCENTS.warn : ACCENTS.bad);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveBeach(slug);
  if (!r) return { title: "Beach weather — not found" };
  const title = `${r.name} Beach Weather — Water Temperature, UV & Waves`;
  const description = `Live beach weather for ${r.name}, ${r.country}: sea temperature, air temperature, UV index, wave height and conditions for a day at the beach.`;
  const canonical = `${SITE_URL}/beach/${curatedSlug(r.name)}`;
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BeachPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveBeach(slug);
  if (!r) notFound();

  const [fcRes, marRes, marHRes] = await Promise.allSettled([getForecastDirect(r.lat, r.lon), getMarineDirect(r.lat, r.lon), getMarineHourly(r.lat, r.lon)]);
  const fc = fcRes.status === "fulfilled" ? fcRes.value : null;
  const marine = marRes.status === "fulfilled" ? marRes.value : null;
  const marineHourly = marHRes.status === "fulfilled" ? marHRes.value : null;

  if (!fc) {
    return (
      <div className="pb-6">
        <SetPagePlace name={r.name} countryCode={r.countryCode} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Beach Weather</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const c = fc.current;
  const day0 = fc.daily[0];
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, "en");
  const uvMax = day0?.uvIndexMax ?? c.uvIndex;
  const uv = uvBand(uvMax, "en");
  const water = marine?.waterTemp ?? null;
  const night = !c.isDay;

  // Beach score: warm air (24-32), warm water (22-28), clear sky, gentle waves.
  const airScore = band(c.temperature, 24, 32, 6);
  const waterScore = water != null ? band(water, 22, 28, 6) : airScore;
  const sunScore = Math.max(0, 100 - c.cloudCover);
  const waveScore = marine?.waveHeight != null ? Math.max(0, 100 - marine.waveHeight * 40) : 80;
  const score = Math.round(Math.max(0, Math.min(100, airScore * 0.3 + waterScore * 0.3 + sunScore * 0.25 + waveScore * 0.15)));
  const col = scoreColor(score);

  const stats: Array<{ label: string; value: string; icon: React.ReactNode; accent?: string; tip?: string }> = [
    { label: "Sea temperature", value: water != null ? `${round(water)}°C` : "—", icon: <Waves className="size-3.5" aria-hidden="true" />, accent: "#56b4e9", tip: "Sea-surface temperature — around 24–28 °C is comfortable for a long swim; below ~20 °C feels cold without a wetsuit." },
    { label: "Feels like", value: `${round(c.apparentTemperature)}°C`, icon: <Thermometer className="size-3.5" aria-hidden="true" />, accent: ACCENTS.hot, tip: "Apparent temperature — how warm the air actually feels once humidity, wind and sun are factored in." },
    { label: "UV index", value: `${round(uvMax)} · ${uv.label}`, icon: <Sun className="size-3.5" aria-hidden="true" />, accent: uv.color, tip: "Today's peak UV. 3–5 moderate, 6–7 high, 8–10 very high, 11+ extreme — sunburn risk rises steeply, so cover up around midday." },
    { label: "Waves", value: marine?.waveHeight != null ? `${marine.waveHeight.toFixed(1)} m${marine.wavePeriod != null ? ` · ${round(marine.wavePeriod)}s` : ""}` : "—", icon: <Waves className="size-3.5" aria-hidden="true" />, accent: "#7cc5ff", tip: "Significant wave height and the period between crests. Under ~0.5 m is calm for swimming; longer periods mean cleaner, more powerful swell for surfing." },
    { label: "Wind", value: `${round(c.windSpeed)} km/h ${compass(c.windDirection)}`, icon: <Wind className="size-3.5" aria-hidden="true" />, accent: ACCENTS.teal, tip: "Current wind speed and the direction it blows from. An offshore breeze flattens the sea; a strong onshore wind whips up chop and spray." },
    { label: "Humidity", value: `${round(c.humidity)}%`, icon: <Droplets className="size-3.5" aria-hidden="true" />, accent: ACCENTS.info },
    { label: "Sunrise", value: hhmm(day0?.sunrise), icon: <Sunrise className="size-3.5" aria-hidden="true" />, accent: ACCENTS.mod },
    { label: "Sunset", value: hhmm(day0?.sunset), icon: <Sunset className="size-3.5" aria-hidden="true" />, accent: ACCENTS.warn },
  ];

  // Daylight timeline (sunrise → sunset), with the solar-noon UV peak marked.
  const sr = minsOfDay(day0?.sunrise);
  const ss = minsOfDay(day0?.sunset);
  const dayLen = sr != null && ss != null && ss > sr ? ss - sr : null;
  const noonPct = sr != null && ss != null ? ((sr + ss) / 2 / 1440) * 100 : 50;
  const srPct = sr != null ? (sr / 1440) * 100 : 25;
  const ssPct = ss != null ? (ss / 1440) * 100 : 80;

  // Next 24 h of sea temperature + tide, anchored to the current local hour.
  let seaHours: SeaTideHour[] = [];
  let showTide = false;
  if (marineHourly) {
    const cur13 = c.time.slice(0, 13);
    let start = marineHourly.time.findIndex((t) => t.slice(0, 13) === cur13);
    if (start < 0) start = 0;
    const end = Math.min(marineHourly.time.length, start + 24);
    seaHours = marineHourly.time.slice(start, end).map((t, k) => ({
      label: t.slice(11, 16),
      hour: parseInt(t.slice(11, 13), 10) || 0,
      seaTemp: marineHourly.seaTemp[start + k] ?? null,
      tide: marineHourly.tide[start + k] ?? null,
    }));
    showTide = seaHours.filter((h) => h.tide != null).length >= 6;
  }
  const hasSeaSeries = seaHours.some((h) => h.seaTemp != null);

  // 5-day beach outlook (air warmth + dryness — no per-day marine grid).
  const outlook = fc.daily.slice(0, 5).map((d) => {
    const air = band(d.tempMax, 24, 33, 6);
    const dry = 100 - d.precipitationProbability;
    return { date: new Date(`${d.date}T00:00:00Z`), code: d.weatherCode, hi: round(d.tempMax), lo: round(d.tempMin), uv: round(d.uvIndexMax), s: Math.round(Math.max(0, Math.min(100, air * 0.6 + dry * 0.4))) };
  });

  const breakdown = [
    { label: "Air warmth", v: Math.round(airScore) },
    { label: water != null ? "Water warmth" : "Water (est.)", v: Math.round(waterScore) },
    { label: "Sunshine", v: Math.round(sunScore) },
    { label: "Calm seas", v: Math.round(waveScore) },
  ];

  const summary =
    `Beach weather for ${r.name}, ${r.country}: ` +
    (water != null ? `sea ${round(water)}°C, ` : "") +
    `air ${round(c.temperature)}°C (feels ${round(c.apparentTemperature)}°C), UV ${round(uvMax)} (${uv.label.toLowerCase()})` +
    (marine?.waveHeight != null ? `, waves ${marine.waveHeight.toFixed(1)} m` : "") +
    `. Beach score ${score}/100 — ${cond.toLowerCase()}.`;

  const faqs = [
    { q: `What is the sea temperature at ${r.name}?`, a: water != null ? `The sea temperature at ${r.name} is currently ${round(water)}°C.` : `Sea-temperature data is not available for ${r.name} right now.` },
    { q: `Is it a good beach day at ${r.name}?`, a: summary },
    { q: `What is the UV index at ${r.name} today?`, a: `The UV index at ${r.name} peaks at about ${round(uvMax)} today (${uv.label.toLowerCase()})${uvMax >= 6 ? " — sun protection is recommended around midday" : ""}.` },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(r.countryCode), url: `/country/${countrySlug(r.countryCode)}` },
      { name: `${r.name} beach weather`, url: `/beach/${slug}` },
    ]),
    geoPlaceLd({ type: "Beach", name: r.name, path: `/beach/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode }),
    webPageLd({ path: `/beach/${slug}`, name: `${r.name} Beach Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={r.name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Beach · {r.name}</span>
      </nav>

      {/* Hero — the animated beach scene with the score + conditions overlaid. */}
      <section className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10" aria-label="Beach conditions">
        <div className="relative h-56 sm:h-64">
          <BeachScene night={night} />
          {/* legibility scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/5" />
          <div className="absolute inset-0 flex flex-col justify-between p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">{r.country}</span>
              <span className="relative grid place-items-center drop-shadow">
                <RingGauge value={score} max={100} color={col} size={64} />
                <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{score}</span>
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md sm:text-3xl">{r.name} Beach Weather</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/95 drop-shadow tnum">
                <span className="inline-flex items-center gap-1"><Thermometer className="size-4" aria-hidden="true" />{round(c.temperature)}°C</span>
                {water != null && <span className="inline-flex items-center gap-1"><Waves className="size-4" aria-hidden="true" />{round(water)}°C sea</span>}
                <span className="inline-flex items-center gap-1"><Sun className="size-4" aria-hidden="true" />UV {round(uvMax)}</span>
                <span className="text-white/80">· {cond}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="max-w-3xl text-sm text-ink-soft">{summary}</p>

      {/* Detailed conditions */}
      <section className="rounded-3xl glass p-5" aria-label="Conditions in detail">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-dim" style={{ color: s.accent }}>{s.icon}<span className="truncate text-ink-dim">{s.label}</span>{s.tip && <InfoTip label={s.tip} place="bottom" className="ms-auto" />}</dt>
              <dd className="tnum mt-1 text-base font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
        {water == null && <p className="mt-3 text-[11px] text-ink-dim">Sea-temperature and wave data cover coastal points; some spots have no marine grid — the score then uses air warmth as a proxy.</p>}
      </section>

      {/* Hourly sea temperature + tide curve */}
      {hasSeaSeries && (
        <section className="rounded-3xl glass p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">Sea temperature &amp; tides — next 24 h<InfoTip label="The tide is the sea level rising and falling as the moon pulls the ocean. Green dots are high water (deepest), amber dots low water — handy for swimming, snorkelling and rock pools." /></h2>
            <span className="text-[11px] text-ink-dim">hourly</span>
          </div>
          <div className="mt-4">
            <SeaTideChart hours={seaHours} nowIndex={0} showTide={showTide} />
          </div>
          <p className="mt-3 text-[11px] text-ink-dim">{showTide ? "Green dots mark high water, amber dots low water." : "No tidal model at this coast — sea-temperature curve only."}</p>
        </section>
      )}

      {/* Sun & daylight timeline */}
      <section className="rounded-3xl glass p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Sun &amp; best beach hours</h2>
          {dayLen != null && <span className="text-[11px] text-ink-dim tnum">{Math.floor(dayLen / 60)}h {dayLen % 60}m of daylight</span>}
        </div>
        <div className="relative mt-5 h-2 rounded-full bg-veil-strong">
          <div className="absolute inset-y-0 rounded-full" style={{ left: `${srPct}%`, width: `${Math.max(0, ssPct - srPct)}%`, background: "linear-gradient(90deg, #ffb24c, #ffd24c 50%, #ff9f43)" }} />
          <div className="absolute -top-1 size-4 -translate-x-1/2 rounded-full ring-2 ring-white/70" style={{ left: `${noonPct}%`, background: uv.color }} title={`UV peak ${round(uvMax)}`} />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-ink-dim tnum">
          <span className="inline-flex items-center gap-1"><Sunrise className="size-3.5" style={{ color: ACCENTS.mod }} aria-hidden="true" />{hhmm(day0?.sunrise)}</span>
          <span className="inline-flex items-center gap-1"><Sun className="size-3.5" style={{ color: uv.color }} aria-hidden="true" />UV {round(uvMax)} · {uv.label}</span>
          <span className="inline-flex items-center gap-1"><Sunset className="size-3.5" style={{ color: ACCENTS.warn }} aria-hidden="true" />{hhmm(day0?.sunset)}</span>
        </div>
        {uvMax >= 6 && <p className="mt-3 text-[11px] text-ink-dim">UV is {uv.label.toLowerCase()} around midday — use SPF 30+, a hat and shade between roughly 11:00 and 15:00.</p>}
      </section>

      {/* 5-day beach outlook */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">5-day beach outlook</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {outlook.map((d, i) => {
            const dc = scoreColor(d.s);
            return (
              <div key={i} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/[0.03] py-3">
                <span className="text-[11px] font-medium text-ink-dim">{d.date.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" })}</span>
                <AnimatedWeatherIcon code={d.code} isDay temp={d.hi} className="size-8" />
                <span className="text-sm font-semibold text-ink tnum" style={hotStyle(d.hi)}>{d.hi}°</span>
                <span className="text-[10px] text-ink-dim tnum">{d.lo}°</span>
                <span className="mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold tnum" style={{ background: `${dc}1f`, color: dc }}>{d.s}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">Daily beach score blends afternoon warmth with the chance of rain.</p>
      </section>

      {/* Score breakdown */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">How today scores {score}/100</h2>
        <div className="mt-3 space-y-2.5">
          {breakdown.map((b) => (
            <div key={b.label} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-ink-soft">{b.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-veil-strong">
                <span className="block h-full rounded-full" style={{ width: `${b.v}%`, background: scoreColor(b.v) }} />
              </span>
              <span className="w-8 shrink-0 text-right text-xs font-semibold tnum text-ink">{b.v}</span>
            </div>
          ))}
        </div>
      </section>

      <DestinationSuggestions kind="beach" lat={r.lat} lon={r.lon} excludeName={r.name} heading="More beaches nearby" />
      <NearbyCityLink lat={r.lat} lon={r.lon} countryCode={r.countryCode} />
      <FaqList faqs={faqs} />
      <FreshnessNote lang="en" />
    </div>
  );
}
