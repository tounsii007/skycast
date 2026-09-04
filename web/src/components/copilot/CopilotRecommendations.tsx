"use client";

import { Sun, Sunrise, Sunset } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import {
  bestOutdoorWindow,
  hourlyOutdoor,
  outdoorScore,
  recommendations,
  type CopilotContext,
  type Recommendation,
} from "@/lib/copilot-engine";
import { weatherInfo } from "@/lib/weather-codes";
import { fmtZoned, fmtTemp } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Gauge } from "@/components/ui/Gauge";
import { CountUp } from "@/components/ui/CountUp";
import { BarSeries } from "@/components/ui/BarSeries";
import { Sparkline } from "@/components/ui/Sparkline";
import { Skeleton } from "@/components/ui/Skeleton";
import { ACCENTS, tint } from "@/lib/colors";

const scoreHue = (s: number) => (s >= 75 ? ACCENTS.good : s >= 50 ? ACCENTS.mod : ACCENTS.bad);

/** The outdoor-conditions advice column: a score gauge + hourly suitability, an
 *  optional sunrise/sunset card, and severity-ordered clothing/activity/health/
 *  allergy groups. `showSun` lets a host that already shows sunrise/sunset (the
 *  dashboard) hide the duplicate while keeping the rest. */
export function CopilotRecommendations({ showSun = true }: { showSun?: boolean } = {}) {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code, tag } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  if (!forecast) {
    return <Skeleton className="h-[520px] rounded-3xl glass" />;
  }
  const ctx: CopilotContext = { place, forecast, air, units, lang: code };
  const recs = recommendations(ctx);
  const score = outdoorScore(ctx);
  const scoreColor = scoreHue(score);

  // Hourly outdoor-suitability + the best window today — a data-only strip
  // (numbers, colors, Intl-localized hours), so no new translation strings.
  const hours = hourlyOutdoor(ctx, 14);
  const best = bestOutdoorWindow(hours, 3);
  // Location-local clocks, correct across the viewer's browser zone (fmtZoned).
  // Omitting hour12 lets Intl emit the locale's own spoken hour label so the bare
  // "19" reads clearly as a clock time — de "19 Uhr", fr "19 h", en "7 PM", etc.
  const fmtH = (iso: string) => fmtZoned(iso, tag, { hour: "numeric" }, forecast.timezone);
  const bestStart = best ? new Date(best.startTime).getTime() : 0;
  const bestEnd = best ? new Date(best.endTime).getTime() : 0;
  const fmtClock = (iso: string) => fmtZoned(iso, tag, { hour: "numeric", minute: "2-digit" }, forecast.timezone);

  // Sun window today (sunrise → now → sunset) — data only.
  const day0 = forecast.daily[0];
  const sunUp = day0 ? new Date(day0.sunrise).getTime() : 0;
  const sunDown = day0 ? new Date(day0.sunset).getTime() : 0;
  const nowMs = new Date(forecast.current.time).getTime();
  const sunValid = day0 != null && sunDown > sunUp;
  const dayFrac = sunValid ? Math.max(0, Math.min(1, (nowMs - sunUp) / (sunDown - sunUp))) : 0;
  const daylightMin = sunValid ? Math.round((sunDown - sunUp) / 60000) : 0;

  // Severity per recommendation group → color accent + ordering (data only,
  // no new strings: the existing red/amber/green ramp + reordering).
  const cur = forecast.current;
  const wet = ["rain", "drizzle", "thunder"].includes(weatherInfo(cur.weatherCode).kind);
  const sevClothing =
    cur.apparentTemperature <= -5 || cur.apparentTemperature >= 35
      ? 2
      : cur.apparentTemperature <= 3 || cur.apparentTemperature >= 30 || wet
        ? 1
        : 0;
  const sevActivity = score < 40 ? 2 : score < 65 ? 1 : 0;
  let sevHealth = 0;
  if (cur.uvIndex >= 9 || cur.temperature >= 35 || cur.temperature <= -10) sevHealth = 2;
  else if (cur.uvIndex >= 6 || cur.temperature >= 32 || cur.temperature <= -5) sevHealth = 1;
  if (air && air.aqi > 150) sevHealth = 2;
  else if (air && air.aqi > 100) sevHealth = Math.max(sevHealth, 1);
  let sevAllergy = 0;
  if (air) {
    const grains = Object.values(air.pollen as Record<string, number | undefined>).map((v) => v ?? 0);
    const maxPollen = grains.length ? Math.max(...grains) : 0;
    sevAllergy = maxPollen > 50 ? 2 : maxPollen > 20 ? 1 : 0;
  }
  const sevColor = (s: number) => (s >= 2 ? ACCENTS.bad : s >= 1 ? ACCENTS.mod : ACCENTS.good);
  const groups = [
    { key: "clothing", title: t("cop.grpClothing"), recs: recs.clothing, sev: sevClothing },
    { key: "activity", title: t("cop.grpActivity"), recs: recs.activity, sev: sevActivity },
    { key: "health", title: t("cop.grpHealth"), recs: recs.health, sev: sevHealth },
    { key: "allergy", title: t("cop.grpAllergy"), recs: recs.allergy, sev: sevAllergy },
  ].sort((a, b) => b.sev - a.sev);
  // Groups with nothing to report. They keep their place in the card, not their own frame.
  const quiet = groups.filter((g) => g.sev === 0 && g.recs.length > 0);

  // Hourly strip data (drop-ins for the shared chart primitives). The current
  // hour is index 0 (hourlyOutdoor starts there). Night hours are dimmed via an
  // alpha suffix; the tooltip carries the localized hour + score + temperature
  // (+ precip % when non-zero) — all data-only, so no new translation strings.
  const scoreVals = hours.map((h) => h.score);
  const tempVals = hours.map((h) => h.temp);
  const nowIdx = 0;
  const barColor = (v: number, i: number) => {
    const base = v >= 75 ? ACCENTS.good : v >= 60 ? "#9ad94c" : v >= 45 ? ACCENTS.mod : v >= 30 ? ACCENTS.warn : ACCENTS.bad;
    return hours[i].isDay ? base : `${tint(base, 55)}`;
  };
  // Per-hour scrub tooltip — richer than a bare number: the localized hour, the
  // score out of 100, a qualitative category (Great/Okay/Poor), and a temperature
  // (+ precip % when wet) pill. All data-only (existing strings), so no new i18n.
  const barTip = (i: number) => {
    const h = hours[i];
    const temp = fmtTemp(h.temp, units, true, tag);
    const cat = h.score >= 75 ? t("cop.scoreGreat") : h.score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor");
    return {
      label: fmtH(h.time),
      value: `${h.score}/100`,
      sub: cat,
      delta: h.pop > 0 ? `${temp} · ${Math.round(h.pop)}%` : temp,
      accent: scoreHue(h.score),
    };
  };
  // Localized hour labels for the overlaid temperature curve's scrub tooltip.
  const hourLabels = hours.map((h) => fmtH(h.time));
  // Tooltip for the orange TEMPERATURE curve — headlined by the temperature (the
  // curve's own value, in the hot accent), with the outdoor score kept as a delta
  // so the unified tooltip loses nothing. All data-only → no new i18n.
  const tempTip = (i: number) => {
    const h = hours[i];
    const cat = h.score >= 75 ? t("cop.scoreGreat") : h.score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor");
    return {
      label: fmtH(h.time),
      value: h.pop > 0 ? `${fmtTemp(h.temp, units, true, tag)} · ${Math.round(h.pop)}%` : fmtTemp(h.temp, units, true, tag),
      sub: cat,
      delta: `${h.score}/100`,
      deltaColor: scoreHue(h.score),
      accent: ACCENTS.hot,
    };
  };

  return (
    <div className="grid content-start gap-4">
      <GlassCard edge="breathe" edgeColor={scoreColor} className="group flex flex-col items-center">
        <CardLabel>{t("cop.outdoor")}</CardLabel>
        {/* Always-on radar sweep behind the score gauge — ambient motion (like radar)
            while the card is displayed, reduced-motion-safe. Scoped to THIS gauge. */}
        <div className="relative mt-2 inline-grid place-items-center">
          <span className="gauge-radar" style={{ "--gauge-accent": scoreColor } as React.CSSProperties} aria-hidden="true" />
          <Gauge
            value={score}
            max={100}
            color={scoreColor}
            label={`${score}`}
            labelNode={<CountUp value={score} format={(n) => `${Math.round(n)}`} />}
            sublabel={t("cop.outOf100")}
            name={t("cop.outdoor")}
            tip={{
              label: t("cop.outdoor"),
              value: `${score} / 100`,
              sub: score >= 75 ? t("cop.scoreGreat") : score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor"),
              accent: scoreColor,
            }}
          />
        </div>
        <p className="mt-1 text-center text-xs text-ink-dim">
          {score >= 75 ? t("cop.scoreGreat") : score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor")}
        </p>

        {hours.length > 0 && (
          <div className="mt-4 w-full">
            {/* No heading here. This chart plots the OUTDOOR SCORE per hour, not the hourly
                forecast — it was labelled `sec.hourly`, which both misnamed it and made
                "Stündliche Vorhersage" appear TWICE as an <h2> on /de (measured 04.09.2026),
                once here and once on the real hourly strip in the main column. The card's own
                label two rows up already says `cop.outdoor`, and the legend below the chart
                repeats it beside the colour key, so a third heading said nothing a reader
                did not already have. */}
            <div className="mb-1.5 flex items-center justify-end">
              {best && (
                <span className="flex items-center gap-1 text-[11px] text-ink-soft">
                  <Sun className="size-3 text-good" />
                  <span className="tnum">{fmtH(best.startTime)}–{fmtH(best.endTime)}</span>
                </span>
              )}
            </div>
            <div className="relative">
              {/* Best-window band — a soft green column behind the bars. */}
              {best && (
                <div
                  className="pointer-events-none absolute inset-y-0 z-0 rounded-lg"
                  style={{
                    left: `${(Math.max(0, hours.findIndex((h) => new Date(h.time).getTime() >= bestStart)) / hours.length) * 100}%`,
                    width: `${(hours.filter((h) => { const m = new Date(h.time).getTime(); return m >= bestStart && m <= bestEnd; }).length / hours.length) * 100}%`,
                    background: "linear-gradient(180deg, rgba(56,224,138,0.16), rgba(56,224,138,0.02))",
                    boxShadow: "inset 0 0 0 1px rgba(56,224,138,0.35)",
                  }}
                />
              )}
              {/* "Now" marker at the leading edge (index 0 = current hour). */}
              <div
                className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white/60"
                style={{ left: `${((nowIdx + 0.5) / hours.length) * 100}%`, boxShadow: "0 0 6px rgba(255,255,255,0.6)" }}
              />
              {/* Score bars — per-hour color, scrub tooltip + arrow-key a11y (BarSeries). */}
              <BarSeries
                className="relative z-[5]"
                values={scoreVals}
                max={100}
                color={barColor}
                height={72}
                ariaLabel={t("cop.outdoor")}
                tickEvery={3}
                tickLabel={(i) => fmtH(hours[i].time)}
                tip={barTip}
              />
              {/* Temperature curve overlaid on the bar area — now the top INTERACTIVE
                  layer: hovering anywhere rides a crosshair dot along the orange line
                  and shows the hour's temperature (+ score) tooltip. */}
              <Sparkline
                className="absolute inset-x-0 top-0 z-[6]"
                values={tempVals}
                height={72}
                color={ACCENTS.hot}
                fill={false}
                dot={false}
                live={false}
                animate={false}
                strokeWidth={1.5}
                interactive
                ariaLabel={t("chart.temp")}
                times={hourLabels}
                tip={tempTip}
              />
            </div>
            {/* Legend — titles the two series so the orange curve reads as the
                temperature, not an unlabelled overlay. */}
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-ink-dim">
              <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2.5 rounded-sm" style={{ background: ACCENTS.good }} aria-hidden="true" />{t("cop.outdoor")}</span>
              <span className="inline-flex items-center gap-1.5"><span className="inline-block h-[3px] w-3.5 rounded-full" style={{ background: ACCENTS.hot }} aria-hidden="true" />{t("chart.temp")}</span>
            </div>
            {best && (
              <div className="mt-1.5 text-center text-[11px] text-ink-dim">
                {t("sec.bestToday")} ·{" "}
                <span className="font-semibold" style={{ color: scoreHue(best.score) }}>{best.score}</span>
                <span className="text-ink-dim">/100</span>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {showSun && sunValid && day0 && (
        <GlassCard edge="ring">
          <CardLabel>{t("m.sunrise")} &amp; {t("m.sunset")}</CardLabel>
          <div
            className="relative mt-4 h-2 rounded-full"
            style={{ background: `linear-gradient(90deg,#1b2440,${ACCENTS.warn} 25%,${ACCENTS.mod} 50%,${ACCENTS.warn} 75%,#1b2440)` }}
          >
            {cur.isDay && dayFrac > 0 && dayFrac < 1 && (
              <div
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-mod"
                style={{ left: `${dayFrac * 100}%`, boxShadow: "0 0 8px rgba(255,210,76,0.9)" }}
              />
            )}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <Sunrise className="size-4 text-warn" />
              <div>
                <div className="font-medium tnum text-ink">{fmtClock(day0.sunrise)}</div>
                <div className="text-ink-dim">{t("m.sunrise")}</div>
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium tnum text-ink-soft">
                {Math.floor(daylightMin / 60)}h {String(daylightMin % 60).padStart(2, "0")}m
              </div>
              <div className="text-ink-dim">{t("m.daylight")}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="text-end">
                <div className="font-medium tnum text-ink">{fmtClock(day0.sunset)}</div>
                <div className="text-ink-dim">{t("m.sunset")}</div>
              </div>
              <Sunset className="size-4 text-hot" />
            </div>
          </div>
        </GlassCard>
      )}

      {groups.filter((g) => g.sev > 0).map((g) => (
        <RecGroup key={g.key} title={g.title} recs={g.recs} accent={sevColor(g.sev)} />
      ))}
      {/* Measured on /de on 04.09.2026: on a calm day ALL FOUR groups sit at severity 0, and
          each still rendered a full card — "Gesundheit & Sicherheit / Keine Gesundheitswarnungen"
          and an allergy card whose two rows both read "Niedrig · ≈ 0/m³". Together with the
          all-clear alerts card that was 363 px of the sidebar's most valuable space saying
          nothing is happening, above the fold, on the most common kind of day.
          Quiet groups now share ONE card, one line each: the group's own name and the headline
          of its first recommendation. Nothing is hidden — the same words, without four frames
          around them — and no new string was invented for it. */}
      {quiet.length > 0 && <QuietGroups groups={quiet} accent={ACCENTS.good} />}
    </div>
  );
}

/**
 * The quiet half of the advice, in one card.
 *
 * One row per group: its icon, its name, and the headline of its first recommendation — the
 * detail line is dropped because at severity 0 it only restates the headline ("Keine besonderen
 * UV-, Hitze-, Kälte- oder Luftprobleme" under "Keine Gesundheitswarnungen"). Four cards of
 * roughly 140 px become one of roughly 130 px.
 */
function QuietGroups({ groups, accent }: { groups: Array<{ key: string; title: string; recs: Recommendation[] }>; accent?: string }) {
  return (
    <GlassCard edge="breathe" edgeColor={accent} className="group">
      <div className="flex flex-col gap-1.5">
        {groups.map((g) => (
          <div key={g.key} className="flex items-baseline gap-2">
            <span className="text-sm leading-none">{g.recs[0].icon}</span>
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{g.title}</span>
            <span className="truncate text-xs text-ink-soft">{g.recs[0].title}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

function RecGroup({ title, recs, accent }: { title: string; recs: Recommendation[]; accent?: string }) {
  return (
    <GlassCard edge="breathe" edgeColor={accent} className="group">
      <div className="flex items-center gap-2">
        {accent && <span className="h-3.5 w-1 rounded-full" style={{ background: accent }} />}
        <CardLabel>{title}</CardLabel>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {recs.map((r, i) => (
          <div key={i} className="inset-surface flex items-start gap-2.5 rounded-xl p-2.5">
            <span className="text-lg leading-none">{r.icon}</span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">{r.title}</div>
              <div className="text-xs leading-snug text-ink-dim">{r.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
