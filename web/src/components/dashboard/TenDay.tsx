"use client";

import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowDown, ArrowUp, Clock, Droplet, Droplets, SunMedium, Sunrise, Sunset, Wind } from "lucide-react";
import { AUFKLAPP_ZEILE, RowChevron } from "@/components/ui/summary";
import { useState } from "react";
import Link from "next/link";
import { localePath } from "@/lib/seo-url";
import { localViewPath } from "@/lib/local-view-path";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtDurationMinutes, fmtNum, fmtPrecip, fmtSpeed, fmtTemp, fmtZoned, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition } from "@/lib/weather-codes";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tip } from "@/components/ui/chart-tooltip";
import { DayRangeBar, DayStat as Stat } from "@/components/weather/DayParts";

export function TenDay() {
  const { forecast, loading } = useForecastData();
  const { units, place } = useLocation();
  const { t, tag, code } = useLocale();
  const [expanded, setExpanded] = useState<number | null>(null);

  if (loading || !forecast) {
    return <TenDaySkeleton />;
  }

  // DREI Tage, und HEUTE ist keiner davon. Die Liste hiess "16-Tage-Vorhersage" und war mit
  // 16 Zeilen der laengste Block der Uebersicht (auf dem Telefon 970 px gemessen,
  // 04.09.2026); die Tage 8 bis 16 sind zugleich die, deren Prognose am wenigsten traegt.
  //
  // Heute faellt weg, weil es ueber dieser Karte schon dreimal steht: im Kopfbereich mit
  // Zustand, Gefuehlt und Tageshoch/-tief, in "HEUTE" und in der Stundenprognose. Eine vierte
  // Zeile mit denselben zwei Zahlen ist keine Vorhersage, sondern eine Wiederholung. Was diese
  // Karte als Einzige beantwortet, faengt bei morgen an.
  const TAGE = 3;
  const days = forecast.daily.slice(1, 1 + TAGE);
  if (days.length === 0) return null;
  // Skala ueber die gezeigten Tage. Frueher lief sie ueber alle 16, damit die Balken beim
  // Aufklappen nicht ihre Laenge aenderten — aufgeklappt wird hier nichts mehr, und drei Tage
  // gegen eine 16-Tage-Spanne gemessen ergaben drei fast gleich kurze Striche.
  const weekMin = Math.min(...days.map((d) => d.tempMin));
  const weekMax = Math.max(...days.map((d) => d.tempMax));
  const span = weekMax - weekMin || 1;
  const spd = speedUnit(units, code);
  // Localized "Tomorrow" / "Today" via the Intl relative-time vocabulary —
  // no extra translation keys, correct in every one of the 29 locales.
  const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  // "3 Tage" in der Sprache des Lesers — aus dem CLDR-Vorrat, nicht aus einer Uebersetzung.
  // Der alte Schluessel trug die Zahl im Satz ("16-Tage-Vorhersage", "Previsions sur 16
  // jours"), und die 16 gegen eine 3 zu tauschen waere in mehreren Sprachen falsch gewesen:
  // Russisch verlangt "3 dnja" statt "dnej", Tschechisch "3 dny" statt "dni", Arabisch die
  // Pluralform statt der Zaehlform. Intl kennt diese Formen; sie sind in Node und Chrome
  // zeichengleich (ueber 15 Sprachen geprueft), hydratisieren also ohne Abweichung. Das Wort
  // davor kommt aus dem vorhandenen `nav.outlookShort` — dieselbe Bauart wie
  // "WETTERSTATISTIK · 11 TAGE" eine Karte weiter.
  const tageLabel = fmtNum(days.length, tag, { style: "unit", unit: "day", unitDisplay: "long" });

  // Location-local clock for sunrise/sunset, correct across viewer zones (fmtZoned
  // renders naive-local Open-Meteo strings verbatim, met.no UTC-Z in the place zone).
  const fmtTime = (iso: string) => fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone) || "—";
  const daylight = (a: string, b: string) => {
    // Provider wall-clock times are already local. Avoid the viewer’s timezone here.
    const epoch = (time: string) => Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(time) ? time : time + "Z");
    const ms = epoch(b) - epoch(a);
    if (!Number.isFinite(ms) || ms <= 0) return "—";
    return fmtDurationMinutes(ms / 60_000, tag);
  };

  return (
    <GlassCard edge="ring">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <CardLabel>{t("nav.outlookShort")} · {tageLabel}</CardLabel>
        <span className="tnum text-xs text-ink-dim">
          {fmtTemp(weekMin, units, true, tag)} · <span className={hotCls("", weekMax)} style={hotStyle(weekMax)}>{fmtTemp(weekMax, units, true, tag)}</span>
        </span>
      </div>
      <div className="@container mt-2 flex flex-col">
        {days.map((d, i) => {
          const open = expanded === i;
          // d.date is a date-only LOCAL day ("2026-06-21"); fmtZoned pins it to UTC
          // so the weekday/date never slips a day with the viewer's browser zone.
          // Zeile 0 ist MORGEN — ein Wort, das jede Sprache hat. Fuer die beiden danach steht
          // der Wochentag: "in 2 Tagen" waere im Englischen ("in 2 days") eine Rechenaufgabe
          // statt einer Ueberschrift, "Sa" ist ueberall sofort da.
          const name = i === 0
            ? cap(rtf.format(1, "day"))
            : fmtZoned(d.date, tag, { weekday: "short" }, forecast.timezone);
          const left = ((d.tempMin - weekMin) / span) * 100;
          const width = ((d.tempMax - d.tempMin) / span) * 100;
          return (
            <div key={d.date} className="border-t border-white/[0.04] first:border-t-0">
              <motion.button
                type="button"
                onClick={() => setExpanded(open ? null : i)}
                aria-expanded={open}
                // A single subtle reveal for the whole row: one gentle fade with
                // a light stagger. (Previously each row layered an x-slide, an
                // independent scaleX bar draw and a spring dot — a lot of
                // simultaneous motion.) The global MotionConfig reducedMotion
                // collapses this to an instant render for users who opt out.
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.03, 0.24), duration: 0.25 }}
                className={`${AUFKLAPP_ZEILE} grid w-full grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 py-2.5 @max-[12rem]:grid-cols-[auto_minmax(0,1fr)_auto] text-start @min-[24rem]:grid-cols-[minmax(0,1.2fr)_auto_auto_minmax(0,2fr)_auto] @min-[24rem]:gap-3`}
              >
                <div className="col-span-full min-w-0 @min-[24rem]:col-span-1">
                  <div className={`text-sm font-medium ${i === 0 ? "text-brand" : "text-ink"}`}>{name}</div>
                  {/* Datum UND Zustand. Der Zustand hing bisher allein am Hover-Tip ueber dem
                      Symbol — auf einem Telefon gibt es kein Hover, dort war er nur durch
                      Aufklappen der Zeile zu erreichen. Ein Wettersymbol allein unterscheidet
                      „bewoelkt" nicht zuverlaessig von „bedeckt". */}
                  {/* Two lines, not one truncated one: in the ~83 px first column of a phone the
                      shared line showed "16. Sept. · Ni…" — the condition this line exists for was
                      the part cut off (15.09.2026). */}
                  <div className="tnum text-xs text-ink-dim">{fmtZoned(d.date, tag, { month: "short", day: "numeric" }, forecast.timezone)}</div>
                  <div className="text-xs leading-snug text-ink-soft hyphens-auto [overflow-wrap:anywhere]">{localizedCondition(d.weatherCode, code)}</div>
                </div>
                {/* Condition surfaced on hover via the modern styled Tip (replaces
                    the bare native title=); the icon keeps its own a11y label. */}
                <Tip label={localizedCondition(d.weatherCode, code)}>
                  <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} label={localizedCondition(d.weatherCode, code)} className="size-6" />
                </Tip>
                {/* Precip probability — ALWAYS shown so the column is consistent
                    (an empty cell read as a bug). Dimmed when low/zero, brand-
                    coloured once it's worth noticing. */}
                <span className={`tnum flex items-center gap-0.5 text-xs ${(d.precipitationProbability ?? 0) >= 30 ? "text-brand" : "text-ink-dim"}`}>
                  <Droplet className="size-2.5 shrink-0" />
                  <bdi dir="ltr">{formatPrecipitationProbability(d.precipitationProbability, tag)}</bdi>
                </span>
                <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 @max-[12rem]:col-span-full @max-[12rem]:row-start-3">
                  <span className="tnum shrink-0 text-end text-xs text-ink-dim"><bdi dir="ltr">{fmtTemp(d.tempMin, units, true, tag)}</bdi></span>
                  {/* Der helle Rand hebt die naechste Zeile heraus — frueher war das "heute".
                      Gemeinsamer Balken mit der Ortsseite (DayParts). */}
                  <DayRangeBar min={d.tempMin} max={d.tempMax} left={left} width={width} glow={i === 0} />
                  <span className={hotCls("tnum shrink-0 text-xs font-medium text-ink", d.tempMax)} style={hotStyle(d.tempMax)}><bdi dir="ltr">{fmtTemp(d.tempMax, units, true, tag)}</bdi></span>
                  {/* Warmer / cooler than the previous day — a glanceable trend
                      column (fixed width so the bars stay aligned). Decorative, so
                      it drops out on the narrowest cards to protect the layout. */}
                  <span className="hidden w-3 shrink-0 justify-center @[340px]:flex" aria-hidden="true">
                    {i > 0 && Math.abs(d.tempMax - days[i - 1].tempMax) >= 1.5 ? (
                      d.tempMax > days[i - 1].tempMax ? (
                        <ArrowUp className="size-3 text-[var(--color-hot)]" />
                      ) : (
                        <ArrowDown className="size-3 text-[var(--color-cold)]" />
                      )
                    ) : null}
                  </span>
                </div>
                <RowChevron open={open} />
              </motion.button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="inset-surface mb-2 ml-1 mr-1 rounded-2xl p-3">
                      <div className="mb-2.5 text-xs font-medium text-ink-soft">
                        {localizedCondition(d.weatherCode, code)}
                      </div>
                      <div className="grid grid-cols-1 gap-3 text-sm @min-[13rem]:grid-cols-2 @min-[27rem]:grid-cols-3">
                        <Stat icon={Droplets} caption={fmtPrecip(d.precipitationSum, units, tag, 1)} value={formatPrecipitationProbability(d.precipitationProbability, tag)} />
                        <Stat icon={Wind} caption={t("m.wind")} value={`${fmtSpeed(d.windSpeedMax, units, tag)} ${spd}`} />
                        <Stat icon={SunMedium} caption={t("m.uvIndex")} value={fmtNum(Math.round(d.uvIndexMax), tag)} />
                        <Stat icon={Sunrise} caption={t("m.sunrise")} value={fmtTime(d.sunrise)} />
                        <Stat icon={Sunset} caption={t("m.sunset")} value={fmtTime(d.sunset)} />
                        <Stat icon={Clock} caption={t("m.daylight")} value={daylight(d.sunrise, d.sunset)} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <Link href={localePath(place ? localViewPath("/long-range-forecast", place) : "/long-range-forecast", code)}
        className="mt-3 inline-flex min-h-11 max-w-full items-center rounded-xl px-2 text-sm font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        {t("nav.longrange")}
      </Link>
      {/* KEIN "Mehr"-Knopf mehr. Er klappte die restlichen dreizehn Tage auf — die Karte
          heisst jetzt nach dem, was sie zeigt, und die lange Fassung steht als
          Langfrist-Vorhersage in der Navigation. */}
    </GlassCard>
  );
}

// Loading placeholder that mirrors the LOADED card's geometry EXACTLY — same GlassCard, same header,
// and the SAME NUMBER of collapsed rows with the same grid + `py-2.5` height. The old flat
// `h-[420px]` skeleton was ~320px shorter than the real card, so the data swap grew the card and
// shoved every sibling down — the single biggest homepage CLS source (Lighthouse attributed ~0.234
// of 0.24 to this grid). Matching the height collapses that shift to ~0.
//
// DIE ZAHL MUSS MITWANDERN. Seit die Karte drei Tage zeigt statt sechzehn, stand hier ein Skelett
// aus 15 Zeilen vor einer Karte aus dreien — dieselbe Verschiebung wie damals, nur andersherum.
function TenDaySkeleton() {
  return (
    <GlassCard edge="ring">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
      <div className="@container mt-2 flex flex-col">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border-t border-white/[0.04] first:border-t-0">
            <div className="grid w-full grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 py-2.5 @max-[12rem]:grid-cols-[auto_minmax(0,1fr)_auto] @min-[24rem]:grid-cols-[minmax(0,1.2fr)_auto_auto_minmax(0,2fr)_auto]">
              <div className="col-span-full @min-[24rem]:col-span-1">
                <Skeleton className="h-5 w-9 rounded" />
                <Skeleton className="h-4 w-7 rounded" />
              </div>
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-4 w-6 rounded" />
              <div className="flex items-center gap-1.5 sm:gap-2.5 @max-[12rem]:col-span-full @max-[12rem]:row-start-3">
                <Skeleton className="h-3 w-7 rounded" />
                <Skeleton className="h-2 flex-1 rounded-full" />
                <Skeleton className="h-3 w-7 rounded" />
              </div>
              <Skeleton className="size-4 rounded" />
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
