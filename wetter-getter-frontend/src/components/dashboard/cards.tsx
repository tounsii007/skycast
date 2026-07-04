import Link from "next/link";
import { Sunrise, Sunset, TriangleAlert, ChevronRight, CloudRain, Droplets, Sun, Radio, Flower2, Waves, Wind } from "lucide-react";
import type { ForecastResponse, AirQuality, WeatherAlert, CityRef } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { withLoc } from "@/lib/loc-link";

// City-context query (?lat&lon&name&cc) so section views open for the SAME place.
const cityHref = (locale: Locale, section: string, city?: CityRef) =>
  withLoc(`/${locale}/${section}`, city ? { name: city.name, lat: city.lat, lon: city.lon, cc: city.countryCode || undefined } : null);
import { SECTIONS } from "@/components/shell/nav";
import { aqiBand, uvBand, fmtTimeShort, windDirLabel } from "@/lib/weather";
import { getWaterTemp } from "@/lib/api";
import { moonInfo } from "@/lib/astro";
import { MoonVisual } from "@/components/ui/MoonVisual";
import { sunArcProgress } from "@/lib/astro";
import { SunArc } from "@/components/ui/SunArc";
import { Ring } from "@/components/ui/Ring";
import { RadarMini } from "@/components/weather/RadarMini";
import { LeafletMap } from "@/components/map/LeafletMap";
import { Card, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const SEV_STYLE: Record<string, { text: string; ring: string; bg: string }> = {
  extreme: { text: "text-violet-400", ring: "border-violet-500/40", bg: "from-violet-500/20" },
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
export function SevereCard({ alerts, dict, locale, city }: { alerts: WeatherAlert[]; dict: Dict; locale: Locale; city?: CityRef }) {
  // Keep the city context when jumping to the severe view — otherwise the
  // target page falls back to the default city (Berlin) instead of e.g. Ariana Nord.
  const severeHref = cityHref(locale, SECTIONS.severe, city);
  const noWarn = dict.dashboard.noWarn;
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
          <div className="mt-2 text-xs text-ink-muted">+{alerts.length - 1} {dict.dashboard.moreAlerts}</div>
        )}
        <Link href={severeHref} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-cyan hover:underline">
          {dict.common.showMore} <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}

// ── Air quality ───────────────────────────────────────────────────────────────
export function AqiCard({ air, cityName, dict, locale, city }: { air: AirQuality; cityName: string; dict: Dict; locale: Locale; city?: CityRef }) {
  const band = aqiBand(air.aqi, locale);
  return (
    <Card className="card-pad">
      <CardTitle right={<Link href={cityHref(locale, SECTIONS.air, city)} className="text-cyan"><ChevronRight className="h-4 w-4" /></Link>}>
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
export function RadarCard({ dict, locale, city }: { dict: Dict; locale: Locale; city?: CityRef }) {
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
        {city
          ? <LeafletMap lat={city.lat} lon={city.lon} name={city.name} zoom={7} radar cities interactive={false} className="h-full w-full" locale={locale} />
          : <RadarMini className="h-full w-full" />}
        <Link
          href={cityHref(locale, SECTIONS.radar, city)}
          className="absolute bottom-2 right-2 z-[500] rounded-lg bg-base-900/80 px-2.5 py-1.5 text-xs font-medium text-cyan backdrop-blur hover:bg-base-900"
        >
          {dict.common.toMap}
        </Link>
      </div>
    </Card>
  );
}

// ── Shared compact metric card (overflow-safe: truncates, min-w-0) ───────────
function StatCard({ title, icon, value, sub, accent, extra, href }: {
  title: string; icon: React.ReactNode; value: React.ReactNode;
  sub?: React.ReactNode; accent?: string; extra?: React.ReactNode; href?: string;
}) {
  const inner = (
    <Card className={cn("card-pad flex h-full flex-col", href && "glass-hover")} hover={false}>
      <div className="truncate text-[13px] font-semibold text-ink" data-tooltip={title}>{title}</div>
      <div className="mt-2 flex min-w-0 items-center gap-2.5">
        <span className="shrink-0">{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xl font-bold leading-tight text-ink" style={accent ? { color: accent } : undefined}>{value}</div>
          {sub != null && <div className="truncate text-[11px] leading-snug text-ink-muted">{sub}</div>}
        </div>
      </div>
      {extra}
    </Card>
  );
  return href ? <Link href={href} className="block h-full">{inner}</Link> : inner;
}

// ── Moon ──────────────────────────────────────────────────────────────────────
export function MoonCard({ dict, locale }: { dict: Dict; locale: Locale }) {
  const m = moonInfo(new Date(), locale);
  return (
    <StatCard
      title={dict.metrics.moonPhase}
      icon={<MoonVisual phase={m.phase} craters={false} className="h-8 w-8" />}
      value={<span className="text-sm font-semibold">{m.name}</span>}
      sub={`${dict.metrics.illuminated} ${m.illumination}%`}
    />
  );
}

// ── Precipitation today ─────────────────────────────────────────────────────
export function PrecipCard({ forecast, dict, locale }: { forecast: ForecastResponse; dict: Dict; locale?: Locale }) {
  const day = forecast.daily[0];
  const rainWord = dict.dashboard.rain;
  return (
    <StatCard
      title={dict.metrics.precipToday}
      icon={<CloudRain className="h-8 w-8 text-cyan" />}
      value={`${day.precipitationSum.toFixed(1)} mm`}
      sub={<span className="flex items-center gap-1"><Droplets className="h-3 w-3 shrink-0 text-cyan" /> {day.precipitationProbability}% {rainWord}</span>}
    />
  );
}

// ── UV index ────────────────────────────────────────────────────────────────
export function UvCard({ forecast, dict, locale }: { forecast: ForecastResponse; dict: Dict; locale: Locale }) {
  const uv = uvBand(forecast.current.uvIndex, locale);
  return (
    <StatCard
      title={dict.metrics.uv}
      icon={<Sun className="h-8 w-8" style={{ color: uv.color }} />}
      value={String(Math.round(forecast.current.uvIndex))}
      sub={<span className="font-medium" style={{ color: uv.color }}>{uv.label}</span>}
    />
  );
}

// ── Pollen (dashboard mini) ──────────────────────────────────────────────────
export function PollenCard({ air, dict, locale, city }: { air: AirQuality; dict: Dict; locale: Locale; city?: CityRef }) {
  const names: Record<string, string> = {
    grass: dict.pollenPage.grass, birch: dict.pollenPage.birch,
    mugwort: dict.pollenPage.mugwort, ragweed: dict.pollenPage.ragweed,
    alder: dict.pollenPage.alder, olive: dict.pollenPage.olive,
  };
  const entries = Object.entries(air.pollen);
  const top = entries.reduce((a, b) => (b[1] > a[1] ? b : a), entries[0] ?? ["grass", 0]);
  const v = top[1] as number;
  const band = v < 1 ? { t: dict.pollenPage.none, c: "#22c55e" }
    : v < 2.5 ? { t: dict.pollenPage.low, c: "#22c55e" }
    : v < 3.5 ? { t: dict.pollenPage.moderate, c: "#facc15" }
    : { t: dict.pollenPage.high, c: "#ef4444" };
  const score = Math.round(v / 5 * 100);
  const label = names[top[0]] ?? top[0];
  return (
    <StatCard
      href={cityHref(locale, SECTIONS.pollen, city)}
      title={dict.nav.pollen}
      icon={<Flower2 className="h-8 w-8" style={{ color: band.c }} />}
      value={<span className="text-sm font-semibold">{label}</span>}
      sub={<span className="font-medium" style={{ color: band.c }}>{band.t} · {score}/100</span>}
      extra={
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full" style={{ width: `${score}%`, background: band.c }} />
        </div>
      }
    />
  );
}

// ── Water temperature (estimated sea/lake surface) ───────────────────────────
const WATER_BODY: Record<string, { de: string; en: string; fr: string }> = {
  DE: { de: "Ostsee", en: "Baltic Sea", fr: "Mer Baltique" }, GB: { de: "Nordsee", en: "North Sea", fr: "Mer du Nord" },
  FR: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" }, ES: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" },
  IT: { de: "Mittelmeer", en: "Mediterranean", fr: "Méditerranée" }, US: { de: "Atlantik", en: "Atlantic", fr: "Atlantique" },
  AE: { de: "Persischer Golf", en: "Persian Gulf", fr: "Golfe Persique" }, AU: { de: "Pazifik", en: "Pacific", fr: "Pacifique" },
};
export async function WaterTempCard({ forecast, city, dict, locale }: { forecast: ForecastResponse; city: CityRef; dict: Dict; locale: Locale }) {
  // Real sea-surface temperature (Open-Meteo Marine) for coastal places;
  // inland (no sea cell nearby) falls back to the daily-mean estimate.
  const sst = await getWaterTemp(city.lat, city.lon);
  const means = forecast.daily.slice(0, 5).map((d) => (d.tempMax + d.tempMin) / 2);
  const avg = means.reduce((a, b) => a + b, 0) / (means.length || 1);
  const water = sst != null ? Math.round(sst) : Math.max(2, Math.min(29, Math.round(avg - 3)));
  const body = WATER_BODY[city.countryCode]?.[(locale === "de" || locale === "fr" ? locale : "en") as "de" | "en" | "fr"]
    ?? dict.dashboard.waterBody;
  const src = sst != null ? dict.dashboard.seaSurface : dict.dashboard.estimated;
  return (
    <StatCard
      title={dict.metrics.waterTemp}
      icon={<Waves className="h-8 w-8 text-cyan" />}
      value={`${water}°C`}
      sub={`${body} · ${src}`}
    />
  );
}

// ── Wind ─────────────────────────────────────────────────────────────────────
export function WindCard({ forecast, dict, locale }: { forecast: ForecastResponse; dict: Dict; locale: Locale }) {
  const c = forecast.current;
  return (
    <StatCard
      title={dict.metrics.wind}
      icon={<Wind className="h-8 w-8 text-cyan" />}
      value={<>{Math.round(c.windSpeed)} <span className="text-sm font-normal text-ink-muted">km/h</span></>}
      sub={`${windDirLabel(c.windDirection, locale)} · ${dict.metrics.gusts} ${Math.round(c.windGusts)}`}
    />
  );
}
