"use client";

// Dedicated, data-rich client view for the Oktoberfest page (special-cased in
// event-weather/[slug]). The server fetches the fest edition dates + a per-day weather
// series (climatology, upgraded to a live forecast near the date) and emits English
// JSON-LD; this renders the user-facing content in the APP locale (useLocale), so a
// German user sees German while Googlebot (default 'en') sees English matching the LD.
import Link from "next/link";
import { tint } from "@/lib/colors";
import { m as motion, useReducedMotion } from "framer-motion";
import { CalendarDays, MapPin, Clock, Users, Beer, Droplets, Wind, Cloud, Sun, Moon, Umbrella, Footprints, Banknote, Thermometer, Shirt, ChevronDown } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useLocation } from "@/lib/location-context";
import { dtf } from "@/lib/intl-cache";
import { compass, fmtNum, fmtPercent, fmtSpeed, fmtTemp, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, weatherKind, kindAccent } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { icuFormat } from "@/lib/i18n-plural";
import { SummaryChevron } from "@/components/ui/summary";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Flag } from "@/components/ui/Flag";
import { AdInArticle } from "@/components/ads";
import { OktoberfestScene } from "@/components/seo/OktoberfestScene";
import { OktoberfestTrend } from "@/components/seo/OktoberfestTrend";
import type { FestDay, FestPlaceLink, FestPlaceGroup } from "@/lib/seo/oktoberfest";
import { FaqList } from "@/components/seo/FaqList";
import { frInterpolate } from "@/lib/seo/fr-liaison";
import { numRange, wideRange } from "@/lib/i18n-punctuation";

export interface OktoberfestFacts {
  firstHeld: number;
  visitorsMillions: number;
  areaHectares: number;
  bigTents: number;
  tappingHour: number;
  tentOpenWeekday: string;
  tentCloseWeekday: string;
  tentOpenWeekend: string;
  litresPerStein: number;
}
export interface OktoberfestVenue {
  name: string; city: string; country: string; countryCode: string;
  street: string; postalCode: string; lat: number; lon: number;
}
export interface OktoberfestViewProps {
  year: number;
  start: string; // ISO
  end: string; // ISO
  /** Whole-number days since UTC epoch for today, start and end — computed on the server so
   *  the countdown is deterministic (no client clock skew / hydration mismatch). */
  todayEpochDay: number;
  days: FestDay[];
  facts: OktoberfestFacts;
  venue: OktoberfestVenue;
  /** Ready-built href to the host city's weather page (server-computed), or null. */
  cityHref: string | null;
  /** Curated onward links (Bavarian cities, lake towns, nearby places), server-resolved. */
  places: FestPlaceLink[];
  children?: React.ReactNode;
}

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string | number>, lang?: string) =>
  // French contracts the word in front of the slot — see lib/seo/fr-liaison.
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => String(p[k] ?? ""));
const epochDay = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

export function OktoberfestView({ year, start, end, todayEpochDay, days, facts, venue, cityHref, places, children }: OktoberfestViewProps) {
  const { t, tag, code } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 12 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const lCity = localizedCity(venue.city, code, venue.countryCode);
  const lCountry = localizedCountry(venue.countryCode, code, venue.country);

  const dfLong = dtf(tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const dfRange = dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" });
  const dfWeekday = dtf(tag, { weekday: "short", timeZone: "UTC" });
  const dfDay = dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" });
  const D = (iso: string) => new Date(`${iso}T00:00:00Z`);

  const startED = epochDay(start);
  const endED = epochDay(end);
  const durationDays = endED - startED + 1;
  const daysUntil = startED - todayEpochDay;

  // Countdown copy: upcoming / happening now / just finished.
  const countdown =
    daysUntil > 0
      ? // ICU plural: picks the grammatically-correct day form per language and localizes
        // the number (fixes "in 1 Tagen", Slavic paucal, Romanian "de zile", …).
        icuFormat(t("okt.countdownIn"), { days: daysUntil }, tag)
      : todayEpochDay <= endED
        ? t("okt.countdownNow")
        : t("okt.countdownEnded");

  // Fest-wide averages for the "what to expect" band (ignore null cards).
  const nums = (sel: (d: FestDay) => number | null) => days.map(sel).filter((x): x is number => x != null);
  const avg = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const avgMax = avg(nums((d) => d.tempMax));
  const avgMin = avg(nums((d) => d.tempMin));
  const avgRainProb = avg(nums((d) => d.rainProb));
  const avgWind = avg(nums((d) => d.windMax));
  // Expected number of rainy days = Σ daily rain probability (honest vs. counting every
  // day over a loose threshold, which overstates it for a climatologically damp fortnight).
  const wetDays = Math.round(nums((d) => d.rainProb).reduce((s, x) => s + x, 0) / 100);
  const anyLive = days.some((d) => d.source === "forecast");

  // Highlight the standout days: warmest afternoon and wettest day (drives the grid rings).
  const warmDays = days.filter((d) => d.tempMax != null);
  const wetCand = days.filter((d) => d.rainProb != null);
  const warmestDate = warmDays.length ? warmDays.reduce((a, b) => ((b.tempMax as number) > (a.tempMax as number) ? b : a)).date : null;
  const wettestDate = wetCand.length ? wetCand.reduce((a, b) => ((b.rainProb as number) > (a.rainProb as number) ? b : a)).date : null;

  // Weekend vs. weekday split — the Wiesn's busiest days are its weekends, so a visitor
  // planning around Sat/Sun wants their typical weather apart from the quieter weekdays.
  const isWeekend = (iso: string) => { const dow = new Date(`${iso}T00:00:00Z`).getUTCDay(); return dow === 0 || dow === 6; };
  const split = (weekend: boolean) => {
    const set = days.filter((d) => isWeekend(d.date) === weekend);
    const t = set.map((d) => d.tempMax).filter((x): x is number => x != null);
    const r = set.map((d) => d.rainProb).filter((x): x is number => x != null);
    return {
      count: set.length,
      high: t.length ? t.reduce((s, x) => s + x, 0) / t.length : null,
      rain: r.length ? r.reduce((s, x) => s + x, 0) / r.length : null,
    };
  };
  const weekend = split(true);
  const weekday = split(false);
  const showSplit = weekend.count > 0 && weekday.count > 0 && weekend.high != null && weekday.high != null;

  // "Best day to go" — a simple comfort score favouring a warm, dry, calm day. Distinct
  // from the warmest-day highlight (which ignores rain/wind).
  const scored = days
    .filter((d) => d.tempMax != null)
    .map((d) => ({ d, score: (d.tempMax as number) - (d.rainProb ?? 0) * 0.4 - Math.max(0, (d.windMax ?? 0) - 20) * 0.3 }));
  const bestDay = scored.length ? scored.reduce((a, b) => (b.score > a.score ? b : a)).d : null;

  // Data-driven packing list — the always-true basics plus climate-conditional items.
  const packTips: Array<{ Icon: typeof Sun; text: string }> = [{ Icon: Shirt, text: t("okt.packLayers") }];
  if (avgMin != null && avgMin <= 9) packTips.push({ Icon: Thermometer, text: t("okt.packWarm") });
  if ((avgRainProb != null && avgRainProb >= 40) || wetDays >= Math.ceil(days.length / 2)) packTips.push({ Icon: Umbrella, text: t("okt.packRain") });
  if (avgMax != null && avgMax >= 20) packTips.push({ Icon: Sun, text: t("okt.packSun") });
  packTips.push({ Icon: Footprints, text: t("okt.packShoes") });
  packTips.push({ Icon: Banknote, text: t("okt.packCash") });

  // FAQ (localized) — the SAME params the server feeds the English JSON-LD.
  const fp = {
    year,
    city: lCity,
    country: lCountry,
    start: dfLong.format(D(start)),
    end: dfLong.format(D(end)),
    max: avgMax != null ? fmtTemp(avgMax, units, true, tag) : "—",
    min: avgMin != null ? fmtTemp(avgMin, units, true, tag) : "—",
    wet: wetDays,
    total: days.length,
  };
  const faqs = [
    { q: interp(t("okt.faqQ1"), fp, code), a: interp(t("okt.faqA1"), fp, code) },
    { q: interp(t("okt.faqQ2"), fp, code), a: interp(t("okt.faqA2"), fp, code) },
    { q: interp(t("okt.faqQ3"), fp, code), a: interp(t("okt.faqA3"), fp, code) },
  ];

  const night = false;

  return (
    <motion.div className="space-y-4 pb-6" variants={container} initial="hidden" animate="show">
      <motion.nav variants={item} className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="crumb-link">{t("ev.home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={localePath("/country/germany", code)} className="crumb-link">{lCountry}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t("okt.crumb")} {year}</span>
      </motion.nav>

      {/* Hero — animated Bavarian scene with the title + dates overlaid. */}
      <motion.header variants={item} className="relative">
        <OktoberfestScene night={night} />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end rounded-3xl bg-gradient-to-t from-black/55 via-black/10 to-transparent p-5">
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow text-balance hyphens-auto break-words sm:text-4xl">
            {interp(t("okt.title"), { year }, code)}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/90">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden="true" />{wideRange(dfRange.format(D(start)), dfLong.format(D(end)), tag)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden="true" />{venue.name}, {lCity}</span>
          </p>
          <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Clock className="size-3.5" aria-hidden="true" />{countdown}
          </span>
        </div>
      </motion.header>

      <motion.p variants={item} className="text-sm leading-relaxed text-ink-soft">
        {interp(t("okt.lead"), { year, city: lCity, country: lCountry, first: facts.firstHeld }, code)}
      </motion.p>

      {/* Facts strip */}
      <motion.dl variants={item} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {([
          [CalendarDays, t("okt.factDates"), wideRange(dfDay.format(D(start)), dfDay.format(D(end)), tag)],
          [Clock, t("okt.factDuration"), interp(t("okt.daysVal"), { n: durationDays }, code)],
          [MapPin, t("okt.factVenue"), `${venue.name}, ${lCity}`],
          [Users, t("okt.factVisitors"), interp(t("okt.visitorsVal"), { n: facts.visitorsMillions }, code)],
        ] as const).map(([Icon, k, v]) => (
          <div key={k} className="inset-surface rounded-2xl px-3.5 py-3">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim">
              <Icon className="size-3.5 text-brand" aria-hidden="true" />{k}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </motion.dl>

      <motion.div variants={item}><AdInArticle /></motion.div>

      {/* What to expect — fest-wide averages */}
      {avgMax != null && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-expect-title">
          <h2 id="oktoberfest-view-okt-expect-title" className="text-sm font-semibold text-ink">{t("okt.expectTitle")}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            {interp(t("okt.expectBody"), {
              city: lCity,
              max: fmtTemp(avgMax, units, true, tag),
              min: avgMin != null ? fmtTemp(avgMin, units, true, tag) : "—",
              wet: wetDays,
              total: days.length,
            }, code)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {([
              [Sun, t("okt.avgHigh"), avgMax != null ? fmtTemp(avgMax, units, true, tag) : "—"],
              [Moon, t("okt.avgLow"), avgMin != null ? fmtTemp(avgMin, units, true, tag) : "—"],
              [Droplets, t("okt.rainChance"), avgRainProb != null ? fmtPercent(round(avgRainProb), tag) : "—"],
              [Wind, t("okt.avgWind"), avgWind != null ? `${fmtSpeed(avgWind, units, tag)} ${speedUnit(units, tag)}` : "—"],
            ] as const).map(([Icon, k, v]) => (
              <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim">
                  <Icon className="size-3.5 text-brand" aria-hidden="true" />{k}
                </dt>
                <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Weekend vs. weekday — the busiest days vs. the quieter ones */}
      {showSplit && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-wx-title">
          <h2 id="oktoberfest-view-okt-wx-title" className="text-sm font-semibold text-ink">{t("okt.wxTitle")}</h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {([
              [t("okt.wxWeekend"), weekend],
              [t("okt.wxWeekday"), weekday],
            ] as const).map(([label, s]) => (
              <div key={label} className="inset-surface rounded-2xl px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{label}</span>
                  <span className="tnum rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-ink-dim" aria-hidden="true">×{fmtNum(s.count, tag)}</span>
                </div>
                <div className="mt-2 flex items-center gap-5 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-ink-soft">
                    <Sun className="size-4 text-hot" aria-hidden="true" />
                    <span className={hotCls("tnum", s.high ?? 0)} style={hotStyle(s.high ?? 0)}>{s.high != null ? fmtTemp(s.high, units, true, tag) : "—"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-soft">
                    <Droplets className="size-4 text-brand" aria-hidden="true" />
                    <span className="tnum">{s.rain != null ? fmtPercent(round(s.rain), tag) : "—"}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Animated temperature + rain trend across the whole fest */}
      <motion.div variants={item}>
        <OktoberfestTrend days={days} title={interp(t("okt.trendTitle"), { year }, code)} labelTemp={t("okt.tempRange")} labelRain={t("okt.rainChance")} />
      </motion.div>

      {/* Day-by-day weather grid — one card per fest day */}
      <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-grid-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="oktoberfest-view-okt-grid-title" className="text-sm font-semibold text-ink">{interp(t("okt.gridTitle"), { year }, code)}</h2>
          <span className="text-[11px] text-ink-dim">{anyLive ? t("okt.gridSubLive") : t("okt.gridSubTypical")}</span>
        </div>
        {bestDay && (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-brand/10 px-3.5 py-2.5 text-sm">
            <span className="font-semibold text-brand">{t("okt.bestDay")}</span>
            <span className="text-ink">{dfWeekday.format(D(bestDay.date))} {dfDay.format(D(bestDay.date))}</span>
            <span className="text-ink-dim">·</span>
            <span className="tnum text-ink-soft">{bestDay.tempMax != null ? fmtTemp(bestDay.tempMax, units, true, tag) : "—"}</span>
            <span className="tnum text-ink-soft">· {bestDay.rainProb != null ? fmtPercent(round(bestDay.rainProb), tag) : "—"} {t("okt.rainChance")}</span>
          </div>
        )}
        <motion.div
          className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {days.map((d) => {
            const isWarmest = d.date === warmestDate;
            const isWettest = d.date === wettestDate;
            const ring = isWarmest ? "ring-1 ring-hot/50" : isWettest ? "ring-1 ring-brand/50" : "";
            const accent = d.weatherCode != null ? kindAccent(weatherKind(d.weatherCode)) : "#9fb2d6";
            return (
            <motion.article
              key={d.date}
              variants={item}
              className={`inset-surface rounded-2xl p-3 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/15 ${ring}`}
            >
              <details className="group/day">
                <summary className="group flex cursor-pointer list-none flex-col gap-2 marker:hidden [&::-webkit-details-marker]:hidden">
                  {/* Badge UNDER the date, as EventDaysGrid does since 12.09.2026: beside it, badge and
                      chevron left "19. Sept." ~20 px too little on a 390 px phone (15.09.2026). */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink-soft">{dfWeekday.format(D(d.date))}</div>
                      <div className="whitespace-nowrap text-sm font-semibold text-ink">{dfDay.format(D(d.date))}</div>
                      <span className={`mt-1 inline-flex w-fit rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${d.source === "forecast" ? "bg-brand/20 text-brand" : "bg-veil-strong text-ink-dim"}`}>
                        {d.source === "forecast" ? t("okt.badgeForecast") : t("okt.badgeTypical")}
                      </span>
                    </div>
                    <SummaryChevron rotateClass="group-open/day:rotate-180" />
                  </div>
                  {(isWarmest || isWettest) && (
                    <span className={`inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${isWarmest ? "bg-hot/15 text-hot" : "bg-brand/15 text-brand"}`}>
                      {isWarmest ? t("okt.dayWarmest") : t("okt.dayWettest")}
                    </span>
                  )}

                  <div className="flex items-center gap-2.5">
                    {d.weatherCode != null && (
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${tint(accent, 12)}` }}>
                        <WeatherIcon code={d.weatherCode} className="size-6" style={{ color: accent }} />
                      </span>
                    )}
                    <div className="min-w-0">
                      {d.weatherCode != null && (
                        <div className="truncate text-xs text-ink-soft">{localizedCondition(d.weatherCode, code)}</div>
                      )}
                      <div className="tnum -mt-0.5 flex items-baseline gap-1">
                        <span className={hotCls("text-xl font-bold text-ink", d.tempMax ?? 0)} style={hotStyle(d.tempMax ?? 0)}>
                          {d.tempMax != null ? fmtTemp(d.tempMax, units, false, tag) : "—"}°
                        </span>
                        <span className="text-sm font-medium text-ink-dim">
                          {d.tempMin != null ? fmtTemp(d.tempMin, units, false, tag) : "—"}°
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-0.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                    <div className="flex items-center gap-1" title={t("okt.metricRain")}>
                      <Droplets className="size-3.5 text-brand" aria-hidden="true" />
                      <span className="tnum">{d.rainProb != null ? fmtPercent(round(d.rainProb), tag) : "—"}</span>
                    </div>
                    <div className="flex items-center gap-1" title={t("okt.metricWind")}>
                      <Wind className="size-3.5 text-brand" aria-hidden="true" />
                      <span className="tnum">
                        {d.windMax != null ? fmtSpeed(d.windMax, units, tag) : "—"}
                        {d.windDir != null ? ` ${compass(d.windDir, code)}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-1" title={t("okt.metricClouds")}>
                      <Cloud className="size-3.5 text-brand" aria-hidden="true" />
                      <span className="tnum">{d.cloudCover != null ? fmtPercent(round(d.cloudCover), tag) : "—"}</span>
                    </div>
                    <div className="flex items-center gap-1" title={t("okt.metricRainMm")}>
                      <span className="text-brand" aria-hidden="true">≈</span>
                      <span className="tnum">{d.rainMm != null ? `${fmtNum(d.rainMm, tag)} mm` : "—"}</span>
                    </div>
                  </dl>

                  <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-ink-dim transition group-open/day:text-brand">
                    <ChevronDown className="size-3 transition group-open/day:rotate-180" aria-hidden="true" />{t("okt.detailMore")}
                  </span>
                </summary>

                {/* Expanded detail: extra daily metrics + (live days) an hourly strip */}
                <div className="mt-2 space-y-2 border-t border-white/[0.06] pt-2 text-[11px] text-ink-soft">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1" title={t("okt.metricGust")}>
                      <Wind className="size-3.5 text-brand" aria-hidden="true" />{t("okt.metricGust")}:{" "}
                      <span className="tnum">{d.windGustMax != null ? `${fmtSpeed(d.windGustMax, units, tag)} ${speedUnit(units, tag)}` : "—"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1" title={t("okt.metricSun")}>
                      <Sun className="size-3.5 text-hot" aria-hidden="true" />{t("okt.metricSun")}:{" "}
                      <span className="tnum">{d.sunshineHours != null ? `${fmtNum(d.sunshineHours, tag)} h` : "—"}</span>
                    </span>
                  </div>
                  {d.hours && d.hours.length > 0 && (
                    <div className="flex gap-1 overflow-x-auto pb-1">
                      {d.hours.map((h) => (
                        <div key={h.t} className="flex shrink-0 flex-col items-center gap-0.5 rounded-lg bg-white/5 px-1.5 py-1">
                          <span className="text-[10px] text-ink-dim">{h.t.slice(11, 16)}</span>
                          <WeatherIcon code={h.weatherCode} className="size-3.5 text-ink-soft" />
                          <span className="tnum text-[10px] font-medium text-ink">{fmtTemp(h.temp, units, false, tag)}°</span>
                          <span className="tnum text-[10px] text-brand">{fmtNum(h.precipProb, tag)}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            </motion.article>
            );
          })}
        </motion.div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-dim">{t("okt.gridNote")}</p>
      </motion.section>

      {/* Data-driven packing list — basics + climate-conditional items */}
      <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-pack-title">
        <h2 id="oktoberfest-view-okt-pack-title" className="text-sm font-semibold text-ink">{t("okt.packTitle")}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {packTips.map(({ Icon, text }) => (
            <li key={text} className="inset-surface flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5">
              <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
              <span className="text-sm text-ink-soft">{text}</span>
            </li>
          ))}
        </ul>
      </motion.section>

      {/* Venue */}
      <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-where-title">
        <h2 id="oktoberfest-view-okt-where-title" className="text-sm font-semibold text-ink">{t("okt.whereTitle")}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {interp(t("okt.whereBody"), { venue: venue.name, area: facts.areaHectares, city: lCity, country: lCountry, tents: facts.bigTents }, code)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-ink-soft">
            <MapPin className="size-3.5 text-brand" aria-hidden="true" />{venue.name}, {venue.postalCode} {lCity}
          </span>
          {cityHref && (
            <Link href={cityHref} className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 font-medium text-brand transition hover:bg-brand/25">
              <Beer className="size-3.5" aria-hidden="true" />{interp(t("okt.cityWeatherLink"), { city: lCity }, code)}
            </Link>
          )}
        </div>
      </motion.section>

      {/* Good to know — practical facts (hours, tapping, beer, admission). Values are
          neutral (times, the Bavarian "O'zapft is!" quote, "1 L Maß") so only the short
          labels are localized. */}
      <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-know-title">
        <h2 id="oktoberfest-view-okt-know-title" className="text-sm font-semibold text-ink">{t("okt.knowTitle")}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {([
            [Beer, t("okt.knowTapping"), `„O'zapft is!" · ${facts.tappingHour}:00`],
            [Clock, t("okt.knowHours"), numRange(facts.tentOpenWeekday, facts.tentCloseWeekday, tag)],
            [Beer, t("okt.knowBeer"), `${fmtNum(facts.litresPerStein, tag)} L · Maß`],
            [Users, t("okt.knowAdmission"), t("okt.knowFree")],
          ] as const).map(([Icon, k, v]) => (
            <div key={k} className="inset-surface rounded-2xl px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim">
                <Icon className="size-3.5 text-brand" aria-hidden="true" />{k}
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </motion.section>

      {/* FAQ — mirrors the JSON-LD emitted by the server (same templates, localized here). */}
      <FaqList faqs={faqs} heading={t("ev.faqHeading")} />

      {/* Onward links — explore weather across Bavaria, its lakes and nearby regions */}
      {places.length > 0 && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-view-okt-places-title">
          <h2 id="oktoberfest-view-okt-places-title" className="text-sm font-semibold text-ink">{t("okt.placesTitle")}</h2>
          <div className="mt-3 space-y-3">
            {([
              ["cities", t("okt.placesCities")],
              ["lakes", t("okt.placesLakes")],
              ["nearby", t("okt.placesNearby")],
            ] as Array<[FestPlaceGroup, string]>).map(([g, label]) => {
              const list = places.filter((p) => p.group === g);
              if (!list.length) return null;
              return (
                <div key={g}>
                  <div className="text-[11px] font-medium text-ink-dim">{label}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {list.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        className="chip-icon"
                      >
                        {g === "nearby" && <Flag code={p.countryCode} />}
                        {localizedCity(p.name, code, p.countryCode)}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {children && <motion.div variants={item}>{children}</motion.div>}
    </motion.div>
  );
}
