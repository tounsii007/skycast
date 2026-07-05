"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Toggle } from "@/components/ui/Toggle";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { ForecastResponse, CityRef } from "@/lib/types";
import { codeToKind, codeToLabel, fmtHour } from "@/lib/weather";
import { SKIN } from "@/lib/skins";

type Size = "small" | "medium" | "large";
const BGS = [
  "linear-gradient(135deg,#2563eb,#38bdf8)",
  "linear-gradient(135deg,#0b1628,#1e293b)",
  "linear-gradient(135deg,#8b5cf6,#2563eb)",
  "linear-gradient(135deg,#f97316,#facc15)",
  "linear-gradient(135deg,#0f766e,#22c55e)",
];

// Hoisted out of WidgetBuilder so it is a stable component identity across
// renders (react-hooks/static-components) rather than recreated every render.
function OptRow({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-ink">{label}</span>
      <Toggle on={on} onChange={onToggle} label={label} />
    </div>
  );
}

export function WidgetBuilder({ dict, locale, city, forecast }: { dict: Dict; locale: Locale; city: CityRef; forecast: ForecastResponse }) {
  const [size, setSize] = useState<Size>("medium");
  const [bg, setBg] = useState(0);
  const [opts, setOpts] = useState({ temp: true, condition: true, hourly: true, precip: true, wind: true, air: false });
  const [copied, setCopied] = useState(false);

  const c = forecast.current;
  const kind = codeToKind(c.weatherCode);

  const width = size === "small" ? 240 : size === "medium" ? 320 : 380;
  // Bit order matches the /widget route handler: temp,condition,hourly,precip,wind,air.
  const o = [opts.temp, opts.condition, opts.hourly, opts.precip, opts.wind, opts.air].map((b) => (b ? "1" : "0")).join("");
  const embed = `<iframe src="https://wettergetter.de/${locale}/widget?lat=${city.lat}&lon=${city.lon}&name=${encodeURIComponent(city.name)}&size=${size}&bg=${bg}&o=${o}" width="${width}" height="${size === "large" ? 320 : size === "medium" ? 220 : 150}" style="border:0;border-radius:20px" loading="lazy"></iframe>`;

  const toggleOpt = (k: keyof typeof opts) => () => setOpts((o) => ({ ...o, [k]: !o[k] }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
      {/* Preview */}
      <div>
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-white/10 bg-base-800/50 p-6">
          <div className="relative overflow-hidden rounded-3xl p-5 text-white shadow-glass" style={{ width, background: BGS[bg] }}>
            <div className="absolute inset-0" style={{ background: SKIN[kind].overlay, opacity: 0.5 }} />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{city.name}, {city.countryCode}</div>
                  {opts.condition && <div className="text-xs text-white/80">{codeToLabel(c.weatherCode, locale, c.isDay)}</div>}
                </div>
                <WeatherIcon code={c.weatherCode} isDay={c.isDay} className="h-12 w-12" />
              </div>
              {opts.temp && <div className="mt-2 text-5xl font-bold">{Math.round(c.temperature)}°</div>}
              {opts.condition && <div className="text-xs text-white/70">{dict.common.feelsLike} {Math.round(c.apparentTemperature)}°</div>}

              {opts.hourly && size !== "small" && (
                <div className="mt-4 flex justify-between">
                  {forecast.hourly.slice(0, 4).map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span className="text-[10px] text-white/70">{i === 0 ? dict.common.now : fmtHour(h.time, locale)}</span>
                      <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-4 w-4" animate={false} />
                      <span className="text-xs font-medium">{Math.round(h.temperature)}°</span>
                    </div>
                  ))}
                </div>
              )}
              {size === "large" && (
                <div className="mt-4 flex gap-4 text-xs text-white/80">
                  {opts.precip && <span>💧 {forecast.daily[0].precipitationProbability}%</span>}
                  {opts.wind && <span>🌬 {Math.round(c.windSpeed)} km/h</span>}
                  {opts.air && <span>AQI 42</span>}
                </div>
              )}
              <div className="mt-4 text-right text-[10px] text-white/50">{dict.brand}.de</div>
            </div>
          </div>
        </div>

        {/* Embed */}
        <div className="mt-3 rounded-xl border border-white/10 bg-base-900/60 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "#94a3b8" }}>Embed-Code</span>
            <button onClick={() => { navigator.clipboard?.writeText(embed); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-white">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? dict.widgetsPage.copied : dict.widgetsPage.copy}
            </button>
          </div>
          <code className="block overflow-x-auto whitespace-pre-wrap break-all text-[11px] text-cyan">{embed}</code>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4">
        <Card className="card-pad" hover={false}>
          <div className="mb-2 text-sm font-semibold text-ink">{dict.widgetsPage.size}</div>
          <div className="flex rounded-lg border border-white/10 bg-white/4 p-0.5">
            {(["small", "medium", "large"] as Size[]).map((sz) => (
              <button key={sz} onClick={() => setSize(sz)}
                className={cn("flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition", size === sz ? "bg-primary text-white" : "text-ink-muted")}>
                {sz === "small" ? dict.widgetsPage.small : sz === "medium" ? dict.widgetsPage.medium : dict.widgetsPage.large}
              </button>
            ))}
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <div className="mb-1 text-sm font-semibold text-ink">{dict.widgetsPage.show}</div>
          <div className="divide-y divide-white/6">
            <OptRow label={dict.widgetsPage.currentTemp} on={opts.temp} onToggle={toggleOpt("temp")} />
            <OptRow label={dict.widgetsPage.condition} on={opts.condition} onToggle={toggleOpt("condition")} />
            <OptRow label={dict.cards.hourly} on={opts.hourly} onToggle={toggleOpt("hourly")} />
            <OptRow label={dict.metrics.precip} on={opts.precip} onToggle={toggleOpt("precip")} />
            <OptRow label={dict.metrics.wind} on={opts.wind} onToggle={toggleOpt("wind")} />
            <OptRow label={dict.cards.airQuality} on={opts.air} onToggle={toggleOpt("air")} />
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <div className="mb-2 text-sm font-semibold text-ink">{dict.widgetsPage.background}</div>
          <div className="flex gap-2">
            {BGS.map((g, i) => (
              <button key={i} onClick={() => setBg(i)}
                className={cn("h-9 w-9 rounded-lg border-2 transition", bg === i ? "border-cyan" : "border-transparent")}
                style={{ background: g }} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
