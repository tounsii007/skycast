import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUp, CalendarCheck, Droplets, Flame, Snowflake, Sparkles, Sun, Thermometer, TrendingUp, Umbrella } from "lucide-react";
import { resolvePlaceLoose, resolveCityPath, looseCitySlug, type ResolvedPlace } from "@/lib/seo/locations";
import { resolveVacation, vacationAlias, curatedSlug } from "@/lib/seo/curated";
import { getClimateBriefDirect } from "@/lib/climate-server";
import { getForecastDirect } from "@/lib/forecast-server";
import { seasonOf, type Season } from "@/lib/climate";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ACCENTS } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { trailLd, geoPlaceLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { seoRobots } from "@/lib/seo/robots";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { CitySuggestions } from "@/components/seo/CitySuggestions";
import { InfoTip } from "@/components/ui/InfoTip";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

// Climate normals change slowly — long ISR. Pure on-demand (the climate brief is
// fetched via the live origin at request time, so it must not be SSG'd at build).
export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const monthName = (m: number, style: "long" | "short") => new Date(Date.UTC(2001, m, 1)).toLocaleDateString("en", { month: style, timeZone: "UTC" });
const MONTHS_LONG = Array.from({ length: 12 }, (_, m) => monthName(m, "long"));
const MONTHS_SHORT = Array.from({ length: 12 }, (_, m) => monthName(m, "short"));
const nn = (x: number | null): x is number => x != null && Number.isFinite(x);

function listMonths(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Resolve a best-time slug: a city/country from the world dataset first, else a famous
 *  holiday island/region (bali, mallorca, maldives, …) from the curated destination list —
 *  so the high-intent vacation queries all get a rich month-by-month guide. */
function resolveBestTime(segments: string[]): ResolvedPlace | null {
  const asDest = (v: { name: string; countryCode: string; lat: number; lon: number }): ResolvedPlace =>
    ({ lat: v.lat, lon: v.lon, name: v.name, countryCode: v.countryCode, isCountry: false, slug: curatedSlug(v.name), pop: Number.MAX_SAFE_INTEGER });
  // 2–3 segments = a country/region/city path → resolves a SPECIFIC same-named city
  // (united-states/cambridge vs united-kingdom/cambridge), each with its own canonical.
  if (segments.length >= 2) {
    const rc = resolveCityPath(segments);
    if (rc) return { lat: rc.city.lat, lon: rc.city.lon, name: rc.city.name, countryCode: rc.city.countryCode, isCountry: false, slug: looseCitySlug(rc.city), pop: rc.city.pop };
    return null;
  }
  const slug = segments[0] ?? "";
  // A hand-picked famous destination wins over an obscure same-named town (bali → Bali,
  // Indonesia, not Bāli in Rajasthan); then the world dataset; then curated beaches/ski.
  const alias = vacationAlias(slug);
  if (alias) return asDest(alias);
  const p = resolvePlaceLoose(slug);
  if (p) return p;
  const v = resolveVacation(slug);
  if (v) return asDest(v);
  return null;
}

type Band = "ideal" | "good" | "fair" | "avoid";
const BAND_COLOR: Record<Band, string> = { ideal: ACCENTS.good, good: ACCENTS.teal, fair: ACCENTS.mod, avoid: "#7c89a6" };
const BAND_LABEL: Record<Band, string> = { ideal: "Ideal", good: "Good", fair: "Fair", avoid: "Off-season" };
// The chip communicates the month's dominant CHARACTER (why it scores what it does),
// so it gets its own semantic hue independent of the overall-score bar.
const TAG_COLOR: Record<string, string> = { Ideal: ACCENTS.good, Pleasant: ACCENTS.teal, Mild: ACCENTS.mod, Hot: ACCENTS.hot, Cold: ACCENTS.cold, Rainy: ACCENTS.info, Cool: "#7c89a6", "—": "#7c89a6" };

interface MonthEval { m: number; temp: number | null; rain: number | null; score: number; band: Band; tag: string }

/** Rate a month for travel comfort (0–100). The ERA5 normal is the 24-h MEAN, but a
 *  visitor experiences the daytime HIGH — roughly mean + 7 °C — so the comfort model is
 *  built on the estimated high (sweet spot 20–28 °C). That keeps a scorching-but-dry high
 *  summer (Madrid July averages 28° → ~35° afternoons) from scoring as "ideal" purely
 *  because it's rain-free. Blended with a drier-is-better rainfall score. */
function evalMonth(m: number, temp: number | null, rain: number | null, maxRain: number): MonthEval {
  if (!nn(temp)) return { m, temp: null, rain, score: 0, band: "avoid", tag: "—" };
  const highEst = temp + 7;
  const tScore = highEst >= 20 && highEst <= 28 ? 100 : Math.max(0, 100 - (highEst < 20 ? 20 - highEst : highEst - 28) * 6);
  const rScore = !nn(rain) ? 80 : Math.max(0, 100 - rain * 0.55); // ~180 mm/month → 0
  const score = Math.round(tScore * 0.62 + rScore * 0.38);
  const band: Band = score >= 75 ? "ideal" : score >= 55 ? "good" : score >= 38 ? "fair" : "avoid";
  const wet = nn(rain) && rain >= Math.max(95, maxRain * 0.8);
  const tag = highEst >= 33 ? "Hot" : temp < 7 ? "Cold" : wet ? "Rainy" : band === "ideal" ? "Ideal" : band === "good" ? "Pleasant" : band === "fair" ? "Mild" : "Cool";
  return { m, temp, rain, score, band, tag };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = resolveBestTime(slug);
  if (!p) return { title: "Best time to visit — not found" };
  const title = `Best Time to Visit ${p.name} — Month-by-Month Weather`;
  const description = `When is the best time to visit ${p.name}? A month-by-month guide to temperature and rainfall, with the ideal months to travel based on 10 years of climate data.`;
  const canonical = `${SITE_URL}/best-time-to-visit/${p.slug}`; // canonical slug folds exonym/alias inputs onto one URL
  return {
    title,
    description,
    // Cities resolve with their population; countries pass (pop=MAX). noindex the
    // small-town long tail so only substantive destinations carry an indexable guide.
    robots: seoRobots(p.pop),
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BestTimeToVisitPage({ params }: Props) {
  const { slug } = await params;
  const p = resolveBestTime(slug);
  if (!p) notFound();

  const year = new Date().getUTCFullYear();
  // Fetch the climate brief DIRECTLY from ERA5 (not via SITE_URL/api/climate, which points
  // at prod and fails in dev → the old data-less fallback) plus a live 15-day outlook.
  const [clim, forecast] = await Promise.all([
    getClimateBriefDirect(p.lat, p.lon, year).catch(() => null),
    getForecastDirect(p.lat, p.lon).catch(() => null),
  ]);

  // No ERA5 data (climate upstream briefly unreachable) → render a useful fallback that
  // links onward, NOT a 404 (a transient failure should never produce a 404).
  if (!clim) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "" }, { name: `Best time to visit ${p.name}`, url: `/best-time-to-visit/${p.slug}` }]),
      geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode }),
      webPageLd({ path: `/best-time-to-visit/${p.slug}`, name: `Best Time to Visit ${p.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="space-y-5 pb-6">
        <SetPagePlace name={p.name} countryCode={p.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">Best time to visit · {p.name}</span>
        </nav>
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Time to Visit {p.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">The travel-timing guide for {p.name} is being prepared — meanwhile, explore the live weather.</p>
        </header>
        <div className="flex flex-wrap gap-2">
          <Link href={`/climate/${p.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate &amp; averages</Link>
        </div>
      </div>
    );
  }

  const temps = clim.monthlyTempNormal;
  const precs = clim.monthlyPrecipNormal;
  const validTemps = temps.filter(nn);
  const validPrec = precs.filter(nn);
  const maxRain = validPrec.length ? Math.max(...validPrec) : 0;
  const tMin = validTemps.length ? Math.min(...validTemps) : 0;
  const tMax = validTemps.length ? Math.max(...validTemps) : 0;

  const evals = temps.map((t, m) => evalMonth(m, t, precs[m], maxRain));

  // "Best window" = the ideal-band months; if none reach Ideal (always-hot or always-cold
  // places), fall back to the three highest-scoring months so the page still recommends.
  let best = evals.filter((e) => e.band === "ideal");
  if (!best.length) best = [...evals].sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.m - b.m);
  const bestMonths = best.map((e) => e.m);
  const bestNames = bestMonths.map((m) => MONTHS_LONG[m]);
  const avgBest = bestMonths.length ? Math.round(mean(bestMonths.map((m) => temps[m] ?? 0))) : null;
  const bestScore = best.length ? Math.round(mean(best.map((e) => e.score))) : 0;

  // Driest / wettest / warmest / coolest month labels for the prose + FAQ.
  const driest = validPrec.length ? evals.filter((e) => nn(e.rain)).sort((a, b) => (a.rain as number) - (b.rain as number))[0] : null;
  const warmestMonth = validTemps.length ? evals.filter((e) => nn(e.temp)).sort((a, b) => (b.temp as number) - (a.temp as number))[0] : null;
  const coolestMonth = validTemps.length ? evals.filter((e) => nn(e.temp)).sort((a, b) => (a.temp as number) - (b.temp as number))[0] : null;

  // Seasons, hemisphere-aware (Dec–Feb is Winter in the north but Summer in the south).
  const south = p.lat < 0;
  const seasonLabel: Record<Season, string> = south
    ? { DJF: "Summer", MAM: "Autumn", JJA: "Winter", SON: "Spring" }
    : { DJF: "Winter", MAM: "Spring", JJA: "Summer", SON: "Autumn" };
  const seasonKeys: Season[] = south ? ["JJA", "SON", "DJF", "MAM"] : ["DJF", "MAM", "JJA", "SON"];
  const seasons = seasonKeys.map((k) => {
    const ms = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((m) => seasonOf(m) === k);
    const st = ms.map((m) => temps[m]).filter(nn);
    const sr = ms.map((m) => precs[m]).filter(nn);
    const sc = Math.round(mean(ms.map((m) => evals[m].score)));
    const band: Band = sc >= 75 ? "ideal" : sc >= 55 ? "good" : sc >= 38 ? "fair" : "avoid";
    return { name: seasonLabel[k], months: ms, avgTemp: st.length ? Math.round(mean(st)) : null, rain: sr.length ? Math.round(sr.reduce((s, x) => s + x, 0)) : null, score: sc, band };
  });

  const tempBars = temps.map((t, m) => ({ label: MONTHS_SHORT[m], value: nn(t) ? Math.max(0, round(t)) : 0, color: BAND_COLOR[evals[m].band] }));
  const rainBars = precs.map((r, m) => ({ label: MONTHS_SHORT[m], value: nn(r) ? Math.max(0, round(r)) : 0, color: ACCENTS.info }));

  // Live 15-day outlook (the "coming days/weeks" the climate section can't show).
  const outlook = (forecast?.daily ?? []).slice(0, 15).map((d) => ({
    date: new Date(`${d.date}T00:00:00Z`),
    code: d.weatherCode,
    hi: round(d.tempMax),
    lo: round(d.tempMin),
    pop: round(d.precipitationProbability),
  }));

  const summary = bestNames.length
    ? `The best time to visit ${p.name} is ${listMonths(bestNames)}, when average temperatures sit around ${avgBest}°C with comfortable, drier conditions. Below: a live two-week outlook, a month-by-month breakdown and the seasonal picture — all from the last 10 years of climate data.`
    : `A month-by-month temperature and rainfall guide for ${p.name}, based on the last 10 years of climate data.`;

  const th = clim.thresholdNormal;
  const faqs = [
    { q: `When is the best time to visit ${p.name}?`, a: summary },
    { q: `What is the weather like in ${p.name} year-round?`, a: `Average monthly temperatures in ${p.name} range from ${round(tMin)}°C in ${coolestMonth ? MONTHS_LONG[coolestMonth.m] : ""} to ${round(tMax)}°C in ${warmestMonth ? MONTHS_LONG[warmestMonth.m] : ""}. On average ${p.name} sees about ${round(th.summer)} warm days (≥25°C) and ${round(th.hot)} hot days (≥30°C) a year.` },
    { q: `Which month has the least rain in ${p.name}?`, a: driest ? `${MONTHS_LONG[driest.m]} is typically the driest month in ${p.name}, averaging about ${round(driest.rain as number)} mm of rainfall.` : `Rainfall in ${p.name} is spread fairly evenly across the year.` },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: `Best time to visit ${p.name}`, url: `/best-time-to-visit/${p.slug}` }]),
    geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode }),
    webPageLd({ path: `/best-time-to-visit/${p.slug}`, name: `Best Time to Visit ${p.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={p.name} countryCode={p.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Best time to visit · {p.name}</span>
      </nav>

      <header className="animate-rise flex items-start gap-3.5 sm:gap-4">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14" style={{ background: `${ACCENTS.good}1c`, color: ACCENTS.good, boxShadow: `inset 0 0 0 1px ${ACCENTS.good}40` }}>
          <CalendarCheck className="size-6 sm:size-7" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Time to Visit {p.name}</h1>
          <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
        </div>
      </header>

      {/* Verdict hero — the recommended travel window at a glance. */}
      {bestNames.length > 0 && (
        <section className="animate-rise relative overflow-hidden rounded-3xl glass p-5" style={{ boxShadow: `inset 0 0 0 1px ${ACCENTS.good}30` }}>
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full opacity-20 blur-3xl" style={{ background: ACCENTS.good }} />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: ACCENTS.good }}>
                <Sparkles className="size-3.5" aria-hidden="true" /> Best window to go
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {bestNames.map((n, i) => (
                  <span key={n} className="animate-rise rounded-full px-3 py-1 text-sm font-semibold" style={{ background: `${ACCENTS.good}1f`, color: ACCENTS.good, animationDelay: `${i * 0.04}s` }}>{n}</span>
                ))}
              </div>
              {avgBest != null && (
                <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-dim tnum">
                  <span className="inline-flex items-center gap-1"><Thermometer className="size-3.5" aria-hidden="true" />~{avgBest}°C average</span>
                  {driest && <span className="inline-flex items-center gap-1"><Umbrella className="size-3.5" aria-hidden="true" />{MONTHS_SHORT[driest.m]} is driest</span>}
                  <span className="inline-flex items-center gap-1"><Sun className="size-3.5" aria-hidden="true" />{round(th.summer)} warm days/yr</span>
                </p>
              )}
            </div>
            <div className="shrink-0 text-center">
              <div className="grid size-16 place-items-center rounded-2xl" style={{ background: `${ACCENTS.good}14`, boxShadow: `inset 0 0 0 1px ${ACCENTS.good}33` }}>
                <span className="text-2xl font-bold tnum" style={{ color: ACCENTS.good }}>{bestScore}</span>
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-ink-dim">Comfort<InfoTip label="A 0–100 travel-comfort score for the recommended months, blending pleasant daytime temperatures with low rainfall. 75+ is ideal; it dips when a month is too hot, too cold or too wet." /></div>
            </div>
          </div>
        </section>
      )}

      {/* Live two-week outlook — the near-term reality check the normals can't give. */}
      {outlook.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">The next two weeks in {p.name}</h2>
            <span className="rounded-full bg-veil-strong px-2 py-0.5 text-[10px] font-medium text-ink-dim">Live forecast</span>
          </div>
          <div className="mt-3 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {outlook.map((d, i) => {
              const cond = conditionLabel(weatherInfo(d.code).kind, "en");
              return (
                <div key={i} className="flex w-[52px] shrink-0 flex-col items-center gap-1 rounded-xl bg-white/[0.04] py-2">
                  <span className="text-[10px] font-medium text-ink-dim">{d.date.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" })}</span>
                  <AnimatedWeatherIcon code={d.code} isDay temp={d.hi} label={cond} className="size-7" />
                  <span className="text-xs font-semibold text-ink tnum"><span className={hotCls("", d.hi)} style={hotStyle(d.hi)}>{d.hi}°</span></span>
                  <span className="text-[10px] text-ink-dim tnum">{d.lo}°</span>
                  <span className="inline-flex items-center gap-0.5 text-[9px] text-cold tnum"><Droplets className="size-2.5" aria-hidden="true" />{d.pop}%</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Month-by-month — the data table at the heart of the page. */}
      <section className="rounded-3xl glass p-5">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">Month-by-month weather<InfoTip label="Each month's average temperature and rainfall, rated for travel: Ideal (comfortable & dry), Pleasant, Mild, Hot, Cold or Rainy. Built from the last 10 years of climate data." /></h2>
        <p className="mt-1 text-[11px] text-ink-dim">Average temperature and rainfall for each month, rated for travel comfort. Based on the {clim.baseline} climate normals.</p>
        <ol className="mt-3 space-y-1.5">
          {evals.map((e) => {
            const bar = BAND_COLOR[e.band];
            const tag = TAG_COLOR[e.tag] ?? bar;
            return (
              <li key={e.m} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2 transition hover:bg-white/[0.06]">
                <span className="w-9 shrink-0 text-xs font-semibold text-ink-soft">{MONTHS_SHORT[e.m]}</span>
                <span className="w-14 shrink-0 text-sm font-semibold tnum" style={hotStyle(e.temp ?? 0)}>{nn(e.temp) ? `${round(e.temp)}°` : "—"}</span>
                <span className="hidden w-16 shrink-0 items-center gap-1 text-xs text-cold tnum sm:inline-flex"><Droplets className="size-3" aria-hidden="true" />{nn(e.rain) ? `${round(e.rain)}mm` : "—"}</span>
                <span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-veil-strong sm:block" aria-hidden="true">
                  <span className="block h-full rounded-full" style={{ width: `${e.score}%`, background: bar }} />
                </span>
                <span className="ms-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:ms-0" style={{ background: `${tag}1f`, color: tag }}>{e.tag}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Charts — temperature (comfort-coloured) + rainfall side by side. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl glass p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Thermometer className="size-4 text-hot" aria-hidden="true" />Average temperature</h2>
          <div className="mt-3"><AnimatedBars bars={tempBars} unit="°" height={72} /></div>
          <p className="mt-3 text-[11px] text-ink-dim">Green months are the most comfortable to visit.</p>
        </section>
        <section className="rounded-3xl glass p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Umbrella className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />Average rainfall</h2>
          <div className="mt-3"><AnimatedBars bars={rainBars} unit="mm" height={72} /></div>
          <p className="mt-3 text-[11px] text-ink-dim">Monthly precipitation total, in millimetres.</p>
        </section>
      </div>

      {/* Seasonal overview — the four-season picture, hemisphere-aware. */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Season by season</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {seasons.map((s) => {
            const col = BAND_COLOR[s.band];
            return (
              <div key={s.name} className="rounded-2xl bg-white/[0.03] p-3.5" style={{ boxShadow: `inset 0 0 0 1px ${col}26` }}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{s.name}</span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${col}1f`, color: col }}>{BAND_LABEL[s.band]}</span>
                </div>
                <div className="mt-2 flex items-baseline gap-1 tnum">
                  <span className="text-2xl font-bold" style={hotStyle(s.avgTemp ?? 0)}>{s.avgTemp != null ? `${s.avgTemp}°` : "—"}</span>
                  <span className="text-[11px] text-ink-dim">avg</span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-ink-dim tnum"><Droplets className="size-3" aria-hidden="true" />{s.rain != null ? `${s.rain} mm` : "—"} · {s.months.map((m) => MONTHS_SHORT[m]).join(" ")}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Climate deep-dive — the record extremes + a decadal warming line. */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">The climate in detail</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat icon={<Flame className="size-4" style={{ color: ACCENTS.hot }} aria-hidden="true" />} label="Hottest day (10 yr)" value={clim.warmest ? `${round(clim.warmest.value)}°` : "—"} sub={clim.warmest ? new Date(`${clim.warmest.date}T00:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }) : ""} />
          <Stat icon={<Snowflake className="size-4" style={{ color: ACCENTS.cold }} aria-hidden="true" />} label="Coldest day (10 yr)" value={clim.coldest ? `${round(clim.coldest.value)}°` : "—"} sub={clim.coldest ? new Date(`${clim.coldest.date}T00:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }) : ""} />
          <Stat icon={<Sun className="size-4" style={{ color: ACCENTS.mod }} aria-hidden="true" />} label="Warm days / year" value={`${round(th.summer)}`} sub="≥ 25°C" />
          <Stat icon={<Umbrella className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />} label="Wettest day (10 yr)" value={clim.wettest ? `${round(clim.wettest.value)} mm` : "—"} sub={clim.wettest ? new Date(`${clim.wettest.date}T00:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }) : ""} />
        </div>
        {clim.trend && Math.abs(clim.trend.slopePerDecade) >= 0.05 && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-dim">
            <TrendingUp className="size-3.5" style={{ color: ACCENTS.warn }} aria-hidden="true" />
            {p.name} has warmed about {clim.trend.slopePerDecade > 0 ? "+" : ""}{clim.trend.slopePerDecade}°C per decade since {clim.trend.firstYear} ({clim.trend.totalChange > 0 ? "+" : ""}{clim.trend.totalChange}°C over the record).
          </p>
        )}
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-dim">
          <ArrowUp className="size-3.5" aria-hidden="true" />Warmest month {warmestMonth ? `${MONTHS_LONG[warmestMonth.m]} (${round(warmestMonth.temp as number)}°C)` : "—"} · coolest {coolestMonth ? `${MONTHS_LONG[coolestMonth.m]} (${round(coolestMonth.temp as number)}°C)` : "—"}.
        </p>
      </section>

      <CitySuggestions lat={p.lat} lon={p.lon} basePath="/best-time-to-visit" heading="Best time to visit nearby cities" excludeName={p.name} />
      <NearbyCityLink lat={p.lat} lon={p.lon} countryCode={p.countryCode} />
      <AdInArticle />
      <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <div className="flex flex-wrap gap-2">
        <Link href={`/climate/${p.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Full climate &amp; averages</Link>
        <Link href={`/weather/${p.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Live weather in {p.name}</Link>
      </div>
      <Link href="/about" className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">Travel-timing guidance from 10 years of climate normals + a live 15-day forecast · Data: Open-Meteo / ECMWF ERA5.</Link>
    </div>
  );
}

/** One compact stat cell in the climate-detail grid. */
function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-ink-dim">{icon}<span className="truncate">{label}</span></div>
      <div className="mt-1 text-lg font-bold text-ink tnum">{value}</div>
      {sub && <div className="text-[10px] text-ink-dim">{sub}</div>}
    </div>
  );
}
