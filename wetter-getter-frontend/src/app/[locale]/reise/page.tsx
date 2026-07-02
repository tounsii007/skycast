import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { Footprints, Bike, Wind as WindIcon, Plane, Fish, Thermometer, Droplets, Sun } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { codeToKind } from "@/lib/weather";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "reise", dict.nav.travel, dict.pages.travelSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const c = f.current;
  const day = f.daily[0];
  const kind = codeToKind(c.weatherCode);
  // Elevated risk on wet conditions OR a high rain probability / strong wind — a 78%
  // chance of rain shouldn't read as "low risk" just because it isn't raining yet.
  const wet = kind === "rain" || kind === "storm" || kind === "snow"
    || day.precipitationProbability >= 60 || c.windSpeed >= 40;

  // Simple weather-fit scoring (0..10) per activity.
  const tempFit = (ideal: number, tol: number) => Math.max(0, 1 - Math.abs(c.temperature - ideal) / tol);
  const dry = 1 - Math.min(1, day.precipitationProbability / 100);
  const calm = 1 - Math.min(1, c.windSpeed / 45);
  const breezy = Math.min(1, c.windSpeed / 25); // fishing/flying like some wind but not too much

  const score = (v: number) => Math.max(1, Math.min(10, Math.round(v * 10)));

  const acts = [
    { key: "hiking", label: dict.activities.hiking, icon: Footprints, s: score((tempFit(18, 16) * 0.4 + dry * 0.4 + calm * 0.2)) },
    { key: "cycling", label: dict.activities.cycling, icon: Bike, s: score((tempFit(20, 14) * 0.35 + dry * 0.4 + calm * 0.25)) },
    { key: "running", label: dict.activities.running, icon: WindIcon, s: score((tempFit(14, 12) * 0.45 + dry * 0.4 + calm * 0.15)) },
    { key: "flying", label: dict.activities.flying, icon: Plane, s: score((dry * 0.4 + (1 - Math.abs(breezy - 0.4)) * 0.35 + (kind === "storm" ? 0 : 0.25))) },
    { key: "fishing", label: dict.activities.fishing, icon: Fish, s: score((tempFit(16, 18) * 0.35 + dry * 0.35 + (1 - Math.abs(breezy - 0.5)) * 0.3)) },
  ];

  const rating = (s: number) => {
    const t = (de: string, en: string, fr: string) => (locale === "en" ? en : locale === "fr" ? fr : de);
    if (s >= 8) return { t: t("Ausgezeichnet", "Excellent", "Excellent"), c: "#22c55e" };
    if (s >= 6) return { t: t("Gut", "Good", "Bon"), c: "#38bdf8" };
    if (s >= 4) return { t: t("Mäßig", "Fair", "Moyen"), c: "#facc15" };
    return { t: t("Ungünstig", "Poor", "Défavorable"), c: "#ef4444" };
  };
  const riskLabel = wet ? (locale === "en" ? "Elevated (precipitation)" : locale === "fr" ? "Élevé (précipitations)" : "Erhöht (Niederschlag)") : (locale === "en" ? "Low" : locale === "fr" ? "Faible" : "Gering");
  const tt = (de: string, en: string, fr: string) => (locale === "en" ? en : locale === "fr" ? fr : de);

  // 7-day outdoor-suitability outlook from the daily forecast.
  const outdoorDays = f.daily.slice(0, 7).map((d, i) => {
    const tf = Math.max(0, 1 - Math.abs((d.tempMax + d.tempMin) / 2 - 19) / 16);
    const dd = 1 - Math.min(1, d.precipitationProbability / 100);
    const cc = 1 - Math.min(1, d.windSpeedMax / 55);
    const s = Math.max(1, Math.min(10, Math.round((tf * 0.4 + dd * 0.4 + cc * 0.2) * 10)));
    const dt = new Date(d.date + "T12:00:00");
    return { d, s, i, label: i === 0 ? tt("Heute", "Today", "Auj.") : dt.toLocaleDateString(locale, { weekday: "short" }) };
  });
  const bestDay = outdoorDays.reduce((a, b) => (b.s > a.s ? b : a), outdoorDays[0]);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={`${dict.nav.travel} · ${city.name}`} subtitle={dict.pages.travelSub} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {acts.map((a) => {
          const r = rating(a.s);
          return (
            <Card key={a.key} className="card-pad" hover>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06]"><a.icon className="h-5 w-5 text-cyan" /></span>
                  <span className="text-base font-semibold text-ink">{a.label}</span>
                </div>
                <Ring value={a.s} max={10} color={r.c} size={56} stroke={6}>
                  <span className="text-sm font-bold text-ink">{a.s}</span>
                </Ring>
              </div>
              <div className="mt-3 text-sm font-medium" style={{ color: r.c }}>{r.t}</div>
              <div className="mt-3 grid grid-cols-2 gap-y-1.5 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5"><Thermometer className="h-3.5 w-3.5" /> {Math.round(day.tempMin)}–{Math.round(day.tempMax)}°</span>
                <span className="flex items-center gap-1.5"><WindIcon className="h-3.5 w-3.5" /> {Math.round(c.windSpeed)} km/h</span>
                <span className="flex items-center gap-1.5"><Droplets className="h-3.5 w-3.5 text-cyan" /> {day.precipitationProbability}%</span>
                <span className="flex items-center gap-1.5"><Sun className="h-3.5 w-3.5 text-sun" /> UV {Math.round(c.uvIndex)}</span>
              </div>
              <div className="mt-3 border-t border-white/[0.06] pt-2 text-xs text-ink-muted">
                {dict.cards.risk}: <span className="font-medium text-ink">{riskLabel}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 7-day outdoor outlook */}
      <Card className="card-pad mt-4" hover={false}>
        <CardTitle right={
          <span className="text-xs text-ink-muted">{tt("Bester Tag", "Best day", "Meilleur jour")}: <b className="text-good">{bestDay.label}</b></span>
        }>{tt("Beste Tage für draußen", "Best days for the outdoors", "Meilleurs jours en plein air")}</CardTitle>
        <div className="mt-3 flex justify-between gap-2 overflow-x-auto no-scrollbar">
          {outdoorDays.map((o) => {
            const r = rating(o.s);
            return (
              <div key={o.i} className={`flex min-w-[74px] flex-1 flex-col items-center gap-1.5 rounded-xl border p-2.5 ${o.i === bestDay.i ? "border-good/40 bg-good/10" : "border-white/[0.06] bg-white/[0.03]"}`}>
                <span className="text-[11px] font-medium text-ink-muted">{o.label}</span>
                <WeatherIcon code={o.d.weatherCode} isDay className="h-6 w-6" animate={false} />
                <div className="text-sm font-bold" style={{ color: r.c }}>{o.s}<span className="text-[10px] font-normal text-ink-faint">/10</span></div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${o.s * 10}%`, background: r.c }} />
                </div>
                <span className="text-[10px] text-ink-muted">{Math.round(o.d.tempMin)}°/{Math.round(o.d.tempMax)}°</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
