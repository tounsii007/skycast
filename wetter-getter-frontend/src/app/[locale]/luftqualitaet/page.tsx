import type { Metadata } from "next";
import { Leaf } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getAir } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";
import { Sparkline } from "@/components/ui/Sparkline";
import { aqiBand } from "@/lib/weather";

export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.air, description: dict.pages.airSub };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const air = await getAir(city.lat, city.lon);
  const band = aqiBand(air.aqi, locale);

  const pollutants: { label: string; value: number; unit: string; limit: number }[] = [
    { label: dict.aqiPollutants.pm25, value: air.pm25, unit: "µg/m³", limit: 25 },
    { label: dict.aqiPollutants.pm10, value: air.pm10, unit: "µg/m³", limit: 50 },
    { label: dict.aqiPollutants.ozone, value: air.ozone, unit: "µg/m³", limit: 120 },
    { label: dict.aqiPollutants.no2, value: air.no2, unit: "µg/m³", limit: 40 },
    { label: dict.aqiPollutants.so2, value: air.so2, unit: "µg/m³", limit: 20 },
    { label: dict.aqiPollutants.co, value: air.co, unit: "mg/m³", limit: 10 },
  ];
  const rating = (v: number, lim: number) => {
    const r = v / lim;
    return r < 0.5 ? { t: aqiBand(30, locale).label, c: "#22c55e" } : r < 1 ? { t: aqiBand(80, locale).label, c: "#facc15" } : { t: aqiBand(160, locale).label, c: "#f97316" };
  };

  const history = air.aqiForecast.length >= 2 ? air.aqiForecast : [air.aqi, air.aqi];
  const advice = air.aqi <= 50
    ? (locale === "en" ? "Air quality is good and poses little to no risk." : locale === "fr" ? "La qualité de l’air est bonne et présente peu de risques." : "Die Luftqualität ist gut und birgt kaum Risiken.")
    : (locale === "en" ? "Sensitive groups should limit prolonged outdoor exertion." : locale === "fr" ? "Les personnes sensibles devraient limiter les efforts prolongés en extérieur." : "Empfindliche Personen sollten längere Anstrengung im Freien begrenzen.");

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={`${dict.cards.airQuality} · ${city.name}`} subtitle={dict.pages.airSub} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="card-pad" hover={false}>
          <CardTitle>{dict.cards.airQuality}</CardTitle>
          <div className="mt-4 flex items-center gap-6">
            <Ring value={Math.min(air.aqi, 200)} max={200} color={band.color} size={128} stroke={10}>
              <div className="text-center">
                <div className="text-4xl font-bold text-ink">{Math.round(air.aqi)}</div>
                <div className="text-xs text-ink-muted">AQI (US)</div>
              </div>
            </Ring>
            <div>
              <div className="text-2xl font-semibold" style={{ color: band.color }}>{band.label}</div>
              <p className="mt-2 max-w-[220px] text-sm text-ink-muted">{advice}</p>
            </div>
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle right={<Leaf className="h-5 w-5 text-good" />}>{dict.cards.healthAdvice}</CardTitle>
          <div className="mt-3 text-sm text-ink-muted">{dict.cards.aqiHistory}</div>
          <Sparkline data={history} color={band.color} height={150} />
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.cards.pollutants}</CardTitle>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pollutants.map((p) => {
              const r = rating(p.value, p.limit);
              return (
                <div key={p.label} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-ink-muted">{p.label}</span>
                    <span className="text-xs font-medium" style={{ color: r.c }}>{r.t}</span>
                  </div>
                  <div className="mt-1 text-xl font-semibold text-ink">{p.value.toFixed(p.unit === "mg/m³" ? 1 : 0)} <span className="text-xs font-normal text-ink-faint">{p.unit}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (p.value / p.limit) * 100)}%`, background: r.c }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
