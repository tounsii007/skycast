"use client";

// Personalized "Today" highlights strip on the overview — a few data-driven, at-a-
// glance insights derived from the live forecast: sunrise / sunset times, the day's
// UV peak (value + hour) and the next likely rain. Reuses existing localized labels
// (m.sunrise / m.sunset / m.uvIndex / m.rain / lbl.today); the values are times /
// numbers (language-neutral). Times go through fmtZoned (the forecast-tz contract —
// never new Date()+timeZone for display), so they read correctly across time zones.
import type { ComponentType } from "react";
import { CloudRain, Sparkles, Sunrise, Sunset, SunMedium } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtPercent, fmtZoned } from "@/lib/units";
import { ACCENTS, METRIC, tint } from "@/lib/colors";
import { effectivePop } from "@/lib/weather-codes";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

const round = (n: number) => Math.round(n);
const dayOf = (iso: string) => (iso || "").slice(0, 10);

interface Chip {
  icon: ComponentType<{ className?: string; style?: React.CSSProperties; "aria-hidden"?: boolean | "true" | "false" }>;
  color: string;
  label: string;
  value: string;
  /** Extra classes for the chip — the sun times hide from lg up, see below. */
  className?: string;
}

export function TodayInsights() {
  const { forecast, loading } = useForecastData();
  const { t, tag } = useLocale();

  if (loading || !forecast) return null;
  const fc = forecast;
  const d0 = fc.daily?.[0];
  if (!d0) return null;

  const tz = fc.timezone;
  const hhmm = (s: string) => fmtZoned(s, tag, { hour: "2-digit", minute: "2-digit" }, tz);
  const hh = (s: string) => fmtZoned(s, tag, { hour: "numeric" }, tz);
  const today = dayOf(fc.current.time);
  const dayHours = (fc.hourly ?? []).filter((h) => dayOf(h.time) === today);
  const nowMs = new Date(fc.current.time).getTime();

  // Highest UV hour of today (value + when it peaks).
  let uvPeak: (typeof dayHours)[number] | null = null;
  for (const h of dayHours) if (h.uvIndex != null && (!uvPeak || h.uvIndex > uvPeak.uvIndex)) uvPeak = h;
  // Next hour today (from now) with a real chance of rain. Uses effectivePop so an hour
  // that is clearly raining by its weather code counts even when the upstream POP is 0.
  const rainChance = (h: (typeof dayHours)[number]) => effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation);
  const rain = (fc.hourly ?? []).find(
    (h) => dayOf(h.time) === today && new Date(h.time).getTime() >= nowMs - 3600_000 && rainChance(h) >= 40,
  );

  const chips: Chip[] = [];
  // Sun times only below lg. From lg up (the useLargeViewport breakpoint, 1024 px) the sidebar's
  // SunriseSunsetCard shows both times on its arc, and the hero already counts down to sunset — the
  // desktop overview carried the same two times three times (live, 12.09.2026). On phones the arc
  // card is not rendered, so these chips stay the only place for the times there.
  if (d0.sunrise) chips.push({ icon: Sunrise, color: ACCENTS.warn, label: t("m.sunrise"), value: hhmm(d0.sunrise), className: "lg:hidden" });
  if (d0.sunset) chips.push({ icon: Sunset, color: ACCENTS.hot, label: t("m.sunset"), value: hhmm(d0.sunset), className: "lg:hidden" });
  if (uvPeak && uvPeak.uvIndex >= 3)
    chips.push({ icon: SunMedium, color: METRIC.uv, label: t("m.uvIndex"), value: `${fmtNum(round(uvPeak.uvIndex), tag)} · ${hh(uvPeak.time)}` });
  if (rain)
    chips.push({ icon: CloudRain, color: METRIC.precip, label: t("m.rain"), value: `${fmtPercent(round(rainChance(rain)), tag)} · ${hh(rain.time)}` });

  if (chips.length === 0) return null;

  return (
    <GlassCard edge="ring">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="size-4 shrink-0" style={{ color: "var(--accent-now)" }} aria-hidden="true" />
        <CardLabel>{t("lbl.today")}</CardLabel>
      </div>
      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <div key={c.label} className={`metric-tile flex items-center gap-2.5 px-3 py-2 ${c.className ?? ""}`}>
            <span className="grid size-8 shrink-0 place-items-center rounded-xl" style={{ background: `${tint(c.color, 12)}`, boxShadow: `inset 0 0 0 1px ${tint(c.color, 20)}` }}>
              <c.icon className="size-4" style={{ color: c.color }} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{c.label}</span>
              <span className="tnum block text-sm font-semibold text-ink">{c.value}</span>
            </span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
