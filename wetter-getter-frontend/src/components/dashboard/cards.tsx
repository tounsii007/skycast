import Link from "next/link";
import { Sunrise, Sunset, TriangleAlert, ChevronRight, CloudRain, Droplets, Sun, Radio, Flower2, Waves, Wind } from "lucide-react";
import type { ForecastResponse, AirQuality, WeatherAlert, CityRef } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { SECTIONS } from "@/components/shell/nav";
import { aqiBand, uvBand, fmtTimeShort, windDirLabel } from "@/lib/weather";
import { moonInfo } from "@/lib/astro";
import { sunArcProgress } from "@/lib/astro";
import { SunArc } from "@/components/ui/SunArc";
import { Ring } from "@/components/ui/Ring";
import { RadarMini } from "@/components/weather/RadarMini";
import { Card, CardTitle } from "@/components/ui/Card";

const SEV_STYLE: Record<string, { text: string; ring: string; bg: string }> = {
  warning: { text: "text-danger", ring: "border-danger/40", bg: "from-danger/20" },
  watch: { text: "text-warm", ring: "border-warm/40", bg: "from-warm/20" },
  advisory: { text: "text-sun", ring: "border-sun/40", bg: "from-sun/15" },
};

// ── Sun path ────────────────────────────────────────────────────────────────
export function SunPathCard({ forecast, dict }: { forecast: ForecastResponse; dict: Dict }) {
  const day = forecast.daily[0];
  const progress = sunArcProgress(day.sunrise, day.sunset);
  return (
    <Card className="card-pad">
      <CardTitle>{dict.cards.sunPath}</CardTitle>
      <div className="mt-3">
        <SunArc progress={progress} className="h-24 w-full" />
      </div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 text-ink"><Sunrise className="h-4 w-4 text-sun" /> {fmtTimeShort(day.sunrise)}</div>
        <div className="text-center text-xs text-ink-muted">
          {dict.metrics.daylight}<br />
          <span className="font-semibold text-ink">{Math.floor(day.daylightHours)}h {Math.round((day.daylightHours % 1) * 60)}min</span>
        </div>
        <div className="flex items-center gap-1.5 text-ink"><Sunset className="h-4 w-4 text-warm" /> {fmtTimeShort(day.sunset)}</div>
      </div>
    </Card>
  );
}

// ── Severe alerts ─────────────────────────────────────────────────────────────
export function SevereCard({ alerts, dict, locale }: { alerts: WeatherAlert[]; dict: Dict; locale: Locale }) {
  const noWarn = locale === "en" ? "No active warnings in your region." : locale === "fr" ? "Aucune alerte active dans votre région." : "Aktuell keine Unwetterwarnungen in deiner Region.";
  if (alerts.length === 0) {
    return (
      <Card className="card-pad">
        <CardTitle>{dict.cards.severeTitle}</CardTitle>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-good/25 bg-good/10 p-3 text-sm text-ink-muted">
          <TriangleAlert className="h-4 w-4 text-good" /> {noWarn}
        </div>
      </Card>
    );
  }
  const top = alerts[0];
  const s = SEV_STYLE[top.severity] ?? SEV_STYLE.advisory;
  return (
    <Card className={`relative overflow-hidden border ${s.ring} card-pad`}>
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.bg} to-transparent`} />
      <div className="relative">
        <CardTitle>
          <span className={`flex items-center gap-1.5 ${s.text}`}><TriangleAlert className="h-4 w-4" /> {dict.cards.severeTitle}</span>
        </CardTitle>
        <div className="mt-3">
          <div className={`text-base font-semibold ${s.text}`}>{top.title}</div>
          <p className="mt-1 text-sm text-ink-muted">{top.detail}</p>
        </div>
        {alerts.length > 1 && (
          <div className="mt-2 text-xs text-ink-muted">+{alerts.length - 1} {locale === "en" ? "more alerts" : locale === "fr" ? "autres alertes" : "weitere Warnungen"}</div>
        )}
        <Link href={`/${locale}/${SECTIONS.severe}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-cyan hover:underline">
          {dict.common.showMore} <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}

// ── Air quality ───────────────────────────────────────────────────────────────
export function AqiCard({ air, cityName, dict, locale }: { air: AirQuality; cityName: string; dict: Dict; locale: Locale }) {
  const band = aqiBand(air.aqi, locale);
  return (
    <Card className="card-pad">
      <CardTitle right={<Link href={`/${locale}/${SECTIONS.air}`} className="text-cyan"><ChevronRight className="h-4 w-4" /></Link>}>
        {dict.cards.airQuality}
      </CardTitle>
      <div className="mt-1 text-xs text-ink-muted">{cityName}</div>
      <div className="mt-3 flex items-center gap-4">
        <Ring value={Math.min(air.aqi, 200)} max={200} color={band.color} size={96}>
          <div className="text-center">
            <div className="text-2xl font-bold text-ink">{Math.round(air.aqi)}</div>
            <div className="text-[10px] text-ink-muted">AQI</div>
          </div>
        </Ring>
        <div>
          <div className="text-lg font-semibold" style={{ color: band.color }}>{band.label}</div>
          <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-ink-muted">
            <span>PM2.5 <b className="text-ink">{Math.round(air.pm25)}</b></span>
            <span>PM10 <b className="text-ink">{Math.round(air.pm10)}</b></span>
            <span>O₃ <b className="text-ink">{Math.round(air.ozone)}</b></span>
            <span>NO₂ <b className="text-ink">{Math.round(air.no2)}</b></span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ── Radar mini ────────────────────────────────────────────────────────────────
export function RadarCard({ dict, locale }: { dict: Dict; locale: Locale }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between px-4 pt-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          {dict.cards.radarTitle}
          <span className="flex items-center gap-1 rounded-full bg-good/15 px-2 py-0.5 text-[10px] font-medium text-good">
            <Radio className="h-2.5 w-2.5" /> {dict.common.live}
          </span>
        </span>
      </div>
      <div className="relative mt-2 h-44">
        <RadarMini className="h-full w-full" />
        <Link
          href={`/${locale}/${SECTIONS.radar}`}
          className="absolute bottom-2 right-2 rounded-lg bg-base-900/80 px-2.5 py-1.5 text-xs font-medium text-cyan backdrop-blur hover:bg-base-900"
        >
          {dict.common.toMap}
        </Link>
      </div>
    </Card>
  );
}

// ── Moon ──────────────────────────────────────────────────────────────────────
export function MoonCard({ dict, locale }: { dict: Dict; locale: Locale }) {
  const m = moonInfo(new Date(), locale);
  return (
    <Card className="card-pad">
      <CardTitle>{dict.metrics.moonPhase}</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <div className="text-4xl">{m.emoji}</div>
        <div>
          <div className="text-sm font-semibold text-ink">{m.name}</div>
          <div className="text-xs text-ink-muted">{dict.metrics.illuminated} {m.illumination}%</div>
        </div>
      </div>
    </Card>
  );
}

// ── Precipitation today ─────────────────────────────────────────────────────
export function PrecipCard({ forecast, dict }: { forecast: ForecastResponse; dict: Dict }) {
  const day = forecast.daily[0];
  return (
    <Card className="card-pad">
      <CardTitle>{dict.metrics.precipToday}</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <CloudRain className="h-9 w-9 text-cyan" />
        <div>
          <div className="text-2xl font-bold text-ink">{day.precipitationSum.toFixed(1)} mm</div>
          <div className="flex items-center gap-1 text-xs text-ink-muted">
            <Droplets className="h-3 w-3 text-cyan" /> {day.precipitationProbability}% {dict.metrics.precipChance}
          </div>
        </div>
      </div>
    </Card>
  );
}

// ── UV index ────────────────────────────────────────────────────────────────
export function UvCard({ forecast, dict, locale }: { forecast: ForecastResponse; dict: Dict; locale: Locale }) {
  const uv = uvBand(forecast.current.uvIndex, locale);
  return (
    <Card className="card-pad">
      <CardTitle>{dict.metrics.uv}</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <Sun className="h-9 w-9" style={{ color: uv.color }} />
        <div>
          <div className="text-2xl font-bold text-ink">{Math.round(forecast.current.uvIndex)}</div>
          <div className="text-xs font-medium" style={{ color: uv.color }}>{uv.label}</div>
          <div className="text-[11px] text-ink-muted">{dict.cards.uvAdvice}</div>
        </div>
      </div>
    </Card>
  );
}

// ── Pollen (dashboard mini) ──────────────────────────────────────────────────
export function PollenCard({ air, dict, locale }: { air: AirQuality; dict: Dict; locale: Locale }) {
  const names: Record<string, { de: string; en: string; fr: string }> = {
    grass: { de: "Gräser", en: "Grass", fr: "Graminées" }, birch: { de: "Birke", en: "Birch", fr: "Bouleau" },
    mugwort: { de: "Beifuß", en: "Mugwort", fr: "Armoise" }, ragweed: { de: "Ambrosia", en: "Ragweed", fr: "Ambroisie" },
    alder: { de: "Erle", en: "Alder", fr: "Aulne" }, olive: { de: "Olive", en: "Olive", fr: "Olivier" },
  };
  const entries = Object.entries(air.pollen);
  const top = entries.reduce((a, b) => (b[1] > a[1] ? b : a), entries[0] ?? ["grass", 0]);
  const v = top[1] as number;
  const band = v < 1 ? { t: locale === "en" ? "None" : locale === "fr" ? "Nulle" : "Keine", c: "#22c55e" }
    : v < 2.5 ? { t: locale === "en" ? "Low" : locale === "fr" ? "Faible" : "Niedrig", c: "#22c55e" }
    : v < 3.5 ? { t: locale === "en" ? "Moderate" : locale === "fr" ? "Modéré" : "Mittel", c: "#facc15" }
    : { t: locale === "en" ? "High" : locale === "fr" ? "Élevé" : "Hoch", c: "#ef4444" };
  const score = Math.round(v / 5 * 100);
  const label = names[top[0]]?.[locale as "de" | "en" | "fr"] ?? top[0];
  return (
    <Link href={`/${locale}/${SECTIONS.pollen}`} className="block">
      <Card className="card-pad h-full">
        <CardTitle>{dict.nav.pollen}</CardTitle>
        <div className="mt-3 flex items-center gap-3">
          <Flower2 className="h-9 w-9" style={{ color: band.c }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-ink">{label}</div>
            <div className="text-xs font-medium" style={{ color: band.c }}>{band.t}</div>
            <div className="text-[11px] tabular-nums text-ink-muted">{score}/100</div>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full" style={{ width: `${score}%`, background: band.c }} />
        </div>
      </Card>
    </Link>
  );
}

// ── Water temperature (estimated sea/lake surface) ───────────────────────────
const WATER_BODY: Record<string, { de: string; en: string; fr: string }> = {
  DE: { de: "Ostsee", en: "Baltic Sea", fr: "Mer Baltique" }, GB: { de: "Nordsee", en: "North Sea", fr: "Mer du Nord" },
  FR: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" }, ES: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" },
  IT: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" }, US: { de: "Atlantik", en: "Atlantic", fr: "Atlantique" },
  AE: { de: "Persischer Golf", en: "Persian Gulf", fr: "Golfe Persique" }, AU: { de: "Pazifik", en: "Pacific", fr: "Pacifique" },
};
export function WaterTempCard({ forecast, city, dict, locale }: { forecast: ForecastResponse; city: CityRef; dict: Dict; locale: Locale }) {
  // Estimate surface water temp: a dampened, lagged mean of recent daily air temps
  // (water is slower/cooler than air). Clamped to a realistic 2–29 °C band.
  const means = forecast.daily.slice(0, 5).map((d) => (d.tempMax + d.tempMin) / 2);
  const avg = means.reduce((a, b) => a + b, 0) / (means.length || 1);
  const water = Math.max(2, Math.min(29, Math.round(avg - 3)));
  const body = WATER_BODY[city.countryCode]?.[locale as "de" | "en" | "fr"]
    ?? (locale === "en" ? "Surface" : locale === "fr" ? "Surface" : "Gewässer");
  return (
    <Card className="card-pad">
      <CardTitle>{dict.metrics.waterTemp}</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <Waves className="h-9 w-9 text-cyan" />
        <div>
          <div className="text-2xl font-bold text-ink">{water}°C</div>
          <div className="text-[11px] text-ink-muted">{body} · {locale === "en" ? "est." : locale === "fr" ? "est." : "geschätzt"}</div>
        </div>
      </div>
    </Card>
  );
}

// ── Wind ─────────────────────────────────────────────────────────────────────
export function WindCard({ forecast, dict, locale }: { forecast: ForecastResponse; dict: Dict; locale: Locale }) {
  const c = forecast.current;
  return (
    <Card className="card-pad">
      <CardTitle>{dict.metrics.wind}</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <Wind className="h-9 w-9 text-cyan" />
        <div>
          <div className="text-2xl font-bold text-ink">{Math.round(c.windSpeed)} <span className="text-sm font-normal text-ink-muted">km/h</span></div>
          <div className="text-[11px] text-ink-muted">{windDirLabel(c.windDirection, locale)} · {dict.metrics.gusts} {Math.round(c.windGusts)}</div>
        </div>
      </div>
    </Card>
  );
}
