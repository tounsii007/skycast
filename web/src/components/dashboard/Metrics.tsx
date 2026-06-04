"use client";

import { useEffect, useState } from "react";
import { Droplets, Sunrise as SunriseIcon, Sunset as SunsetIcon, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useT, useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { aqiBand, compass, dewPoint, fmtSpeed, fmtTemp, uvBand } from "@/lib/units";
import { Gauge } from "@/components/ui/Gauge";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

/* ------------------------------ Air quality ------------------------------ */
export function AirQualityCard() {
  const { place } = useLocation();
  const { t, code } = useLocale();
  const { data: air, loading } = useAirQuality(place.latitude, place.longitude);

  if (loading || !air) {
    return <GlassCard className="h-[230px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const band = aqiBand(air.aqi, code);
  return (
    <GlassCard className="flex flex-col items-center">
      <CardLabel>{t("m.airQuality")} · US AQI</CardLabel>
      <div className="mt-2">
        <Gauge value={air.aqi} max={300} color={band.color} label={`${Math.round(air.aqi)}`} sublabel={band.label} />
      </div>
      <div className="mt-2 flex w-full justify-around text-center text-xs text-ink-dim">
        <div><div className="font-semibold text-ink-soft">{air.pm25.toFixed(0)}</div>PM2.5</div>
        <div><div className="font-semibold text-ink-soft">{air.pm10.toFixed(0)}</div>PM10</div>
        <div><div className="font-semibold text-ink-soft">{air.ozone.toFixed(0)}</div>O₃</div>
      </div>
    </GlassCard>
  );
}

/* ---------------------------------- UV ----------------------------------- */
export function UvCard() {
  const { forecast, loading } = useForecastData();
  const { t, code } = useLocale();
  if (loading || !forecast) {
    return <GlassCard className="h-[230px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const uv = forecast.current.uvIndex;
  const band = uvBand(uv, code);
  return (
    <GlassCard className="flex flex-col items-center">
      <CardLabel>{t("m.uvIndex")}</CardLabel>
      <div className="mt-2">
        <Gauge value={uv} max={12} color={band.color} label={`${uv.toFixed(0)}`} sublabel={band.label} />
      </div>
      <p className="mt-2 text-center text-xs text-ink-dim">
        {uv >= 6 ? t("uv.adviceHigh") : t("uv.adviceLow")}
      </p>
    </GlassCard>
  );
}

/* ----------------------------- Sunrise / set ----------------------------- */
export function SunriseSunsetCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag } = useLocale();
  // Read the wall clock only on the client, after mount, so SSR and the first
  // client render emit identical markup (no hydration mismatch). `null` is the
  // neutral server / pre-hydration state; refresh the live position each minute.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  if (loading || !forecast) {
    return <GlassCard className="h-[230px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const today = forecast.daily[0];
  const rise = new Date(today.sunrise).getTime();
  const set = new Date(today.sunset).getTime();
  const frac = now == null ? 0 : Math.max(0, Math.min(1, (now - rise) / (set - rise || 1)));

  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(tag, { hour: "numeric", minute: "2-digit", timeZone: forecast.timezone }).format(new Date(iso));
  const lengthMs = set - rise;
  const h = Math.floor(lengthMs / 3600_000);
  const m = Math.floor((lengthMs % 3600_000) / 60000);

  // Sun position along a semicircular arc.
  const angle = Math.PI * (1 - frac);
  const cx = 50 + 42 * Math.cos(angle);
  const cy = 56 - 42 * Math.sin(angle);

  return (
    <GlassCard>
      <CardLabel>{t("m.sunrise")} &amp; {t("m.sunset").toLowerCase()}</CardLabel>
      <div className="relative mt-3">
        <svg viewBox="0 0 100 62" className="w-full">
          <defs>
            <linearGradient id="arc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff9f43" />
              <stop offset="50%" stopColor="#ffd24c" />
              <stop offset="100%" stopColor="#ff9f43" />
            </linearGradient>
          </defs>
          <path d="M8,56 A42,42 0 0 1 92,56" fill="none" stroke="rgba(148,168,214,0.16)" strokeWidth="1.5" strokeDasharray="2 2" />
          <path d="M8,56 A42,42 0 0 1 92,56" fill="none" stroke="url(#arc)" strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - frac} />
          {now != null && frac > 0 && frac < 1 && (
            <circle cx={cx} cy={cy} r="3.5" fill="#ffd24c" style={{ filter: "drop-shadow(0 0 5px rgba(255,210,76,0.9))" }} />
          )}
          <line x1="8" y1="56" x2="92" y2="56" stroke="rgba(148,168,214,0.2)" strokeWidth="1" />
        </svg>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SunriseIcon className="size-4 text-warn" />
          <div>
            <div className="text-sm font-medium text-ink">{fmt(today.sunrise)}</div>
            <div className="text-xs text-ink-dim">{t("m.sunrise")}</div>
          </div>
        </div>
        <div className="text-center text-xs text-ink-dim">
          <div className="font-medium text-ink-soft">{h}h {m}m</div>
          {t("m.daylight")}
        </div>
        <div className="flex items-center gap-2">
          <div className="text-end">
            <div className="text-sm font-medium text-ink">{fmt(today.sunset)}</div>
            <div className="text-xs text-ink-dim">{t("m.sunset")}</div>
          </div>
          <SunsetIcon className="size-4 text-hot" />
        </div>
      </div>
    </GlassCard>
  );
}

/* --------------------------------- Wind ---------------------------------- */
export function WindCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const t = useT();
  if (loading || !forecast) {
    return <GlassCard className="h-[230px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const c = forecast.current;
  const spd = units === "imperial" ? "mph" : "km/h";
  return (
    <GlassCard className="flex flex-col items-center">
      <CardLabel>{t("m.wind")}</CardLabel>
      <div className="relative mt-3 grid size-[120px] place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0">
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(148,168,214,0.14)" strokeWidth="1.5" />
          {["N", "E", "S", "W"].map((d, i) => {
            const a = (i * 90 - 90) * (Math.PI / 180);
            return (
              <text key={d} x={60 + 46 * Math.cos(a)} y={60 + 46 * Math.sin(a) + 3} textAnchor="middle" fontSize="9" fill="rgba(170,180,207,0.8)">{d}</text>
            );
          })}
          <g transform={`rotate(${c.windDirection} 60 60)`}>
            <path d="M60,22 L66,60 L60,54 L54,60 Z" fill="#4cc9ff" />
            <path d="M60,98 L66,60 L60,66 L54,60 Z" fill="rgba(148,168,214,0.4)" />
          </g>
        </svg>
        <div className="text-center">
          <div className="text-2xl font-semibold text-ink">{fmtSpeed(c.windSpeed, units)}</div>
          <div className="text-xs text-ink-dim">{spd}</div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
        <Wind className="size-3.5 text-brand" />
        {t("wind.from")} {compass(c.windDirection)} · {t("wind.gusts")} {fmtSpeed(c.windGusts, units)} {spd}
      </div>
    </GlassCard>
  );
}

/* ------------------------------- Humidity -------------------------------- */
export function HumidityCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const t = useT();
  if (loading || !forecast) {
    return <GlassCard className="h-[230px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const c = forecast.current;
  const level = c.humidity >= 70 ? t("hum.high") : c.humidity >= 40 ? t("hum.comfortable") : t("hum.dry");
  return (
    <GlassCard className="flex flex-col">
      <CardLabel>{t("m.humidity")}</CardLabel>
      <div className="mt-3 flex items-end gap-2">
        <Droplets className="mb-1 size-6 text-brand" />
        <span className="text-4xl font-semibold text-ink">{c.humidity}</span>
        <span className="mb-1 text-lg text-ink-soft">%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-gradient-to-r from-brand/60 to-brand" style={{ width: `${c.humidity}%` }} />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-xs text-ink-dim">
        <span>{level}</span>
        <span>{t("m.dewPt")} {fmtTemp(dewPoint(c.temperature, c.humidity), units)}</span>
        <span>{t("m.cloud")} {c.cloudCover}%</span>
      </div>
    </GlassCard>
  );
}
