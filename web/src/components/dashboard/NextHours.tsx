"use client";

import { CloudRain, Thermometer } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtPercent, fmtTemp, fmtZoned, tempInk } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, effectivePop } from "@/lib/weather-codes";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { BarSeries } from "@/components/ui/BarSeries";
import { Skeleton } from "@/components/ui/Skeleton";

// Warm amber for the temperature card's breathing edge (matches the heatmap's hot end).
const ACCENT_WARM = "#ff9f43";

/** Localized HH:MM for a forecast hour in the PLACE's local clock, correct for
 *  both providers and the viewer's browser zone (see fmtZoned): naive-local
 *  Open-Meteo strings render verbatim, met.no UTC-Z instants format in `timezone`. */
function hourLabel(iso: string, timezone: string, tag: string): string {
  return fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, timezone);
}

/** The forecast hours from "now" forward, capped at `count`. */
function forwardHours(forecast: NonNullable<ReturnType<typeof useForecastData>["forecast"]>, count: number) {
  const now = new Date(forecast.current.time).getTime();
  return forecast.hourly.filter((h) => new Date(h.time).getTime() >= now - 3600_000).slice(0, count);
}

/**
 * 48-hour temperature ribbon — a glanceable heatmap (one colour-ramped cell per
 * hour, night cells dimmed) that complements the detailed 24h HourlyStrip and
 * the 16-day chart with a compact "where's the heat" view. Fills the otherwise
 * empty space beside the tall 16-day list on wide screens.
 */
export function NextHoursTempCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  if (loading || !forecast) return <Skeleton className="h-[188px] rounded-3xl glass" />;
  const hours = forwardHours(forecast, 48);
  if (!hours.length) return null;
  const temps = hours.map((h) => h.temperature);
  const tMin = Math.min(...temps);
  const tMax = Math.max(...temps);
  // Daypart min/max across the 48h window, bucketed by the PLACE's local hour
  // (morning 06–11, afternoon 12–17, evening 18–23). Hour read via a fixed en-US
  // 24h zoned formatter so non-Latin digit locales (ar/fa) still parse an integer,
  // and both providers' time formats (naive-local Open-Meteo / UTC-Z met.no) resolve.
  const localHour = (iso: string) => parseInt(fmtZoned(iso, "en-US", { hour: "2-digit", hour12: false }, forecast.timezone), 10);
  const dpBuckets: Record<string, number[]> = { morning: [], afternoon: [], evening: [] };
  for (const h of hours) {
    const hh = localHour(h.time);
    if (hh >= 6 && hh <= 11) dpBuckets.morning.push(h.temperature);
    else if (hh >= 12 && hh <= 17) dpBuckets.afternoon.push(h.temperature);
    else if (hh >= 18 && hh <= 23) dpBuckets.evening.push(h.temperature);
  }
  const dpRange = (a: number[]) => (a.length ? { min: Math.min(...a), max: Math.max(...a) } : null);
  const dayparts = [
    { key: "pro.daypart.morning", range: dpRange(dpBuckets.morning) },
    { key: "pro.daypart.afternoon", range: dpRange(dpBuckets.afternoon) },
    { key: "pro.daypart.evening", range: dpRange(dpBuckets.evening) },
  ];
  return (
    <GlassCard edge="breathe" edgeColor={ACCENT_WARM} className="group flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <CardLabel>{t("pro.temp48.title")}</CardLabel>
        <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-warn/10 text-warn transition-transform duration-300 group-hover:scale-110"><Thermometer className="size-4" /></span>
      </div>
      {/* KEIN Farbband mehr. 48 Zellen ohne Zahlen, mit einer Achse, die nur jede achte
          Stunde beschriftet — abgelesen werden konnte daraus nichts als "es wird waermer",
          und dafuer sagen die drei Kacheln darunter zwei Zeilen tiefer schon konkrete Grade.
          Der Griff nach dem Scrub-Werkzeug (antippen und halten, um EINE Stunde zu erfahren)
          war auf dem Telefon ohnehin unauffindbar; die Stundenprognose in der Hauptspalte
          nennt dieselben Stunden im Klartext.

          Geblieben ist genau das, was ohne Interaktion lesbar war: Min/Max ueber die 48
          Stunden und die drei Tagesabschnitte. */}
      <div className="mt-2 flex items-center gap-4 text-xs text-ink-dim">
        <span className="tnum whitespace-nowrap">{t("chart.low")} <span className="font-semibold text-ink-soft">{fmtTemp(tMin, units, true, tag)}</span></span>
        <span className="tnum whitespace-nowrap">{t("chart.high")} <span className={hotCls("font-semibold text-ink-soft", tMax)} style={hotStyle(tMax)}>{fmtTemp(tMax, units, true, tag)}</span></span>
      </div>
      {/* Per-daypart min/max across the 48h window. grid-cols-3 with a fixed
          minmax(0,1fr) track + truncating labels + non-wrapping values, so three
          tiles never overlap or overflow even in the narrowest dashboard column. */}
      <dl className="mt-2.5 grid grid-cols-3 gap-1.5">
        {dayparts.map((d) => (
          <div key={d.key} className="inset-surface min-w-0 rounded-xl px-1.5 py-1.5 text-center">
            <dt className="truncate text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{t(d.key)}</dt>
            {d.range ? (
              <dd className="tnum mt-0.5 whitespace-nowrap text-xs font-semibold">
                <span style={{ color: tempInk(d.range.min) }}>{fmtTemp(d.range.min, units, false, tag)}°</span>
                <span className="text-ink-dim">–</span>
                <span style={{ color: tempInk(d.range.max) }}>{fmtTemp(d.range.max, units, false, tag)}°</span>
              </dd>
            ) : (
              <dd className="mt-0.5 text-xs text-ink-dim">—</dd>
            )}
          </div>
        ))}
      </dl>
    </GlassCard>
  );
}

/**
 * 24-hour precipitation window — hourly rain-probability bars (intensity-ramped
 * blue) with the peak called out, so "when will it rain" reads at a glance.
 *
 * NUR BEI ECHTEM REGENRISIKO. Die Karte stand jeden Tag da und sagte an den meisten "55 %"
 * oder "20 %" — eine Zahl, die niemanden zu etwas bewegt und eine ganze Kachel kostete. Ab
 * REGENRISIKO_SCHWELLE ist sie eine Nachricht: nimm einen Schirm mit. Darunter gibt es sie
 * nicht, und die Stundenprognose in der Hauptspalte fuehrt die Regenwahrscheinlichkeit
 * ohnehin je Stunde mit.
 *
 * Kein Ladeskelett mehr. Es hielt 132 px frei fuer eine Karte, die an den meisten Tagen gar
 * nicht kommt — der Platz waere jedes Mal wieder zusammengefallen, sobald die Daten da sind.
 * Jetzt waechst die Seite nur an den Tagen, an denen die Karte auch etwas zu sagen hat.
 */
const REGENRISIKO_SCHWELLE = 75;

export function NextHoursPrecipCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag, code } = useLocale();
  if (loading || !forecast) return null;
  const hours = forwardHours(forecast, 24);
  if (!hours.length) return null;
  // Show a code-derived probability when the upstream reports 0 for a rainy/snowy hour
  // (Open-Meteo drops POP past ~7 days; MET Norway ships none) — never "0%" while it rains.
  const pop = hours.map((h) => effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation));
  const peak = pop.length ? Math.max(...pop) : 0;
  // Gerundet geprueft, damit die Karte zu der Zahl passt, die sie ANZEIGT: bei 75,4 % stuende
  // sonst "75 %" ueber einer Karte, die es laut Regel gar nicht geben duerfte.
  if (Math.round(peak) <= REGENRISIKO_SCHWELLE) return null;
  const labels = hours.map((h) => hourLabel(h.time, forecast.timezone, tag));
  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("chart.precip")}</CardLabel>
        <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><CloudRain className="size-4" /></span>
      </div>
      <div className="mt-2 flex items-end gap-2">
        <span className="tnum text-3xl font-semibold text-ink">{fmtNum(Math.round(peak), tag)}</span>
        <span className="mb-1 text-sm text-ink-soft">% {t("pro.storm.rainChance")}</span>
      </div>
      <BarSeries
        values={pop}
        max={100}
        color={(v) => `rgba(76, 201, 255, ${(0.3 + (0.55 * Math.min(v, 100)) / 100).toFixed(2)})`}
        times={labels}
        height={40}
        className="mt-2"
        formatValue={(v) => fmtPercent(Math.round(v), tag)}
        // Enriched tooltip: time + rain-chance% + the hour's condition (localized, no new i18n).
        tip={(i) => ({
          label: labels[i],
          value: fmtPercent(Math.round(pop[i]), tag),
          sub: localizedCondition(hours[i].weatherCode, code),
          accent: "#4cc9ff",
        })}
        tickEvery={6}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={t("chart.precip")}
      />
    </GlassCard>
  );
}
