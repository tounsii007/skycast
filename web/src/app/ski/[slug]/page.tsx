import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mountain, Snowflake, Thermometer, TrendingUp, Wind } from "lucide-react";
import { resolveSki, skiSlugs, curatedSlug } from "@/lib/seo/curated";
import { getSnowDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { hotStyle } from "@/lib/hot";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug } from "@/lib/seo/locations";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";
import { DestinationSuggestions } from "@/components/seo/DestinationSuggestions";
import { InfoTip } from "@/components/ui/InfoTip";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { SkiScene } from "@/components/seo/SkiScene";
import { AltitudeProfile } from "@/components/seo/AltitudeProfile";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RingGauge } from "@/components/dashboard/MetricViz";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return skiSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const clamp = (n: number) => Math.max(0, Math.min(100, n));
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 55 ? "#7cc5ff" : s >= 35 ? ACCENTS.mod : "#7c89a6");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveSki(slug);
  if (!r) return { title: "Ski weather — resort not found" };
  const title = `${r.name} Snow Report & Ski Weather — Snow Depth & Fresh Snow`;
  const description = `Live ski weather for ${r.name}, ${r.country}: snow depth, fresh snowfall this week, temperature and conditions on the slopes.`;
  const canonical = `${SITE_URL}/ski/${curatedSlug(r.name)}`;
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SkiPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveSki(slug);
  if (!r) notFound();

  let snow: Awaited<ReturnType<typeof getSnowDirect>> | null = null;
  try {
    snow = await getSnowDirect(r.lat, r.lon);
  } catch {
    snow = null;
  }

  if (!snow) {
    return (
      <div className="pb-6">
        <SetPagePlace name={r.name} countryCode={r.countryCode} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Ski Weather</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live snow data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const cond = conditionLabel(weatherInfo(snow.weatherCode).kind, "en");
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });
  const depth = snow.snowDepthCm ?? 0;
  const night = !snow.isDay;

  // Ski score: deep base (≥60 cm → full), fresh snow this week (≥30 cm → full),
  // cold enough to hold (day max below freezing = firm powder).
  const depthScore = clamp((depth / 60) * 100);
  const freshScore = clamp((snow.freshSnow7dCm / 30) * 100);
  const coldScore = snow.tempMax <= -2 ? 100 : snow.tempMax <= 2 ? 75 : snow.tempMax <= 5 ? 45 : snow.tempMax <= 10 ? 20 : 5;
  const score = Math.round(depthScore * 0.45 + freshScore * 0.3 + coldScore * 0.25);
  const col = scoreColor(score);
  const offSeason = depth <= 0 && snow.freshSnow7dCm <= 0 && snow.tempMax > 5;

  // Avalanche danger — ESTIMATED from weather (fresh snow load + wind transport + warming),
  // NOT an official bulletin. Mapped onto the 5-level EAWS scale (0 = no snowpack to rate).
  const fresh3d = snow.days.slice(0, 3).reduce((s, d) => s + d.snowfallCm, 0);
  let avLevel = fresh3d >= 40 ? 4 : fresh3d >= 20 ? 3 : fresh3d >= 8 ? 2 : 1;
  if (snow.windGustMax >= 60 && fresh3d >= 5) avLevel = Math.min(5, avLevel + 1); // wind-slab loading
  if (snow.tempMax >= 3 && depth > 20) avLevel = Math.min(5, avLevel + 1); // wet-snow warming
  if (depth <= 0 && fresh3d < 3) avLevel = 0; // no snowpack → not rated
  const AV = [
    { label: "Not rated", color: "#7c89a6", cause: "No snowpack to assess — off-season or bare slopes." },
    { label: "Low", color: "#4ea24e", cause: "Generally stable snowpack; isolated risk on very steep terrain." },
    { label: "Moderate", color: "#ffd24c", cause: "Mostly stable; slides possible on steep, wind-loaded slopes." },
    { label: "Considerable", color: "#ff9f43", cause: "Fresh snow and wind have built slabs; human-triggered slides likely on steep slopes." },
    { label: "High", color: "#ff5d6c", cause: "Heavy new-snow and wind loading — dangerous, natural avalanches likely." },
    { label: "Very high", color: "#c01018", cause: "Exceptional loading — numerous large natural avalanches expected." },
  ];
  const av = AV[avLevel];

  const snowBars = snow.days.map((d) => ({ label: fmtDay(d.date), value: d.snowfallCm, color: "#7cc5ff" }));
  const powder =
    snow.freshSnow7dCm >= 25 ? { text: `Powder alert — ${snow.freshSnow7dCm} cm of fresh snow forecast this week`, color: ACCENTS.good }
    : snow.freshSnow7dCm >= 8 ? { text: `${snow.freshSnow7dCm} cm of fresh snow forecast over the next 7 days`, color: "#7cc5ff" }
    : { text: "Little to no fresh snow forecast over the next 7 days", color: "#7c89a6" };

  const stats: Array<{ label: string; value: string; icon: React.ReactNode; accent?: string; tip?: string }> = [
    { label: "Snow depth", value: snow.snowDepthCm != null ? `${snow.snowDepthCm} cm` : "—", icon: <Snowflake className="size-3.5" aria-hidden="true" />, accent: ACCENTS.good, tip: "Snow currently lying on the ground at the base. Roughly 30 cm+ is needed for good piste cover; deeper means more open runs and off-piste." },
    { label: "Fresh snow (7 days)", value: `${snow.freshSnow7dCm} cm`, icon: <Snowflake className="size-3.5" aria-hidden="true" />, accent: "#7cc5ff", tip: "Total new snowfall forecast over the coming week. Big totals mean powder days; the daily breakdown is in the chart below." },
    { label: "Day / night temp", value: `${round(snow.tempMax)}° / ${round(snow.tempMin)}°`, icon: <Thermometer className="size-3.5" aria-hidden="true" />, accent: ACCENTS.hot, tip: "Today's high and low at the base altitude. Sub-zero temperatures keep the snow firm and dry; above freezing turns it slushy." },
    { label: "Snow line", value: snow.freezingLevelM != null ? `${snow.freezingLevelM} m` : "—", icon: <Mountain className="size-3.5" aria-hidden="true" />, accent: ACCENTS.teal, tip: "The freezing-level altitude: it snows above this height and rains below it. A snow line under the resort base means snow all the way down." },
    { label: "Wind", value: `${snow.windSpeed} km/h${snow.windGustMax ? ` · ${snow.windGustMax} gust` : ""}`, icon: <Wind className="size-3.5" aria-hidden="true" />, accent: ACCENTS.info, tip: "Wind at the base and today's peak gust. Strong wind closes high lifts and drifts snow into wind-slabs — a key avalanche factor." },
    { label: "Conditions", value: cond, icon: <TrendingUp className="size-3.5" aria-hidden="true" />, accent: ACCENTS.mod },
  ];

  const summary =
    `Ski weather for ${r.name}, ${r.country}: ` +
    (snow.snowDepthCm != null ? `${snow.snowDepthCm} cm of snow on the ground, ` : "") +
    `${snow.freshSnow7dCm} cm of fresh snow forecast over the next 7 days, with ${cond.toLowerCase()} and a high of ${round(snow.tempMax)}°C.`;

  const faqs = [
    { q: `How much snow is there at ${r.name}?`, a: summary },
    { q: `Is there fresh snow coming to ${r.name}?`, a: `${snow.freshSnow7dCm} cm of fresh snow is forecast for ${r.name} over the next 7 days.` },
    { q: `Where is the snow line at ${r.name}?`, a: snow.freezingLevelM != null ? `The freezing level (snow line) at ${r.name} is around ${snow.freezingLevelM} m right now — snow tends to settle above that altitude.` : `Snow-line data is not available for ${r.name} right now.` },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(r.countryCode), url: `/country/${countrySlug(r.countryCode)}` },
      { name: `${r.name} ski weather`, url: `/ski/${slug}` },
    ]),
    geoPlaceLd({ type: "SkiResort", name: r.name, path: `/ski/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode }),
    webPageLd({ path: `/ski/${slug}`, name: `${r.name} Ski Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={r.name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Ski · {r.name}</span>
      </nav>

      {/* Hero — the animated alpine scene with the snow report overlaid. */}
      <section className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10" aria-label="Snow report">
        <div className="relative h-56 sm:h-64">
          <SkiScene night={night} />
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
              <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md sm:text-3xl">{r.name} Snow Report</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/95 drop-shadow tnum">
                <span className="inline-flex items-center gap-1"><Snowflake className="size-4" aria-hidden="true" />{snow.snowDepthCm != null ? `${snow.snowDepthCm} cm base` : "no base"}</span>
                <span className="inline-flex items-center gap-1"><Snowflake className="size-4" aria-hidden="true" />{snow.freshSnow7dCm} cm fresh</span>
                <span className="inline-flex items-center gap-1"><Thermometer className="size-4" aria-hidden="true" />{round(snow.tempMax)}°C</span>
                <span className="text-white/80">· {cond}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="max-w-3xl text-sm text-ink-soft">{summary}</p>

      {offSeason && (
        <div className="flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm" style={{ background: `${ACCENTS.mod}14`, boxShadow: `inset 0 0 0 1px ${ACCENTS.mod}33` }}>
          <Snowflake className="mt-0.5 size-4 shrink-0" style={{ color: ACCENTS.mod }} aria-hidden="true" />
          <p className="text-ink-soft">It&rsquo;s currently off-season at {r.name} — no snow on the slopes and warm temperatures. Snow depth and fresh-snow forecasts return in the winter season; the live temperature and wind below stay accurate year-round.</p>
        </div>
      )}

      {/* Detailed snow + mountain conditions */}
      <section className="rounded-3xl glass p-5" aria-label="Snow conditions">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: s.accent }}>{s.icon}<span className="truncate text-ink-dim">{s.label}</span>{s.tip && <InfoTip label={s.tip} place="bottom" className="ms-auto" />}</dt>
              <dd className="tnum mt-1 text-lg font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Avalanche danger (weather-estimated) */}
      <section className="rounded-3xl glass p-5" aria-label="Avalanche danger">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">Avalanche danger <span className="font-normal text-ink-dim">· estimated</span><InfoTip label="A weather-based estimate on the 5-level European scale (1 Low → 5 Very high). It rises with heavy new snow, strong wind loading and rapid warming. It is NOT an official bulletin — always check your local avalanche service before going off-piste." /></h2>
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${av.color}1f`, color: av.color }}>
            {avLevel > 0 ? `${avLevel}/5 · ${av.label}` : av.label}
          </span>
        </div>
        {/* EAWS-style 5-step pictogram */}
        <div className="mt-4 flex items-end gap-1.5" aria-hidden="true">
          {AV.slice(1).map((l, i) => {
            const n = i + 1;
            const active = n === avLevel;
            return (
              <div key={n} className="flex-1 rounded-t-md transition" style={{ height: `${14 + n * 9}px`, background: active ? l.color : `${l.color}2e`, boxShadow: active ? `0 0 14px ${l.color}80` : undefined, outline: active ? `1.5px solid ${l.color}` : undefined }} />
            );
          })}
        </div>
        <div className="mt-1 flex justify-between text-[9px] uppercase tracking-wide text-ink-dim">
          <span>Low</span><span>Moderate</span><span>Considerable</span><span>High</span><span>Very high</span>
        </div>
        <p className="mt-3 text-sm text-ink-soft">{av.cause}</p>
        <p className="mt-2 text-[11px] text-ink-dim">Estimated from fresh snow, wind and temperature — <strong className="text-ink-soft">not an official bulletin</strong>. Always check your local avalanche service (e.g. an EAWS member) before heading into the backcountry.</p>
      </section>

      {/* Conditions by altitude (mountain profile) */}
      {snow.elevationM != null && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">Conditions by altitude</h2>
          <p className="mt-1 text-[11px] text-ink-dim">Snow settles above the snow line; temperature falls ~6.5&thinsp;°C per 1000&thinsp;m of ascent.</p>
          <div className="mt-3">
            <AltitudeProfile baseM={snow.elevationM} snowLineM={snow.freezingLevelM} baseTemp={snow.tempMax} />
          </div>
          <p className="mt-3 text-[11px] text-ink-dim">*Summit is an estimate (base + ~1400&thinsp;m of typical vertical); the base elevation is the forecast grid point.</p>
        </section>
      )}

      {/* Fresh snow 7-day chart + powder verdict */}
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">Fresh snow — next 7 days</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: `${powder.color}1f`, color: powder.color }}>
            <Snowflake className="size-3.5" aria-hidden="true" />{snow.freshSnow7dCm} cm total
          </span>
        </div>
        <div className="mt-3">
          <AnimatedBars bars={snowBars} unit=" cm" />
        </div>
        <p className="mt-3 text-[11px]" style={{ color: powder.color }}>{powder.text}.</p>
      </section>

      {/* 7-day slope outlook */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">7-day slope outlook</h2>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {snow.days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/[0.03] py-3">
              <span className="text-[11px] font-medium text-ink-dim">{fmtDay(d.date)}</span>
              <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} className="size-8" />
              <span className="text-sm font-semibold text-ink tnum" style={hotStyle(d.tempMax)}>{round(d.tempMax)}°</span>
              <span className="text-[10px] text-ink-dim tnum">{round(d.tempMin)}°</span>
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold tnum" style={{ color: d.snowfallCm > 0 ? "#7cc5ff" : "#7c89a6" }}>
                <Snowflake className="size-2.5" aria-hidden="true" />{d.snowfallCm > 0 ? `${round(d.snowfallCm)}cm` : "0"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Ski score breakdown */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">How the slopes score {score}/100</h2>
        <div className="mt-3 space-y-2.5">
          {[{ label: "Snow base", v: Math.round(depthScore) }, { label: "Fresh snow", v: Math.round(freshScore) }, { label: "Cold enough", v: Math.round(coldScore) }].map((b) => (
            <div key={b.label} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-ink-soft">{b.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-veil-strong">
                <span className="block h-full rounded-full" style={{ width: `${b.v}%`, background: scoreColor(b.v) }} />
              </span>
              <span className="w-8 shrink-0 text-right text-xs font-semibold tnum text-ink">{b.v}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">Lift status varies by operator and date — check the resort&rsquo;s own report for open lifts and pistes.</p>
      </section>

      <DestinationSuggestions kind="ski" lat={r.lat} lon={r.lon} excludeName={r.name} heading="More resorts nearby" />
      <NearbyCityLink lat={r.lat} lon={r.lon} countryCode={r.countryCode} />
      <FaqList faqs={faqs} />
      <FreshnessNote lang="en" />
    </div>
  );
}
