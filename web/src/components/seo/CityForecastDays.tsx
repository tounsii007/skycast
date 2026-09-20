"use client";

// Interactive 16-day list for the SEO city page. The server (CityWeather) precomputes every
// visible string + the per-day hourly slices and passes them in, so the SSR/crawlable markup
// is identical to the old static list (SEO-safe) — this component only adds the click-to-
// expand detail panel. Tapping a day reveals all available details for THAT day: an intraday
// temperature curve (with a feels-like overlay) + precip-probability bars when hourly data
// reaches that far, plus a stat grid (feels-like, wind+gusts, UV, humidity, cloud, sun times,
// daylight). Reduced-motion-safe via the global MotionConfig.
import { AnimatePresence, m as motion } from "framer-motion";
import { Clock, Cloud, Droplet, Droplets, SunMedium, Sunrise, Sunset, Wind } from "lucide-react";
import { useState } from "react";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { showLessLabel } from "@/lib/disclosure-labels";
import { AUFKLAPP_ZEILE, RowChevron } from "@/components/ui/summary";
import { Sparkline } from "@/components/ui/Sparkline";
import { BarSeries } from "@/components/ui/BarSeries";
import { tempColor, fmtNum, fmtPercent } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { numRange } from "@/lib/i18n-punctuation";

// At/above this daily high (°C) the temperature turns red and pulses like a heat alarm —
// same threshold as the news heat ranking. Reduced-motion users keep the red, lose the blink.
const HOT_C = 33;

export interface DayHours {
  labels: string[];
  temps: number[];
  feels: number[];
  precipProb: number[];
  humidity: number[];
  cloud: number[];
}

export interface DayDetail {
  date: string;
  dayLabel: string;
  condLabel: string;
  weatherCode: number;
  tempMin: number;
  tempMax: number;
  precipSum: number;
  precipProb: number;
  uvMax: number;
  windMin: number;
  windMax: number;
  gusts: number;
  sunrise: string;
  sunset: string;
  daylight: string;
  hours?: DayHours;
}

export interface DayLabels {
  feelsLike: string;
  wind: string;
  uv: string;
  humidity: string;
  cloud: string;
  sunrise: string;
  sunset: string;
  daylight: string;
  expand: string;
  /** "Mehr" / "Schliessen" fuer die eingeklappten Tage — vom Server in der Sprache der
   *  Route aufgeloest (nav.more / act.close), damit hier kein Client-Locale gebraucht wird. */
  more: string;
  close: string;
}

const round = (n: number) => Math.round(n);
const avg = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);

// Wie viele Tage ohne Klick dastehen. Die restlichen bleiben IM HTML und werden nur per
// CSS ausgeblendet — sie sind indexierter Inhalt, und diese Liste ist der Grund, warum die
// Seite fuer "wetter <stadt> 16 tage" ueberhaupt in Frage kommt. Sie zu entfernen waere eine
// SEO-Entscheidung; sie einzuklappen ist eine Gestaltungsentscheidung.
const OFFEN = 3;

export function CityForecastDays({ days, labels, kmh, tag }: { days: DayDetail[]; labels: DayLabels; kmh: string; tag: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [alleTage, setAlleTage] = useState(false);
  const weekMin = Math.min(...days.map((d) => d.tempMin));
  const weekMax = Math.max(...days.map((d) => d.tempMax));
  const span = weekMax - weekMin || 1;

  return (
    <>
    <ul className="mt-3 divide-y divide-white/5">
      {days.map((d, i) => {
        const isOpen = open === d.date;
        const versteckt = !alleTage && i >= OFFEN;
        const left = ((d.tempMin - weekMin) / span) * 100;
        const width = Math.max(((d.tempMax - d.tempMin) / span) * 100, 6);
        return (
          <li key={d.date} className={versteckt ? "hidden text-sm" : "text-sm"}>
            {/* Die Beschriftung sagte auch der offenen Zeile „aufklappen". Sie nennt jetzt
                die Handlung, die der naechste Druck ausloest. */}
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : d.date)}
              aria-expanded={isOpen}
              aria-label={`${d.dayLabel} — ${d.condLabel}. ${isOpen ? labels.close : labels.expand}`}
              className={`${AUFKLAPP_ZEILE} flex w-full flex-wrap items-center gap-x-2 gap-y-0.5 py-2 text-start sm:flex-nowrap sm:gap-3`}
            >
              <span className="w-24 shrink-0 whitespace-nowrap font-medium text-ink-soft">{d.dayLabel}</span>
              <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} windSpeed={d.windMax} label={d.condLabel} className="size-7 shrink-0" />
              <span className="order-last w-full truncate ps-[6.5rem] text-xs text-ink-dim sm:order-none sm:w-auto sm:min-w-0 sm:flex-1 sm:ps-0 sm:text-sm lg:w-48 lg:flex-none">{d.condLabel}</span>
              <span className="hidden items-center gap-1 tnum text-xs text-ink-dim sm:flex">
                <Wind className="size-3 shrink-0" aria-hidden="true" />
                {numRange(fmtNum(round(d.windMin), tag), fmtNum(round(d.windMax), tag), tag)} {kmh}
              </span>
              <span className={`tnum ms-auto inline-flex w-11 shrink-0 items-center justify-end gap-0.5 text-xs sm:ms-0 ${d.precipProb >= 30 ? "text-brand" : "text-ink-dim"}`}>
                <Droplet className="size-3 shrink-0" aria-hidden="true" />
                {fmtNum(round(d.precipProb), tag)}%
              </span>
              {/* The day's span on the fortnight's scale, from sm up (a phone row has no room): the
                  shape of the whole list reads down the column without opening a single day.
                  From lg up the bar takes the row's free width — on a large screen the condition
                  text used to stretch instead, leaving 700–900 px of blank between it and the
                  numbers (measured 11.09.2026). */}
              <span className="relative hidden h-1.5 w-20 shrink-0 rounded-full bg-veil-strong sm:block lg:w-auto lg:min-w-20 lg:flex-1" aria-hidden="true">
                <span
                  className="absolute inset-y-0 rounded-full"
                  style={{ left: `${left}%`, width: `${width}%`, background: `linear-gradient(90deg, ${tempColor(d.tempMin)}, ${tempColor(d.tempMax)})` }}
                />
              </span>
              <span className="tnum w-16 shrink-0 text-end font-medium sm:w-20">
                <span className="text-ink">{fmtNum(round(d.tempMin), tag)}°</span>
                <span className="text-ink-dim"> / </span>
                <span className={d.tempMax >= HOT_C ? "weathervio-alarm" : "text-ink"} style={d.tempMax >= HOT_C ? { color: ACCENTS.bad } : undefined}>{fmtNum(round(d.tempMax), tag)}°</span>
              </span>
              <RowChevron open={isOpen} />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <DayPanel d={d} labels={labels} kmh={kmh} tag={tag} weekMin={weekMin} span={span} left={left} width={width} />
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
    {days.length > OFFEN && (
      <DisclosureButton
        open={alleTage}
        onToggle={() => setAlleTage((v) => !v)}
        labelMore={labels.more}
        labelLess={showLessLabel(tag)}
        count={fmtNum(days.length - OFFEN, tag)}
        className="mt-2"
      />
    )}
    </>
  );
}

function DayPanel({ d, labels, kmh, tag, left, width }: { d: DayDetail; labels: DayLabels; kmh: string; tag: string; weekMin: number; span: number; left: number; width: number }) {
  const h = d.hours;
  const feelsLo = h && h.feels.length ? round(Math.min(...h.feels)) : null;
  const feelsHi = h && h.feels.length ? round(Math.max(...h.feels)) : null;
  const humAvg = h && h.humidity.length ? round(avg(h.humidity)) : null;
  const cloudAvg = h && h.cloud.length ? round(avg(h.cloud)) : null;

  return (
    <div className="inset-surface mb-2 mt-1 rounded-2xl p-4">
      {/* Day temperature span, positioned within the 16-day min/max scale. */}
      <div className="flex items-center gap-2.5">
        <span className="tnum w-9 text-end text-xs text-ink-dim">{fmtNum(round(d.tempMin), tag)}°</span>
        <div className="relative h-2 flex-1 rounded-full bg-veil">
          <div
            className="absolute h-full rounded-full"
            style={{ left: `${left}%`, width: `${width}%`, background: `linear-gradient(90deg, ${tempColor(d.tempMin)}, ${tempColor(d.tempMax)})` }}
          />
        </div>
        <span className={`tnum w-9 text-xs font-medium ${d.tempMax >= HOT_C ? "weathervio-alarm" : "text-ink"}`} style={d.tempMax >= HOT_C ? { color: ACCENTS.bad } : undefined}>{fmtNum(round(d.tempMax), tag)}°</span>
      </div>

      {/* Intraday curves — only when the hourly window reaches this day. */}
      {h && h.temps.length > 2 && (
        <div className="mt-4 space-y-3">
          <div>
            <Sparkline
              values={h.temps}
              overlaySeries={{ values: h.feels, color: "rgba(255,255,255,0.28)" }}
              height={56}
              fill
              // The day's low and high stand on the curve with their hour (the faint feels-like
              // overlay stays unlabelled — it is context, not the reading).
              formatValue={(n) => `${fmtNum(round(n), tag)}°`}
              times={h.labels}
              ariaLabel={`${d.dayLabel}: ${numRange(fmtNum(round(d.tempMin), tag), fmtNum(round(d.tempMax), tag), tag)}°`}
              tip={(i) => ({ label: h.labels[i], value: `${fmtNum(round(h.temps[i]), tag)}°`, sub: `${labels.feelsLike} ${fmtNum(round(h.feels[i]), tag)}°`, accent: tempColor(h.temps[i]) })}
            />
          </div>
          {h.precipProb.some((p) => p > 0) && (
            <div className="flex items-center gap-2">
              <Droplet className="size-3 shrink-0 text-brand" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <BarSeries
                  values={h.precipProb}
                  max={100}
                  height={28}
                  color="var(--brand)"
                  ariaLabel={fmtPercent(round(d.precipProb), tag)}
                  tip={(i) => ({ label: h.labels[i], value: fmtPercent(round(h.precipProb[i]), tag), accent: "var(--brand)" })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full stat grid — every detail the daily payload (and hourly, where present) carries. */}
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-xs sm:grid-cols-3">
        {feelsLo !== null && feelsHi !== null && (
          <Stat icon={SunMedium} value={feelsLo === feelsHi ? `${fmtNum(feelsLo, tag)}°` : `${numRange(fmtNum(feelsLo, tag), fmtNum(feelsHi, tag), tag)}°`} caption={labels.feelsLike} />
        )}
        <Stat icon={Droplets} value={`${fmtNum(d.precipSum, tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mm`} caption={fmtPercent(round(d.precipProb), tag)} />
        <Stat icon={Wind} value={`${numRange(fmtNum(round(d.windMin), tag), fmtNum(round(d.windMax), tag), tag)} ${kmh}`} caption={labels.wind} />
        <Stat icon={SunMedium} value={`${fmtNum(round(d.uvMax), tag)}`} caption={labels.uv} />
        {humAvg !== null && <Stat icon={Droplet} value={fmtPercent(humAvg, tag)} caption={labels.humidity} />}
        {cloudAvg !== null && <Stat icon={Cloud} value={fmtPercent(cloudAvg, tag)} caption={labels.cloud} />}
        <Stat icon={Sunrise} value={d.sunrise} caption={labels.sunrise} />
        <Stat icon={Sunset} value={d.sunset} caption={labels.sunset} />
        <Stat icon={Clock} value={d.daylight} caption={labels.daylight} />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, value, caption }: { icon: typeof Wind; value: string; caption: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" aria-hidden="true" />
      <div className="min-w-0">
        <div className="tnum font-semibold leading-tight text-ink">{value}</div>
        <div className="text-[10px] leading-tight text-ink-dim [overflow-wrap:anywhere]">{caption}</div>
      </div>
    </div>
  );
}
