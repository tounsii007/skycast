import { Droplets, Wind as WindIcon, Gauge, Sun, Eye, Thermometer, CloudRain } from "lucide-react";
import type { HourlyMinutelyResponse, DetailedHour } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { windDirLabel, uvBand, fmtTimeShort } from "@/lib/weather";
import { hourlyStrings } from "@/lib/hourly-i18n";
import { Card, CardTitle } from "@/components/ui/Card";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";
import { AdBanner, AdMobileBanner } from "@/components/ads";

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

export function HourlyMinuteView({ data, dict, locale }: { data: HourlyMinutelyResponse; dict: Dict; locale: Locale }) {
  const t = hourlyStrings(locale);
  const hours = data.hours;
  const minutes = data.minutes;
  const minutesWet = minutes.some((m) => m.precipitation > 0);
  const maxMin = Math.max(0.4, ...minutes.map((m) => m.precipitation));

  return (
    <div className="flex flex-col gap-4">
      {/* ── Minutely nowcast ── */}
      {minutes.length > 0 && (
        <Card className="card-pad" hover={false}>
          <CardTitle right={<span className="text-[11px] text-ink-muted">{t.minutesSub}</span>}>{t.minutes}</CardTitle>
          {!minutesWet ? (
            <div className="mt-3 flex items-center gap-2 text-sm font-medium text-ink">
              <Sun className="h-5 w-5 text-sun" /> {t.dry}
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-sm font-medium text-ink">
              <CloudRain className="h-5 w-5 text-cyan" /> {dict.nowcast.ongoing}
            </div>
          )}
          <div className="mt-4 flex h-20 items-end gap-1.5">
            {minutes.map((m, i) => (
              <div key={m.time} className="flex flex-1 flex-col items-center justify-end gap-1"
                data-tooltip={`${fmtTimeShort(m.time)} · ${m.precipitation.toFixed(1)} mm · ${m.precipitationProbability}%`}>
                <div className="w-full rounded-t bg-gradient-to-t from-cyan/25 to-cyan/70"
                  style={{ height: `${m.precipitation > 0 ? Math.max(6, (m.precipitation / maxMin) * 100) : 0}%`, minHeight: m.precipitation > 0 ? undefined : 2, opacity: m.precipitation > 0 ? 1 : 0.25 }} />
                <span className="text-[9px] leading-none text-ink-muted" suppressHydrationWarning>
                  {i === 0 ? dict.common.now : i % 2 === 0 ? fmtTimeShort(m.time) : ""}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Trend charts ── */}
      <section>
        <h2 className="mb-2.5 text-base font-semibold text-ink">{t.trends} <span className="font-normal text-ink-muted">· {t.hoursSub}</span></h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-2"><Thermometer className="mr-1 inline h-4 w-4 text-sun" />{dict.cards.tempRange}</CardTitle>
            <TempChart hours={hours} locale={locale} />
          </Card>
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-2"><Droplets className="mr-1 inline h-4 w-4 text-cyan" />{dict.metrics.precip}</CardTitle>
            <PrecipChart hours={hours} />
          </Card>
        </div>
      </section>

      {/* Ad — between the trend charts and the dense hourly table (natural content break). */}
      <AdBanner className="hidden md:block" context={{ pageType: "trends", position: "after-trends" }} />
      <AdMobileBanner context={{ pageType: "trends", position: "after-trends" }} />

      {/* ── Full hourly table (every field) ── */}
      <Card className="card-pad" hover={false}>
        <CardTitle className="mb-3">{t.details} <span className="font-normal text-ink-muted">· {t.hours}</span></CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wide text-ink-muted">
                <th className="py-2 pr-3 font-medium">{dict.common.today}</th>
                <th className="py-2 pr-3 font-medium">°C</th>
                <th className="py-2 pr-3 font-medium">{dict.common.feelsLike}</th>
                <th className="py-2 pr-3 font-medium"><Droplets className="inline h-3.5 w-3.5" /> %</th>
                <th className="py-2 pr-3 font-medium">mm</th>
                <th className="py-2 pr-3 font-medium"><WindIcon className="inline h-3.5 w-3.5" /></th>
                <th className="py-2 pr-3 font-medium">{dict.metrics.gusts}</th>
                <th className="py-2 pr-3 font-medium"><Gauge className="inline h-3.5 w-3.5" /></th>
                <th className="py-2 pr-3 font-medium">{dict.metrics.humidity}</th>
                <th className="py-2 pr-3 font-medium">{dict.metrics.dewPoint}</th>
                <th className="py-2 pr-3 font-medium">{dict.metrics.cloudCover}</th>
                <th className="py-2 pr-3 font-medium"><Eye className="inline h-3.5 w-3.5" /></th>
                <th className="py-2 font-medium">UV</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {hours.map((h, i) => {
                const newDay = isNewDay(h.time, hours[i - 1]?.time);
                const uv = uvBand(h.uvIndex, locale);
                return (
                  <tr key={h.time} className={`border-b border-white/[0.04] ${newDay ? "border-t-2 border-t-white/[0.10]" : ""}`}>
                    <td className="py-1.5 pr-3 text-ink" suppressHydrationWarning>
                      {i === 0 ? dict.common.now : hhmm(h.time)}
                      {newDay && <span className="ml-1 text-[10px] text-cyan">{new Date(h.time).toLocaleDateString(locale, { weekday: "short" })}</span>}
                    </td>
                    <td className="py-1.5 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-4 w-4" animate={false} />
                        <span className="font-semibold text-ink"><Temp c={h.temperature} /></span>
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-ink-muted"><Temp c={h.apparentTemperature} /></td>
                    <td className="py-1.5 pr-3 text-cyan">{h.precipitationProbability}%</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{h.precipitation >= 0.1 ? h.precipitation.toFixed(1) : "–"}</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{Math.round(h.windSpeed)} <span className="text-[10px] text-ink-faint">{windDirLabel(h.windDirection, locale)}</span></td>
                    <td className="py-1.5 pr-3 text-ink-muted">{Math.round(h.windGusts)}</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{Math.round(h.pressure)}</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{h.humidity}%</td>
                    <td className="py-1.5 pr-3 text-ink-muted"><Temp c={h.dewPoint} /></td>
                    <td className="py-1.5 pr-3 text-ink-muted">{h.cloudCover}%</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{h.visibility >= 1000 ? `${Math.round(h.visibility / 1000)} km` : `${Math.round(h.visibility)} m`}</td>
                    <td className="py-1.5"><span className="font-medium" style={{ color: uv.color }}>{Math.round(h.uvIndex)}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
