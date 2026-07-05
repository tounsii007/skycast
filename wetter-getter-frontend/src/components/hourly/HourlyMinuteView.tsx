import { Fragment } from "react";
import { Droplets, Wind as WindIcon, Gauge, Eye, Thermometer } from "lucide-react";
import type { HourlyMinutelyResponse, DetailedHour } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { windDirLabel, uvBand } from "@/lib/weather";
import { hourlyStrings, hourlyLive } from "@/lib/hourly-i18n";
import { Card, CardTitle } from "@/components/ui/Card";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";
import { LiveMinutecast } from "@/components/hourly/LiveMinutecast";
import { ExportButton } from "@/components/hourly/ExportButton";
import type { CsvCell } from "@/lib/csv";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized label for the CSV export button (also its tooltip). Follows the app's
// Record<locale,…> pattern; falls back to English for any unlisted locale.
const EXPORT_LABEL: Record<string, string> = {
  de: "Als CSV exportieren", en: "Export as CSV", "en-us": "Export as CSV",
  fr: "Exporter en CSV", es: "Exportar a CSV", it: "Esporta in CSV",
  nl: "Exporteren als CSV", pt: "Exportar para CSV", tr: "CSV olarak dışa aktar",
  ru: "Экспорт в CSV", el: "Εξαγωγή σε CSV", sv: "Exportera som CSV",
  nb: "Eksporter som CSV", fi: "Vie CSV-muodossa", pl: "Eksportuj do CSV",
};

// Professional "Stündlich & Minutengenau" view: a 15-min precipitation nowcast, trend charts
// (temperature + precipitation), and a full hourly table that surfaces EVERY field Open-Meteo
// returns. Server-rendered SVG — crisp, no hydration cost. Metric labels come from the shared
// 15-locale dict; the few section titles from lib/hourly-i18n.

const hhmm = (iso: string) => iso.slice(11, 16);
const isNewDay = (a: string, b?: string) => !!b && a.slice(0, 10) !== b.slice(0, 10);

// ── Temperature trend (line + area) ─────────────────────────────────────────────────────
function TempChart({ hours, locale }: { hours: DetailedHour[]; locale: Locale }) {
  const W = 820, H = 190, PX = 10, PT = 22, PB = 26;
  const temps = hours.map((h) => h.temperature);
  const lo = Math.min(...temps), hi = Math.max(...temps);
  const span = hi - lo || 1;
  const x = (i: number) => PX + (i * (W - 2 * PX)) / Math.max(1, hours.length - 1);
  const y = (v: number) => PT + (1 - (v - lo) / span) * (H - PT - PB);
  const pts = hours.map((h, i) => `${x(i).toFixed(1)},${y(h.temperature).toFixed(1)}`);
  const line = `M ${pts.join(" L ")}`;
  const area = `${line} L ${x(hours.length - 1).toFixed(1)},${(H - PB).toFixed(1)} L ${PX},${(H - PB).toFixed(1)} Z`;
  const step = Math.ceil(hours.length / 8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Temperatur">
      <defs>
        <linearGradient id="hm-temp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#hm-temp)" />
      <path d={line} fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      {hours.map((h, i) => (i % step === 0 || i === hours.length - 1) ? (
        <g key={h.time}>
          <text x={x(i)} y={y(h.temperature) - 8} textAnchor="middle" fontSize="11" className="fill-ink" fontWeight="600">
            {Math.round(h.temperature)}°
          </text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" className="fill-ink-muted" suppressHydrationWarning>
            {isNewDay(h.time, hours[i - 1]?.time)
              ? new Date(h.time).toLocaleDateString(locale, { weekday: "short" })
              : hhmm(h.time)}
          </text>
        </g>
      ) : null)}
    </svg>
  );
}

// ── Precipitation trend (amount bars + probability) ─────────────────────────────────────
function PrecipChart({ hours }: { hours: DetailedHour[] }) {
  const W = 820, H = 190, PX = 10, PT = 16, PB = 26;
  const maxMm = Math.max(0.6, ...hours.map((h) => h.precipitation));
  const bw = (W - 2 * PX) / hours.length;
  const step = Math.ceil(hours.length / 8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Niederschlag">
      {hours.map((h, i) => {
        const bh = h.precipitation > 0 ? Math.max(2, (h.precipitation / maxMm) * (H - PT - PB)) : 0;
        const px = PX + i * bw;
        return (
          <g key={h.time}>
            {bh > 0 && <rect x={px + 1} y={H - PB - bh} width={Math.max(1, bw - 2)} height={bh} rx="1.5" fill="#38bdf8" opacity="0.75" />}
            {/* probability dot */}
            <circle cx={px + bw / 2} cy={PT + (1 - h.precipitationProbability / 100) * (H - PT - PB)} r="1.4" fill="#7dd3fc" opacity={h.precipitationProbability > 0 ? 0.9 : 0.25} />
            {(i % step === 0 || i === hours.length - 1) && (
              <text x={px + bw / 2} y={H - 8} textAnchor="middle" fontSize="10" className="fill-ink-muted" suppressHydrationWarning>{hhmm(h.time)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// Progressive-disclosure column visibility for the dense hourly table. Core columns (time,
// temp, rain %, mm) always show; the rest reveal as the viewport widens, so a phone sees the
// essentials without a 13-column horizontal scroll. Header + body cells share these classes.
const COL = {
  feels: "hidden sm:table-cell",
  wind: "hidden sm:table-cell",
  humidity: "hidden md:table-cell",
  uv: "hidden md:table-cell",
  gusts: "hidden lg:table-cell",
  pressure: "hidden lg:table-cell",
  dew: "hidden lg:table-cell",
  cloud: "hidden lg:table-cell",
  vis: "hidden lg:table-cell",
} as const;

export function HourlyMinuteView({ data, dict, locale, place }: { data: HourlyMinutelyResponse; dict: Dict; locale: Locale; place: string }) {
  const t = hourlyStrings(locale);
  const hours = data.hours;
  const minutes = data.minutes;

  // Full data export (every field, every hour) — headers carry units so the CSV is self-describing.
  const csvHeader: CsvCell[] = [
    t.colTime, `${t.colTemp} (°C)`, `${dict.common.feelsLike} (°C)`, `${dict.metrics.precipChance} (%)`,
    `${dict.metrics.precip} (mm)`, `${dict.metrics.wind} (km/h)`, `${dict.metrics.gusts} (km/h)`,
    `${dict.metrics.pressure} (hPa)`, `${dict.metrics.humidity} (%)`, `${dict.metrics.dewPoint} (°C)`,
    `${dict.metrics.cloudCover} (%)`, `${dict.metrics.visibility} (km)`, "UV",
  ];
  const csvRows: CsvCell[][] = hours.map((h) => [
    hhmm(h.time), Math.round(h.temperature), Math.round(h.apparentTemperature), h.precipitationProbability,
    h.precipitation.toFixed(1), `${Math.round(h.windSpeed)} ${windDirLabel(h.windDirection, locale)}`,
    Math.round(h.windGusts), Math.round(h.pressure), h.humidity, Math.round(h.dewPoint),
    h.cloudCover, (h.visibility / 1000).toFixed(1), Math.round(h.uvIndex),
  ]);
  const exportLabel = EXPORT_LABEL[locale] ?? EXPORT_LABEL.en;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Live minute-by-minute nowcast ── */}
      {minutes.length > 0 && (
        <LiveMinutecast
          minutes={minutes}
          t={hourlyLive(locale)}
          heading={t.minutes}
          sub={t.minutesSub}
          nowLabel={dict.common.now}
        />
      )}

      {/* ── Trend charts ── */}
      <section>
        <h2 className="mb-2.5 text-base font-semibold text-ink">{t.trends} <span className="font-normal text-ink-muted">· {t.hoursSub}</span></h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-2"><span className="cursor-help" data-tooltip={`${dict.cards.tempRange} · ${t.hoursSub}`}><Thermometer className="mr-1 inline h-4 w-4 text-sun" />{dict.cards.tempRange}</span></CardTitle>
            <TempChart hours={hours} locale={locale} />
          </Card>
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-2"><span className="cursor-help" data-tooltip={`${dict.metrics.precip} · ${t.hoursSub}`}><Droplets className="mr-1 inline h-4 w-4 text-cyan" />{dict.metrics.precip}</span></CardTitle>
            <PrecipChart hours={hours} />
          </Card>
        </div>
      </section>

      {/* Ad — between the trend charts and the dense hourly table (natural content break). */}
      <AdBanner className="hidden md:block" context={{ pageType: "trends", position: "after-trends" }} />
      <AdMobileBanner context={{ pageType: "trends", position: "after-trends" }} />

      {/* ── Full hourly table (every field) ── */}
      <Card className="card-pad" hover={false}>
        <CardTitle className="mb-3" right={
          <ExportButton header={csvHeader} rows={csvRows} filenameBase={`stundenwetter-${place}`} label={exportLabel} />
        }>{t.details} <span className="font-normal text-ink-muted">· {t.hours}</span></CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm lg:min-w-[760px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wide text-ink-muted">
                <th className="cursor-help py-2 pr-3 font-medium" data-tooltip={t.colTime}>{dict.common.today}</th>
                <th className="cursor-help py-2 pr-3 font-medium" data-tooltip={t.colTemp}>°C</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.feels}`} data-tooltip={dict.common.feelsLike}>{dict.common.feelsLike}</th>
                <th className="cursor-help py-2 pr-3 font-medium" data-tooltip={dict.metrics.precipChance}><Droplets className="inline h-3.5 w-3.5" /> %</th>
                <th className="cursor-help py-2 pr-3 font-medium" data-tooltip={dict.metrics.precip}>mm</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.wind}`} data-tooltip={dict.metrics.wind}><WindIcon className="inline h-3.5 w-3.5" /></th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.gusts}`} data-tooltip={dict.metrics.gusts}>{dict.metrics.gusts}</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.pressure}`} data-tooltip={dict.metrics.pressure}><Gauge className="inline h-3.5 w-3.5" /></th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.humidity}`} data-tooltip={dict.metrics.humidity}>{dict.metrics.humidity}</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.dew}`} data-tooltip={dict.metrics.dewPoint}>{dict.metrics.dewPoint}</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.cloud}`} data-tooltip={dict.metrics.cloudCover}>{dict.metrics.cloudCover}</th>
                <th className={`cursor-help py-2 pr-3 font-medium ${COL.vis}`} data-tooltip={dict.metrics.visibility}><Eye className="inline h-3.5 w-3.5" /></th>
                <th className={`cursor-help py-2 font-medium ${COL.uv}`} data-tooltip={dict.metrics.uv}>UV</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {hours.map((h, i) => {
                const isNow = i === 0;
                const newDay = isNewDay(h.time, hours[i - 1]?.time);
                const uv = uvBand(h.uvIndex, locale);
                const dayLabel = isNow
                  ? dict.common.today
                  : new Date(h.time).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
                return (
                  <Fragment key={h.time}>
                    {(isNow || newDay) && (
                      <tr>
                        <td colSpan={13} className="pb-1 pt-3.5 text-[11px] font-semibold uppercase tracking-wide text-cyan">
                          {dayLabel}
                        </td>
                      </tr>
                    )}
                  <tr className={`border-b border-white/[0.04] ${isNow ? "bg-cyan/[0.06] shadow-[inset_2px_0_0_#22d3ee]" : ""}`}>
                    <td className="py-1.5 pr-3 font-medium text-ink" suppressHydrationWarning>
                      {isNow ? dict.common.now : hhmm(h.time)}
                    </td>
                    <td className="py-1.5 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-4 w-4" animate={false} />
                        <span className="font-semibold text-ink"><Temp c={h.temperature} /></span>
                      </span>
                    </td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.feels}`}><Temp c={h.apparentTemperature} /></td>
                    <td className="py-1.5 pr-3 text-cyan">{h.precipitationProbability}%</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{h.precipitation >= 0.1 ? h.precipitation.toFixed(1) : "–"}</td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.wind}`}>{Math.round(h.windSpeed)} <span className="text-[10px] text-ink-faint">{windDirLabel(h.windDirection, locale)}</span></td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.gusts}`}>{Math.round(h.windGusts)}</td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.pressure}`}>{Math.round(h.pressure)}</td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.humidity}`}>{h.humidity}%</td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.dew}`}><Temp c={h.dewPoint} /></td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.cloud}`}>{h.cloudCover}%</td>
                    <td className={`py-1.5 pr-3 text-ink-muted ${COL.vis}`}>{h.visibility >= 1000 ? `${Math.round(h.visibility / 1000)} km` : `${Math.round(h.visibility)} m`}</td>
                    <td className={`py-1.5 ${COL.uv}`}><span className="font-medium" style={{ color: uv.color }}>{Math.round(h.uvIndex)}</span></td>
                  </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
