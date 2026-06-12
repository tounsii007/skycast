"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Droplets, Eye, Gauge as GaugeIcon, Sunrise as SunriseIcon, Sunset as SunsetIcon, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useT, useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { aqiBand, compass, dewPoint, fmtSpeed, fmtTemp, toDistance, uvBand } from "@/lib/units";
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
  const isUp = now != null && frac > 0 && frac < 1;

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
        <svg viewBox="0 0 100 62" className="w-full overflow-visible">
          <defs>
            <linearGradient id="sunArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff9f43" />
              <stop offset="50%" stopColor="#ffd24c" />
              <stop offset="100%" stopColor="#ff9f43" />
            </linearGradient>
            <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,184,84,0.30)" />
              <stop offset="100%" stopColor="rgba(255,184,84,0)" />
            </linearGradient>
          </defs>
          {/* warm sky glow beneath the arc */}
          <motion.path
            d="M8,56 A42,42 0 0 1 92,56 Z"
            fill="url(#sunSky)"
            initial={{ opacity: 0 }}
            animate={{ opacity: isUp ? 1 : 0.3 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
          {/* dotted full track */}
          <path d="M8,56 A42,42 0 0 1 92,56" fill="none" stroke="rgba(148,168,214,0.16)" strokeWidth="1.5" strokeDasharray="2 3" />
          {/* progress arc — draws in to the live sun position */}
          <motion.path
            d="M8,56 A42,42 0 0 1 92,56"
            fill="none"
            stroke="url(#sunArc)"
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 1 - frac }}
            transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }}
          />
          <line x1="8" y1="56" x2="92" y2="56" stroke="rgba(148,168,214,0.2)" strokeWidth="1" />
          {isUp && (
            <motion.g
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1, type: "spring", stiffness: 220, damping: 16 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              <motion.circle
                cx={cx}
                cy={cy}
                r={6}
                fill="rgba(255,210,76,0.22)"
                animate={{ r: [6, 9.5, 6], opacity: [0.55, 0.12, 0.55] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <circle cx={cx} cy={cy} r="3.6" fill="#ffd24c" style={{ filter: "drop-shadow(0 0 6px rgba(255,210,76,0.95))" }} />
            </motion.g>
          )}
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
          {/* Central hub so the speed reads cleanly above the needle */}
          <circle cx="60" cy="60" r="23" fill="rgba(8,12,24,0.82)" stroke="rgba(148,168,214,0.16)" strokeWidth="1" />
        </svg>
        <div className="relative text-center">
          <div className="text-[26px] font-semibold leading-none text-ink">{fmtSpeed(c.windSpeed, units)}</div>
          <div className="mt-1 text-[10px] uppercase tracking-wide text-ink-dim">{spd}</div>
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

/* ------------------------------- Pressure -------------------------------- */
export function PressureCard() {
  const { forecast, loading } = useForecastData();
  const t = useT();
  if (loading || !forecast) {
    return <GlassCard className="h-[150px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const p = forecast.current.pressure; // hPa at mean sea level
  const lo = 980;
  const hi = 1040;
  const pct = Math.max(0, Math.min(1, (p - lo) / (hi - lo))) * 100;
  return (
    <GlassCard className="flex flex-col">
      <CardLabel>{t("m.pressure")}</CardLabel>
      <div className="mt-3 flex items-end gap-2">
        <GaugeIcon className="mb-1 size-6 text-brand" />
        <span className="text-4xl font-semibold text-ink">{p.toFixed(0)}</span>
        <span className="mb-1 text-lg text-ink-soft">hPa</span>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-cold/70 via-brand/70 to-warn/70">
        <motion.div
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-ink"
          initial={{ left: "50%" }}
          animate={{ left: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-xs text-ink-dim">
        <span>{lo}</span>
        <span>hPa</span>
        <span>{hi}</span>
      </div>
    </GlassCard>
  );
}

/* ------------------------------ Visibility ------------------------------- */
export function VisibilityCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const t = useT();
  if (loading || !forecast) {
    return <GlassCard className="h-[150px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const km = forecast.current.visibility / 1000;
  const dist = units === "imperial" ? "mi" : "km";
  const val = toDistance(km, units);
  const pct = Math.max(0, Math.min(1, km / 24)) * 100;
  return (
    <GlassCard className="flex flex-col">
      <CardLabel>{t("m.visibility")}</CardLabel>
      <div className="mt-3 flex items-end gap-2">
        <Eye className="mb-1 size-6 text-brand" />
        <span className="text-4xl font-semibold text-ink">{val.toFixed(0)}</span>
        <span className="mb-1 text-lg text-ink-soft">{dist}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand/50 to-brand"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-xs text-ink-dim">
        <span>0</span>
        <span>{dist}</span>
        <span>24+</span>
      </div>
    </GlassCard>
  );
}
