"use client";

import { useEffect, useState, type ReactNode } from "react";
import { m as motion } from "framer-motion";
import {
  Bug,
  CloudFog,
  CloudLightning,
  CloudRain,
  Compass,
  Droplets,
  Flame,
  Leaf,
  Plane,
  Scissors,
  Snowflake,
  Sprout,
  Sun,
  SunMedium,
  Thermometer,
  TrendingDown,
  TrendingUp,
  MoveRight,
  Waves,
  Wind,
} from "lucide-react";
import { getProfessional, BAND, type ProInsights } from "@/lib/professional";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { compass, fmtClock, fmtNum, fmtPercent, fmtSpeed, fmtTemp, tempColor, tempInk, toDistance, unitsFor } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { CardEdge, type CardEdgeVariant } from "@/components/ui/CardEdge";
import { Gauge } from "@/components/ui/Gauge";
import { Sparkline } from "@/components/ui/Sparkline";
import { BarSeries } from "@/components/ui/BarSeries";
import { WindRose } from "@/components/ui/WindRose";
import { CountUp } from "@/components/ui/CountUp";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { fetchWithLkg } from "@/lib/lkg";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdRectangle } from "@/components/ads";
import { BRAND, ACCENTS, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { useLocationGate } from "@/lib/location-gate";

// Aviation flight categories are international ICAO/FAA abbreviations (VFR,
// MVFR, IFR, LIFR) — not translated, but their color comes from the shared ramp.
const CAT_COLOR: Record<string, string> = {
  VFR: BAND.good,
  MVFR: BAND.info,
  IFR: BAND.bad,
  LIFR: BAND.extreme,
};

// Wind-speed (km/h) → colour ramp for the rose petals: calm→gale.
const windColor = (kmh: number) =>
  kmh >= 50 ? ACCENTS.bad : kmh >= 28 ? ACCENTS.warn : kmh >= 12 ? BRAND : ACCENTS.teal;

// Signature easing used across the app's entrance animations.
const EASE = [0.2, 0.8, 0.2, 1] as const;
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const card = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  hover: { y: -5, transition: { duration: 0.2, ease: EASE } },
};

export function ProBoard() {
  const { place, units } = useLocation();
  const { t, tag } = useLocale();
  const [data, setData] = useState<ProInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);

  // Never fetch for the San-Francisco placeholder — wait for the real place.

  const deferred = useLocationGate(place.latitude, place.longitude);


  useEffect(() => {

    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
      if (ctrl.signal.aborted) return;
      const memKey = `pro:${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
      setLoading(true);
      setError(false);
    // Stale-while-error: on a rate-limited / network failure, serve the last good
    // board (flagged stale) instead of blanking; only a first-ever load with no cache
    // shows the recoverable error card.
    fetchWithLkg(memKey, () => getProfessional(place.latitude, place.longitude, ctrl.signal))
      .then(({ data, staleTs }) => {
        setStaleTs(staleTs);
        setData(data);
      })
      .catch((e) => {
        if (e?.name === "AbortError") return; // superseded / unmounted
        setError(true);
      })
        .finally(() => setLoading(false));
    });
    return () => ctrl.abort();
  }, [deferred, place.latitude, place.longitude, nonce]);

  if (error && !data) {
    return <ErrorState onRetry={() => setNonce((x) => x + 1)} />;
  }

  if (loading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-52 rounded-3xl glass" />
        ))}
      </div>
    );
  }

  const { solar, wind, agri, garden, aviation, marine, degreeDays, fire, uv, storm, vpd, fog, outlook } = data;
  // Localized wall-clock labels parallel to every series (all start at the
  // current hour), so the Sparkline scrub tooltip can show "value · time".
  const hourLabels = data.times.map((s) => fmtClock(s, tag));

  // Aggregate-strip derivations: the next-hours temperature tiles + the 24h
  // precipitation-window bars share the outlook block's localized hour labels.
  const outlookLabels = outlook.times.map((s) => fmtClock(s, tag));
  // The next six hours (v1.26.5). The card showed a 48-cell ribbon whose cells carried no
  // numbers plus three daypart tiles; it now shows the six hours themselves, each with its
  // temperature, and names the low and the high with their hour.
  const next = outlook.temp.slice(0, 6);
  const nextMax = next.length ? next.indexOf(Math.max(...next)) : -1;
  const nextMin = next.length ? next.indexOf(Math.min(...next)) : -1;
  const flat = nextMax < 0 || next[nextMax] === next[nextMin];
  const pop24 = outlook.pop.slice(0, 24);
  const popPeak = pop24.length ? Math.max(...pop24) : 0;
  // Wind-rose prevailing direction (the sector the wind blew from most often).
  const prevailingIdx = wind.rose.reduce((b, r, i, a) => (r.freq > a[b].freq ? i : b), 0);
  const prevailingDir = compass(prevailingIdx * 22.5, tag);
  const prevailingSpeed = wind.rose[prevailingIdx]?.speed ?? 0;
  const u = unitsFor(units, tag);
  const spd = u.speed;      // "km/h" | "км/ч" | "km/t" | … | "mph"
  const distLabel = u.distance; // "km" | "км" | "mi"

  const visibility = toDistance(aviation.visibilityKm, units);
  const waveImperial = units === "imperial";
  const waveValue = waveImperial ? marine.waveHeight * 3.28084 : marine.waveHeight;
  const waveUnit = waveImperial ? t("pro.unit.ft") : t("pro.unit.m");

  const ddTrend =
    degreeDays.trend === "rising"
      ? t("pro.dd.trendRising")
      : degreeDays.trend === "falling"
        ? t("pro.dd.trendFalling")
        : t("pro.dd.trendSteady");
  const ddMode = degreeDays.mode === "heating" ? t("pro.dd.modeHeating") : t("pro.dd.modeCooling");

  // Garden verdicts → localized text + a status colour from the shared band ramp.
  const gWater =
    garden.water === "yes" ? { text: t("pro.garden.waterYes"), color: BAND.high }
      : garden.water === "no" ? { text: t("pro.garden.waterNo"), color: BAND.good }
        : { text: t("pro.garden.waterMaybe"), color: BAND.info };
  const gFungus =
    garden.fungusRisk === "high" ? { text: t("pro.garden.fungusHigh"), color: BAND.bad }
      : garden.fungusRisk === "moderate" ? { text: t("pro.garden.fungusMod"), color: BAND.warn }
        : { text: t("pro.garden.fungusLow"), color: BAND.good };

  return (
    <>
      {staleTs != null && (
        <div className="mb-3 flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
      {/* Next 6 hours — six hour tiles (time · colour chip · temperature), the warmest and the
          coldest ringed and named, with their hour repeated in the line below. */}
      <motion.div variants={card} whileHover="hover" className="sm:col-span-2 lg:col-span-3">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={ACCENTS.warn} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.temp6.title")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-warn/10 text-warn transition-transform duration-300 group-hover:scale-110"><Thermometer className="size-4" /></span>
          </div>
          <ol className="mt-3 grid grid-cols-6 gap-1.5" aria-label={t("pro.temp6.title")}>
            {next.map((v, i) => {
              const hi = !flat && i === nextMax;
              const lo = !flat && i === nextMin;
              return (
                <li
                  key={i}
                  className={cn(
                    "inset-surface relative flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-1 pb-2 pt-2.5",
                    hi && "ring-1 ring-warn/60",
                    lo && "ring-1 ring-cold/60",
                    outlook.isDay[i] === false && "opacity-90",
                  )}
                >
                  <span className="tnum text-[10px] font-medium text-ink-dim">{outlookLabels[i]}</span>
                  <span className="h-1 w-6 rounded-full" style={{ background: tempColor(v) }} aria-hidden="true" />
                  <span className="tnum text-base font-semibold leading-none" style={{ color: tempInk(v) }}>
                    {fmtTemp(v, units, false, tag)}°
                  </span>
                  {(hi || lo) && (
                    <span className={cn("text-[10px] font-semibold uppercase leading-none tracking-wide", hi ? "text-warn" : "text-cold")}>
                      {hi ? t("chart.high") : t("chart.low")}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {!flat && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-dim">
              <span className="tnum whitespace-nowrap">
                {t("chart.low")} <span className="font-semibold text-ink-soft">{fmtTemp(next[nextMin], units, true, tag)}</span> · {outlookLabels[nextMin]}
              </span>
              <span className="tnum whitespace-nowrap">
                {t("chart.high")} <span className="font-semibold text-ink-soft">{fmtTemp(next[nextMax], units, true, tag)}</span> · {outlookLabels[nextMax]}
              </span>
            </div>
          )}
        </GlassCard>
      </motion.div>

      <SectionHeader label={t("pro.grp.energy")} />

      {/* Renewable summary */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard strong className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={BRAND} edge="aurora" />
          <CardLabel>{t("pro.sec.renewable")}</CardLabel>
          {/* Modern dual 24h generation profile: solar (amber, filled area) and
              wind (cyan line) overlaid — each scaled to its own range so the
              SHAPE/timing of both renewables reads at a glance. */}
          {/* ONE interactive chart: solar (amber, filled) + wind (cyan) overlaid
              on their own scales. A scrub now marks BOTH curves and the tooltip
              carries BOTH values at the hovered hour (solar W/m² + wind %). */}
          {/* No fixed height on the wrapper: the min/max label bands (v1.26.5) grow the chart
              box around its 60 px curve, and a pinned h-[60px] let them run into the legend. */}
          <div className="relative mt-3">
            <Sparkline
              values={solar.series.length ? solar.series : [0, 0]}
              color={ACCENTS.mod}
              height={60}
              interactive
              ariaLabel={t("pro.sec.renewable")}
              times={hourLabels}
              zeroBaseline
              dot={false}
              live={false}
              // Both curves carry their own max/min (with the hour): solar in W/m², wind in %.
              formatValue={(n) => `${fmtNum(Math.round(n), tag)} W/m²`}
              overlaySeries={{
                values: wind.series.length ? wind.series : [0, 0],
                color: BRAND,
                format: (n) => `${fmtNum(Math.round(n), tag)} %`,
              }}
              tip={(i) => ({
                label: hourLabels[i],
                value: `${fmtNum(Math.round(solar.series[i] ?? 0), tag)} W/m² · ${t("pro.sec.solar")}`,
                accent: ACCENTS.mod,
                delta: `${fmtNum(Math.round(wind.series[i] ?? 0), tag)} % · ${t("pro.sec.wind")}`,
                deltaColor: BRAND,
              })}
            />
          </div>
          <div className="mt-1.5 flex items-center gap-4 text-[10px] text-ink-dim">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-mod" />{t("pro.sec.solar")}</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />{t("pro.sec.wind")}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {summaryText(t, solar.kWhPerKWp, wind.avgCF24h)}
          </p>
          <div className="mt-3 flex gap-2">
            <div className="flex-1 rounded-2xl bg-mod/10 p-3 text-center">
              <div className="text-lg font-semibold text-mod">{fmtNum(solar.kWhPerKWp, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>
              <div className="text-xs text-ink-dim">{t("pro.renewable.solar")}</div>
            </div>
            <div className="flex-1 rounded-2xl bg-brand/10 p-3 text-center">
              <div className="text-lg font-semibold text-brand">{fmtNum(Math.round(wind.avgCF24h * 100), tag)}%</div>
              <div className="text-xs text-ink-dim">{t("pro.renewable.wind")}</div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Solar */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={ACCENTS.mod} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.solar")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-mod/10 text-mod transition-transform duration-300 group-hover:scale-110"><Sun className="size-4" /></span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={solar.kWhPerKWp} format={(n) => fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.solar.yield")}</span>
          </div>
          <Sparkline values={solar.series.length ? solar.series : [0, 0]} color={ACCENTS.mod} height={56} interactive ariaLabel={t("pro.sec.solar")} times={hourLabels} zeroBaseline className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} W/m²`} />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(solar.nowGHI), tag)}</div>{t("pro.solar.now")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(solar.peakGHI), tag)}</div>{t("pro.lbl.peak")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(solar.peakSunHours, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>{t("pro.solar.sunHrs")}</div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Wind energy */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={BRAND} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.wind")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><Wind className="size-4" /></span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={wind.capacityFactorNow * 100} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.wind.capacityNow")}</span>
          </div>
          <Sparkline values={wind.series.length ? wind.series : [0, 0]} color={BRAND} height={56} interactive ariaLabel={t("pro.sec.wind")} times={hourLabels} zeroBaseline className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} %`} />
          <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(wind.now100, units, tag)} {spd}</div>{t("pro.wind.hubWind")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(wind.avgCF24h * 100), tag)}%</div>{t("pro.wind.avg24h")}</div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Wind direction — a 24h wind rose. Petal length = how often the wind blew
          from each sector; petal colour = mean speed. A NEW directional viz. */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={ACCENTS.cold} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("m.wind")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-cold/10 text-cold transition-transform duration-300 group-hover:scale-110"><Compass className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <WindRose
              rose={wind.rose}
              colorFor={windColor}
              size={128}
              label={`${t("wind.from")} ${prevailingDir}`}
              tip={(i) => {
                const total = wind.rose.reduce((s, r) => s + r.freq, 0) || 1;
                return {
                  label: `${compass(i * 22.5, tag)} · ${t("wind.from")}`,
                  value: `${fmtSpeed(wind.rose[i].speed, units, tag)} ${spd}`,
                  sub: `${fmtNum(Math.round((wind.rose[i].freq / total) * 100), tag)} %`,
                  accent: windColor(wind.rose[i].speed),
                };
              }}
            />
            <div className="flex-1 text-xs text-ink-dim">
              <div className="tnum text-3xl font-semibold text-ink">{prevailingDir}</div>
              <div className="mt-0.5">{t("wind.from")}</div>
              <div className="mt-2"><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(prevailingSpeed, units, tag)} {spd}</span> {t("pro.lbl.peak")}</div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Degree days (energy demand) */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={degreeDays.mode === "heating" ? ACCENTS.bad : BRAND} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.degreeDays")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-warn/10 text-warn transition-transform duration-300 group-hover:scale-110"><Thermometer className="size-4" /></span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-2xl bg-bad/10 py-2">
              <div className="text-3xl font-semibold text-bad"><CountUp value={degreeDays.hdd} format={(n) => fmtNum(Math.round(n), tag)} /></div>
              <div className="text-xs text-ink-dim">{t("pro.dd.hdd")}</div>
            </div>
            <div className="rounded-2xl bg-brand/10 py-2">
              <div className="text-3xl font-semibold text-brand"><CountUp value={degreeDays.cdd} format={(n) => fmtNum(Math.round(n), tag)} /></div>
              <div className="text-xs text-ink-dim">{t("pro.dd.cdd")}</div>
            </div>
          </div>
          {/* Taller curve with its low and high marked (value + hour, Sparkline default), and the
              mode + trend as a status pill with a direction arrow instead of a bare text line. */}
          <Sparkline values={degreeDays.series.length ? degreeDays.series : [0, 0]} color={degreeDays.mode === "heating" ? ACCENTS.bad : BRAND} height={64} strokeWidth={2.5} interactive ariaLabel={t("pro.sec.degreeDays")} times={hourLabels} zeroBaseline className="mt-3" formatValue={(n) => fmtNum(n, tag, { maximumFractionDigits: 1 })} />
          {(() => {
            const TrendIcon = degreeDays.trend === "rising" ? TrendingUp : degreeDays.trend === "falling" ? TrendingDown : MoveRight;
            const c = degreeDays.mode === "heating" ? ACCENTS.bad : BRAND;
            return (
              <div
                className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                style={{ background: tint(c, 12), color: c }}
              >
                <TrendIcon className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>{ddMode} · {ddTrend}</span>
              </div>
            );
          })()}
        </GlassCard>
      </motion.div>

      {/* Rechteck-Anzeige #1 — füllt die freie Grid-Zelle am Ende der Energie-Sektion
          (Energie hat 5 Karten → auf 2/3 Spalten bleibt eine Zelle frei). Rendert
          nichts, wenn Ads aus sind → nie eine leere Kachel. */}
      <AdRectangle visibilityClassName="block" className="!my-0 h-full w-full max-w-none" />

      <SectionHeader label={t("pro.grp.hazards")} />

      {/* Aviation */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={BRAND} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.aviation")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><Plane className="size-4" /></span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span
              className="rounded-2xl px-3 py-1.5 text-lg font-bold"
              style={{ background: `${CAT_COLOR[aviation.category]}1f`, color: CAT_COLOR[aviation.category] }}
            >
              {aviation.category}
            </span>
            <span className="text-xs text-ink-dim">{t("pro.aviation.category")}</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(visibility), tag)} {distLabel}</div>{t("pro.aviation.visibility")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(aviation.windSpeed, units, tag)} {compass(aviation.windDir, tag)}</div>{t("pro.aviation.wind")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(aviation.cloudCover, tag)}%</div>{t("pro.aviation.cloud")}</div>
          </div>
          {/* 12h visibility trend — the deterioration story pilots actually fly by
              (zero-baseline so 0 km reads as worst). */}
          <Sparkline values={aviation.series.length ? aviation.series : [0, 0]} color={CAT_COLOR[aviation.category]} height={40} interactive ariaLabel={t("pro.sec.aviation")} times={hourLabels} zeroBaseline dot={false} live={false} className="mt-3" formatValue={(n) => `${fmtNum(Math.round(toDistance(n, units)), tag)} ${distLabel}`} />
        </GlassCard>
      </motion.div>

      {/* Storm risk */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={storm.color} />
          <div className="flex items-center justify-between gap-2">
            <CardLabel>{t("pro.sec.storm")}</CardLabel>
            <div className="flex shrink-0 items-center gap-2">
              {/* Tier badge lives in the header (not the value row) so a 4-digit
                  CAPE + a long localized tier word can never collide. */}
              <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: `${tint(storm.color, 12)}`, color: storm.color }}>{t(storm.tierKey)}</span>
              <span className="grid size-7 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110" style={{ background: `${tint(storm.color, 10)}`, color: storm.color }}><CloudLightning className="size-4" /></span>
            </div>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="tnum text-4xl font-semibold text-ink">
              <CountUp value={storm.maxCape} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.storm.cape")}</span>
          </div>
          <Sparkline values={storm.series.length ? storm.series : [0, 0]} color={storm.color} height={48} interactive ariaLabel={t("pro.sec.storm")} times={hourLabels} zeroBaseline className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} J/kg`} />
          <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(storm.peakProb), tag)}%</div>{t("pro.storm.rainChance")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(storm.maxGust, units, tag)} {spd}</div>{t("pro.storm.maxGust")}</div>
          </div>
          {storm.capped && (
            <div className="mt-2 text-xs text-ink-dim">{t("pro.storm.cappedNote")}</div>
          )}
          {storm.lightning && (
            <div className="mt-2"><span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">{t("pro.storm.lightning")}</span></div>
          )}
        </GlassCard>
      </motion.div>

      {/* Fire weather */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={fire.color} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.fire")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110" style={{ background: `${tint(fire.color, 10)}`, color: fire.color }}><Flame className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Gauge value={fire.risk} max={100} color={fire.color} size={104} label={fmtNum(fire.risk, tag)} sublabel={t(fire.categoryKey)} name={t("pro.sec.fire")} />
            <div className="flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(fire.rh), tag)}%</span> {t("pro.lbl.humidity")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(fire.gust, units, tag)} {spd}</span> {t("pro.lbl.gusts")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(fire.antecedentRain, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</span> {t("pro.fire.rain48h")}</div>
            </div>
          </div>
          {fire.redFlag && (
            <div className="mt-2"><span className="rounded-full bg-bad/15 px-3 py-1 text-xs font-medium text-bad">{t("pro.fire.redFlag")}</span></div>
          )}
        </GlassCard>
      </motion.div>

      {/* Fog risk */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={fog.color} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.fog")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110" style={{ background: `${tint(fog.color, 10)}`, color: fog.color }}><CloudFog className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Gauge value={fog.risk} max={100} color={fog.color} size={104} label={fmtNum(fog.risk, tag)} sublabel={t(fog.categoryKey)} name={t("pro.sec.fog")} />
            <div className="flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(fog.spread, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}°</span> {t("pro.fog.spread")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(fog.rh), tag)}%</span> {t("pro.lbl.humidity")}</div>
              {/* "--" means no fog onset in the window — show a real state, not a dash. */}
              <div>
                {fog.onset === "--"
                  ? <span className="whitespace-nowrap font-semibold text-ink-soft tnum">{t("pro.fog.clear")}</span>
                  : <><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fog.onset}</span> {t("pro.fog.onset")}</>}
              </div>
            </div>
          </div>
          {/* 12h temp−dewpoint spread — the real fog predictor: as the curve
              approaches the zero baseline the air saturates and fog forms. */}
          <Sparkline values={fog.series.length ? fog.series : [0, 0]} color={fog.color} height={40} interactive ariaLabel={t("pro.sec.fog")} times={hourLabels} zeroBaseline dot={false} live={false} className="mt-3" formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })}°`} />
          {fog.lowVis && (
            <div className="mt-2"><span className="rounded-full bg-warn/15 px-3 py-1 text-xs font-medium text-warn">{t("pro.fog.lowVis")} {fmtNum(Math.round(fog.visM), tag)} m</span></div>
          )}
        </GlassCard>
      </motion.div>

      <SectionHeader label={t("pro.grp.garden")} />

      {/* Garden & watering — the agri fields reframed as plain "should I …?"
          verdicts for hobby gardeners: a soil-moisture gauge + five decision
          chips (water / frost / mow / sow / fungus) + a 24h soil-moisture curve. */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={ACCENTS.good} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.garden")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-good/10 text-good transition-transform duration-300 group-hover:scale-110"><Leaf className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Gauge
              value={garden.soilAvailable ? garden.soilMoisture : 0}
              max={100}
              color={garden.soilMoistureColor}
              size={104}
              label={garden.soilAvailable ? fmtPercent(garden.soilMoisture, tag) : "—"}
              sublabel={garden.soilAvailable ? t(garden.soilMoistureBandKey) : t("pro.garden.soilMoisture")}
              name={t("pro.garden.soilMoisture")}
            />
            <div className="flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{garden.soilAvailable ? fmtTemp(garden.soilTemp, units, true, tag) : "—"}</span> {t("pro.garden.soilTemp")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(garden.rainNext24h, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</span> {t("pro.garden.rain24h")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(garden.humidityNow), tag)}%</span> {t("pro.lbl.humidity")}</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <VerdictChip icon={<Droplets className="size-3.5" />} label={t("pro.garden.water")} value={gWater.text} color={gWater.color} />
            {/* Frost chip: the overnight low IS the verdict — the FROST label + the
                green/red colour carry the risk, so the value stays a compact number
                (never the four-line "No frost tonight" wrap). */}
            <VerdictChip icon={<Snowflake className="size-3.5" />} label={t("pro.garden.frost")} value={fmtTemp(agri.minTonight, units, true, tag)} color={agri.frostRisk ? BAND.bad : BAND.good} />
            <VerdictChip icon={<Scissors className="size-3.5" />} label={t("pro.garden.mow")} value={garden.mowOk ? t("pro.garden.mowYes") : t("pro.garden.mowNo")} color={garden.mowOk ? BAND.good : BAND.warn} />
            <VerdictChip icon={<Sprout className="size-3.5" />} label={t("pro.garden.sow")} value={garden.sowOk ? t("pro.garden.sowYes") : t("pro.garden.sowNo")} color={garden.sowOk ? BAND.good : BAND.info} />
            <div className="col-span-2">
              <VerdictChip icon={<Bug className="size-3.5" />} label={t("pro.garden.fungus")} value={gFungus.text} color={gFungus.color} />
            </div>
          </div>
          {garden.soilAvailable && (
            <Sparkline values={garden.soilMoistureSeries.length ? garden.soilMoistureSeries : [0, 0]} color={garden.soilMoistureColor} height={40} interactive ariaLabel={t("pro.garden.soilMoisture")} times={hourLabels} zeroBaseline band={{ from: 15, to: 35, color: BAND.good }} className="mt-3" formatValue={(n) => fmtPercent(Math.round(n), tag)} />
          )}
        </GlassCard>
      </motion.div>

      {/* Agriculture */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={ACCENTS.good} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.agri")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-good/10 text-good transition-transform duration-300 group-hover:scale-110"><Sprout className="size-4" /></span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill ok={!agri.frostRisk} okText={t("pro.agri.noFrost")} badText={`${t("pro.agri.frostRisk")} · ${fmtNum(Math.round(agri.minTonight), tag)}°`} />
            <Pill ok={agri.sprayOk} okText={t("pro.agri.sprayOk")} badText={t("pro.agri.sprayPoor")} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(agri.et0Today, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</div>{t("pro.agri.et0")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(agri.gdd, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>{t("pro.agri.gdd")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(agri.rainNext6h, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</div>{t("pro.agri.rain6h")}</div>
          </div>
          {/* 6h rain micro-curve — growers care WHEN the rain lands, not just the
              6h total (e.g. whether a spray window stays dry). */}
          <Sparkline values={agri.rainSeries.length ? agri.rainSeries : [0, 0]} color={BRAND} height={36} interactive ariaLabel={t("pro.sec.agri")} times={hourLabels} zeroBaseline dot={false} live={false} className="mt-3" formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })} mm`} />
        </GlassCard>
      </motion.div>

      {/* Crop VPD */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={vpd.color} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.vpd")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110" style={{ background: `${tint(vpd.color, 10)}`, color: vpd.color }}><Droplets className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Gauge value={vpd.now} max={2.5} color={vpd.color} size={104} label={fmtNum(vpd.now, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} sublabel={t(vpd.bandKey)} name={t("pro.sec.vpd")} />
            <div className="flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(vpd.hoursOptimal, tag)} h</span> {t("pro.vpd.inRange")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(vpd.peak, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kPa</span> {t("pro.lbl.peakToday")}</div>
            </div>
          </div>
          <Sparkline values={vpd.series.length ? vpd.series : [0, 0]} color={vpd.color} height={44} interactive ariaLabel={t("pro.sec.vpd")} times={hourLabels} zeroBaseline band={{ from: 0.8, to: 1.2, color: BAND.good }} className="mt-2" formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kPa`} />
        </GlassCard>
      </motion.div>

      <SectionHeader label={t("pro.grp.sky")} />

      {/* UV & sun exposure */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={uv.color} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.sec.uv")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110" style={{ background: `${tint(uv.color, 10)}`, color: uv.color }}><SunMedium className="size-4" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Gauge value={uv.now} max={12} color={uv.color} size={104} label={fmtNum(Math.round(uv.now), tag)} sublabel={t(uv.bandKey)} name={t("pro.sec.uv")} />
            <div className="flex-1 space-y-1.5 text-xs text-ink-dim">
              {/* Burn time only makes sense in daylight — at night the badge
                  below ("After dark") carries the state instead of a bare dash. */}
              {uv.isDay && (
                <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(uv.burnMin, tag)} min</span> {t("pro.uv.burnTime")}</div>
              )}
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(uv.max), tag)}</span> {t("pro.lbl.peakToday")}</div>
            </div>
          </div>
          <Sparkline values={uv.series.length ? uv.series : [0, 0]} color={uv.color} height={44} interactive ariaLabel={t("pro.sec.uv")} times={hourLabels} zeroBaseline className="mt-2" formatValue={(n) => `UV ${fmtNum(Math.round(n), tag)}`} />
          <div className="mt-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-medium"
              style={{
                background: uv.spfLevel === "bad" ? "rgba(255,93,108,0.14)" : uv.spfLevel === "warn" ? "rgba(255,210,76,0.14)" : "rgba(56,224,138,0.12)",
                color: uv.spfLevel === "bad" ? BAND.bad : uv.spfLevel === "warn" ? ACCENTS.mod : BAND.good,
              }}
            >
              {t(uv.spfKey)}
            </span>
          </div>
        </GlassCard>
      </motion.div>

      {/* Precipitation window — when rain is likely over the next 24h. A NEW
          visualization type: hourly probability bars (intensity-ramped blue). */}
      <motion.div variants={card} whileHover="hover">
        <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
          <CardGlow color={BRAND} />
          <div className="flex items-center justify-between">
            <CardLabel>{t("chart.precip")}</CardLabel>
            <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><CloudRain className="size-4" /></span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={popPeak} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">% {t("pro.storm.rainChance")}</span>
          </div>
          <BarSeries
            values={pop24}
            max={100}
            color={(v) => `rgba(76, 201, 255, ${(0.3 + (0.55 * Math.min(v, 100)) / 100).toFixed(2)})`}
            times={outlookLabels}
            height={48}
            className="mt-3"
            formatValue={(v) => fmtPercent(Math.round(v), tag)}
            tickEvery={6}
            tickLabel={(i) => outlookLabels[i] ?? ""}
            ariaLabel={t("chart.precip")}
          />
        </GlassCard>
      </motion.div>

      {/* Rechteck-Anzeige #2 — füllt die freie Grid-Zelle am Ende der Sonne-&-
          Niederschlag-Sektion (2 Karten → auf 3 Spalten bleibt eine Zelle frei). */}
      <AdRectangle visibilityClassName="block" className="!my-0 h-full w-full max-w-none" />

      {marine.available && <SectionHeader label={t("pro.sec.marine")} />}

      {/* Marine — coastal only. Inland the card is omitted entirely rather than
          shown as a dead "no marine data" placeholder taking a full grid cell. */}
      {marine.available && (
        <motion.div variants={card} whileHover="hover">
          <GlassCard className="group h-full transition-[box-shadow,border-color] duration-300">
            <CardGlow color={ACCENTS.cold} />
            <div className="flex items-center justify-between">
              <CardLabel>{t("pro.sec.marine")}</CardLabel>
              <span className="grid size-7 place-items-center rounded-xl bg-cold/10 text-cold transition-transform duration-300 group-hover:scale-110"><Waves className="size-4" /></span>
            </div>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-semibold text-ink">
                <CountUp value={waveValue} format={(n) => fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} />
              </span>
              <span className="mb-1 text-sm text-ink-soft">{waveUnit} {t("pro.marine.waveHeight")}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
              <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(marine.wavePeriod), tag)} s</div>{t("pro.marine.period")}</div>
              <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{compass(marine.waveDirection, tag)}</div>{t("pro.marine.direction")}</div>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </motion.div>
    </>
  );
}

// Soft accent glow bleeding from the card's top-right corner — the "brand glow"
// of modern app cards. Tinted by the card's metric colour and intensified on
// hover (the GlassCard is the positioned `group` ancestor). Also carries the
// card's animated edge (a conic accent ring that orbits on hover by default;
// the renewable hero passes `edge="aurora"` for an always-on drift), tinted by
// the same metric colour so glow and border read as one.
function CardGlow({ color, edge = "spin" }: { color: string; edge?: CardEdgeVariant }) {
  return (
    <>
      <CardEdge variant={edge} color={color} />
      {/* Brighter corner glow (top-right, behind the icon chip). `will-change:transform`
          promotes it to its own GPU layer. The constant drift animation runs ONLY on
          hover-capable (desktop) devices — on phones it sits static, so a board of 12
          large blur layers doesn't burn battery animating off-screen. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 size-28 rounded-full opacity-50 blur-2xl transition-opacity duration-300 group-hover:opacity-90 [@media(hover:hover)]:animate-glow-drift [@media(hover:hover)]:[will-change:transform]"
        style={{ background: `radial-gradient(circle, ${tint(color, 33)}, transparent 70%)` }}
      />
      {/* Fainter bottom-left blob for aurora depth — STATIC (no animation) and a
          lighter blur, so the board animates 12 blurred layers, not 24. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-14 size-32 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
        style={{ background: `radial-gradient(circle, ${tint(color, 20)}, transparent 70%)` }}
      />
    </>
  );
}

// A full-width section divider that clusters the board into themed groups
// (energy / hazards / garden / sky / marine). A quiet uppercase eyebrow + a
// fading hairline — so the 16-card board reads as sections, not a flat wall.
// `col-span-full` spans the whole responsive grid; it animates in with the cards.
function SectionHeader({ label }: { label: string }) {
  return (
    <motion.div variants={card} className="col-span-full mt-4 flex items-center gap-3 first:mt-0">
      <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-dim">{label}</span>
      <span className="h-px flex-1 rounded-full bg-gradient-to-r from-white/15 to-transparent" />
    </motion.div>
  );
}

// A garden decision chip: a tinted icon + a quiet label over a coloured verdict.
// The colour comes from the shared BAND ramp so "good/attention/bad" reads at a
// glance across the five decisions.
function VerdictChip({ icon, label, value, color }: { icon: ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="inset-surface flex items-start gap-2.5 rounded-2xl px-3 py-2">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg" style={{ background: `${tint(color, 10)}`, color }}>{icon}</span>
      <div className="min-w-0">
        <div className="truncate text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{label}</div>
        {/* Wrap (don't truncate) so a longer verdict like "No frost tonight" stays
            fully readable in the narrow 3-column desktop card. */}
        <div className="text-sm font-semibold leading-tight" style={{ color }}>{value}</div>
      </div>
    </div>
  );
}

function Pill({ ok, okText, badText }: { ok: boolean; okText: string; badText: string }) {
  return (
    <span
      className="rounded-full px-3 py-1 text-xs font-medium"
      style={ok ? { background: "rgba(56,224,138,0.12)", color: BAND.good } : { background: "rgba(255,93,108,0.12)", color: BAND.bad }}
    >
      {ok ? okText : badText}
    </span>
  );
}

// Renewable outlook prose, assembled from localized fragments (strength bands +
// a verdict) — never concatenated English. Both halves resolve through t().
function summaryText(t: (k: string) => string, solarYield: number, windCF: number): string {
  const s = solarYield >= 5 ? t("pro.lvl.strong") : solarYield >= 3 ? t("pro.lvl.moderate") : t("pro.lvl.weak");
  const w = windCF >= 0.4 ? t("pro.lvl.strong") : windCF >= 0.2 ? t("pro.lvl.moderate") : t("pro.lvl.light");
  const verdict = solarYield >= 4 || windCF >= 0.35 ? t("pro.renewable.favorable") : t("pro.renewable.belowAvg");
  return `${t("pro.renewable.solarLooks")} ${s}. ${t("pro.renewable.windLooks")} ${w}. ${verdict}`;
}
