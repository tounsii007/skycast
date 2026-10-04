"use client";

import { useEffect, useState } from "react";
import { animate, m as motion, useReducedMotion } from "framer-motion";
import { Cloud, Droplets, Wind } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { dtf } from "@/lib/intl-cache";
import { useLocale } from "@/lib/i18n";
import { fmtTemp, speedUnit, tempColor, toSpeed } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition } from "@/lib/weather-codes";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { Skeleton } from "@/components/ui/Skeleton";
import { labelSep } from "@/lib/i18n-punctuation";

/** A number that eases up from 0 to `value` on mount (premium "count-up"). Honours
 *  reduced motion by rendering the final value immediately. */
function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const controls = animate(0, value, {
      duration: 0.8,
      delay,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => setN(v),
    });
    return () => controls.stop();
  }, [value, delay, reduce]);
  return <>{Math.round(reduce ? value : n)}</>;
}

/** One compact stat in a forecast card's footer: a tinted icon, a count-up value
 *  with unit, and a thin bar that fills from 0 to `pct`%. */
function MiniStat({
  Icon,
  value,
  suffix,
  pct,
  tone,
  delay,
  label,
  lang,
}: {
  Icon: typeof Droplets;
  value: number;
  suffix: string;
  pct: number;
  tone: string;
  delay: number;
  label: string;
  lang: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="flex min-w-0 flex-col items-center gap-1" title={label}>
      <Icon className="size-3.5 shrink-0" style={{ color: tone }} aria-hidden />
      {/* Value and unit may wrap onto two lines. whitespace-nowrap ran "63%23 mph90%" into one
          another in the three ~90 px columns of a phone card (live probe 17.09.2026, 320-414 px). */}
      <span className={`on-glass tnum flex flex-wrap items-baseline justify-center text-center text-[11px] font-semibold leading-tight text-ink-soft ${suffix.startsWith(" ") ? "gap-x-0.5" : ""}`}>
        <span>
          <CountUp value={value} delay={delay} />
        </span>
        <span>{suffix.trim()}</span>
      </span>
      <span className="h-1 w-full overflow-hidden rounded-full bg-veil-strong" aria-hidden>
        <motion.span
          className="block h-full rounded-full"
          style={{ background: tone }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ delay, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </span>
      <span className="sr-only">
        {label}{labelSep(lang)}{Math.round(value)}
        {suffix}
      </span>
    </div>
  );
}

export interface OutlookDay {
  date: string;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  /** Nationwide peak rain probability (%) for the day. */
  precipProb?: number;
  /** Nationwide peak sustained wind (km/h) for the day. */
  windMax?: number;
  /** Representative cloud cover (%) derived from the day's weather code. */
  cloudCover?: number;
}

/** ZDF-style 3-day strip: animated icon, two-tone Lo|Hi temperature chips
 *  (cool→warm ramp, luminance-aware ink), and a localized weekday. Each card is
 *  a button that drives the map's selected day, with a brand ring on the active
 *  one. These cards just re-render the ONE shared map panel (no per-day
 *  tabpanel), so they are honest toggle buttons: role="group" + aria-pressed,
 *  not a tablist that would promise tabpanels that don't exist. */
export function OutlookStrip({
  days,
  loading,
  selectedDay = 0,
  onSelect,
}: {
  days: OutlookDay[];
  loading?: boolean;
  selectedDay?: number;
  onSelect?: (i: number) => void;
}) {
  const { units } = useLocation();
  const { t, tag, code } = useLocale();

  if (!days.length) {
    // Skeleton only while loading; in the no-data case the map panel already
    // shows the message, so don't shimmer forever beneath it.
    if (!loading) return null;
    return (
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-36 rounded-3xl glass" />
        ))}
      </div>
    );
  }

  const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  // Trust Intl casing — no blanket cap() (some locales intentionally lower-case
  // relative-day labels, and weekday names are already cased by the formatter).
  const label = (iso: string, i: number) =>
    i === 0
      ? t("lbl.today")
      : i === 1
        ? rtf.format(1, "day")
        : dtf(tag, { weekday: "long" }).format(new Date(iso + "T00:00:00"));

  return (
    <div role="group" aria-label={t("outlook.selectDay")} className="grid grid-cols-3 gap-3">
      {days.map((d, i) => {
        const active = i === selectedDay;
        return (
          <motion.button
            key={d.date}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect?.(i)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            transition={{ delay: i * 0.07, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className={`group relative flex flex-col items-center gap-3 overflow-hidden rounded-3xl glass p-4 text-center outline-none transition-[box-shadow,transform] ${
              active ? "ring-2" : "ring-1 ring-white/10 hover:ring-white/20"
            }`}
            style={active ? { boxShadow: "0 0 0 2px var(--accent-now)" } : undefined}
          >
            {/* Selected-state accent: a slim top edge tinted by the live weather
                accent so the active day reads as lit, not just outlined. */}
            {active && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, var(--accent-now) 50%, transparent)",
                }}
              />
            )}

            {/* Day label — the card's headline. */}
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
                active ? "text-on-brand" : "text-ink"
              }`}
              style={active ? { background: "var(--accent-now)" } : { background: "rgba(255,255,255,0.06)" }}
            >
              {label(d.date, i)}
            </span>

            <AnimatedWeatherIcon
              code={d.weatherCode}
              isDay
              temp={d.tempMax}
              label={localizedCondition(d.weatherCode, code)}
              className="size-11"
            />

            {/* Spell the condition out under the icon — icon-only was ambiguous. */}
            <span className="max-w-full truncate text-[11px] font-medium text-ink-soft">
              {localizedCondition(d.weatherCode, code)}
            </span>

            {/* Refined hi/lo: the two values flank a slim cool→warm range bar so
                the day's spread reads at a glance. Values use .tnum so a ticking
                figure never shifts width. */}
            <div className="flex w-full items-center gap-2">
              <span className="on-glass tnum shrink-0 text-base font-bold text-ink-soft">
                {fmtTemp(d.tempMin, units, true, tag)}
              </span>
              <span
                className="h-1.5 flex-1 rounded-full ring-1 ring-white/10"
                style={{
                  background: `linear-gradient(90deg, ${tempColor(d.tempMin)}, ${tempColor((d.tempMin + d.tempMax) / 2)} 50%, ${tempColor(d.tempMax)})`,
                }}
                aria-hidden
              />
              <span className={hotCls("on-glass tnum shrink-0 text-lg font-extrabold text-ink", d.tempMax)} style={hotStyle(d.tempMax)}>
                {fmtTemp(d.tempMax, units, true, tag)}
              </span>
            </div>

            {/* sr-only restate of the range with explicit hi/lo wording, since the
                visual bar conveys it for sighted users only. */}
            <span className="sr-only">
              {t("chart.low")} {fmtTemp(d.tempMin, units, true, tag)}, {t("chart.high")} {fmtTemp(d.tempMax, units, true, tag)}
            </span>

            {/* Metrics footer — rain chance / peak wind / cloud cover, all from the
                already-fetched daily data. Each value counts up and its bar fills
                from zero (staggered after the card slides in). Fills the card that
                used to end at the temp bar, without a single new request. */}
            {(d.precipProb != null || d.windMax != null || d.cloudCover != null) && (
              <div className="mt-0.5 grid w-full grid-cols-3 gap-2 border-t border-white/10 pt-3">
                <MiniStat
                  lang={tag}
                  Icon={Droplets}
                  value={d.precipProb ?? 0}
                  suffix="%"
                  pct={d.precipProb ?? 0}
                  tone="#3fb6ff"
                  delay={i * 0.07 + 0.28}
                  label={t("cmp.rain")}
                />
                <MiniStat
                  lang={tag}
                  Icon={Wind}
                  value={Math.round(toSpeed(d.windMax ?? 0, units))}
                  suffix={` ${speedUnit(units, code)}`}
                  pct={((d.windMax ?? 0) / 60) * 100}
                  tone="#7ee0c0"
                  delay={i * 0.07 + 0.36}
                  label={t("m.wind")}
                />
                <MiniStat
                  lang={tag}
                  Icon={Cloud}
                  value={d.cloudCover ?? 0}
                  suffix="%"
                  pct={d.cloudCover ?? 0}
                  tone="#aab4cf"
                  delay={i * 0.07 + 0.44}
                  label={t("m.cloud")}
                />
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
