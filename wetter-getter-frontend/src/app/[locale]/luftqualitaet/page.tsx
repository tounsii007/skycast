import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import Link from "next/link";
import { Leaf, Baby, Activity, HeartPulse, Users, ChevronRight, Flower2 } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getAir } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { SECTIONS } from "@/components/shell/nav";
import { AirHero } from "@/components/air/AirHero";
import { AQIGauge } from "@/components/air/AQIGauge";
import { PollutantCard } from "@/components/air/PollutantCard";
import { Haze, Cloud, Sun, Car, Factory, Flame, ArrowRight } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { InteractiveSparkline } from "@/components/ui/InteractiveSparkline";
import { aqiBand } from "@/lib/weather";

export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "luftqualitaet", dict.nav.air, dict.pages.airSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const air = await getAir(city.lat, city.lon);
  const band = aqiBand(air.aqi, locale);
  const updated = new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) + (locale === "de" ? " Uhr" : "");

  const pollutants = [
    { icon: Haze, label: dict.aqiPollutants.pm25, value: air.pm25, unit: "µg/m³", limit: 25, desc: dict.airPage.descPm25 },
    { icon: Cloud, label: dict.aqiPollutants.pm10, value: air.pm10, unit: "µg/m³", limit: 50, desc: dict.airPage.descPm10 },
    { icon: Sun, label: dict.aqiPollutants.ozone, value: air.ozone, unit: "µg/m³", limit: 120, desc: dict.airPage.descO3 },
    { icon: Car, label: dict.aqiPollutants.no2, value: air.no2, unit: "µg/m³", limit: 40, desc: dict.airPage.descNo2 },
    { icon: Factory, label: dict.aqiPollutants.so2, value: air.so2, unit: "µg/m³", limit: 20, desc: dict.airPage.descSo2 },
    { icon: Flame, label: dict.aqiPollutants.co, value: air.co, unit: "mg/m³", limit: 10, desc: dict.airPage.descCo },
  ];
  const rating = (v: number, lim: number) => {
    const r = v / lim;
    return r < 0.5 ? { t: aqiBand(30, locale).label, c: "#22c55e" } : r < 1 ? { t: aqiBand(80, locale).label, c: "#facc15" } : { t: aqiBand(160, locale).label, c: "#f97316" };
  };

  const history = (air.aqiForecast.length >= 2 ? air.aqiForecast : [air.aqi, air.aqi]).map((v) => Math.round(v));
  const histLabels = history.map((_, i) => `${String(i).padStart(2, "0")}:00`);
  const advice = air.aqi <= 50
    ? dict.airPage.adviceGood
    : dict.airPage.adviceSensitive;
  // Dominant pollutant = highest value-to-limit ratio.
  const dominant = pollutants.reduce((a, b) => (b.value / b.limit > a.value / a.limit ? b : a), pollutants[0]);
  const groups = [
    { icon: <Users className="h-4 w-4" />, name: dict.airPage.general, ok: air.aqi <= 100 },
    { icon: <HeartPulse className="h-4 w-4" />, name: dict.airPage.sensitive, ok: air.aqi <= 50 },
    { icon: <Activity className="h-4 w-4" />, name: dict.airPage.athletes, ok: air.aqi <= 75 },
    { icon: <Baby className="h-4 w-4" />, name: dict.airPage.children, ok: air.aqi <= 60 },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip">
      <AirHero city={city} dict={dict} locale={locale} aqiColor={band.color} updated={updated} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="card-pad relative overflow-hidden" hover={false}>
          <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full blur-3xl transition-colors duration-700" style={{ background: `${band.color}24` }} />
          <CardTitle>{dict.cards.airQuality}</CardTitle>
          <div className="relative mt-2">
            <AQIGauge aqi={air.aqi} label={band.label} color={band.color} />
            <p className="mx-auto mt-3 max-w-[300px] text-center text-sm leading-relaxed text-ink-muted">{advice}</p>
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-ink-muted">
                {dict.airPage.mainPollutant}: <b className="text-ink">{dominant.label.replace(/\s*\(.*\)/, "")}</b>
              </span>
            </div>
            {/* Gesundheits-Minikarte mit Pflanzen-Illustration */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: `${band.color}33`, background: `${band.color}0f` }}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl" style={{ background: `${band.color}1a` }}>🌿</span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-ink">{dict.cards.healthAdvice}</div>
                <div className="text-xs leading-relaxed text-ink-muted">{advice}</div>
              </div>
            </div>
          </div>
          {/* health groups */}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
            {groups.map((g) => (
              <div key={g.name} className="flex items-center gap-1.5 rounded-lg bg-white/[0.03] px-2 py-1.5 text-xs">
                <span style={{ color: g.ok ? "#22c55e" : "#f97316" }}>{g.icon}</span>
                <span className="truncate text-ink-muted">{g.name}</span>
                <span className="ml-auto text-sm" style={{ color: g.ok ? "#22c55e" : "#f97316" }}>{g.ok ? "✓" : "!"}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle right={<Leaf className="h-5 w-5 text-good" />}>{dict.cards.healthAdvice}</CardTitle>
          <div className="mt-1 text-xs text-ink-muted">{dict.cards.aqiHistory} · {dict.airPage.hoverDetails}</div>
          <div className="mt-2"><InteractiveSparkline values={history} labels={histLabels} color={band.color} height={150} unit=" AQI" /></div>
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.cards.pollutants}</CardTitle>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {pollutants.map((p) => {
              const r = rating(p.value, p.limit);
              return (
                <PollutantCard
                  key={p.label}
                  icon={p.icon}
                  name={p.label.replace(/\s*\(.*\)/, "")}
                  sub={p.desc.split(/ — |: /)[0]}
                  value={p.value.toFixed(p.unit === "mg/m³" ? 1 : 0)}
                  unit={p.unit}
                  ratio={p.value / p.limit}
                  ratingLabel={r.t}
                  color={r.c}
                  desc={p.desc}
                />
              );
            })}
          </div>
          <a href="#air-gesundheit" className="mt-3 flex items-center gap-1 text-sm font-medium text-cyan hover:underline">
            {dict.airPage.morePollutants} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </Card>

        {/* Cross-link to pollen */}
        <Link href={`/${locale}/${SECTIONS.pollen}`} className="lg:col-span-2">
          <Card className="card-pad flex items-center gap-3" hover>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-good/15"><Flower2 className="h-5 w-5 text-good" /></span>
            <div className="flex-1">
              <div className="text-sm font-semibold text-ink">{dict.nav.pollen}</div>
              <div className="text-xs text-ink-muted">{dict.airPage.pollenLink}</div>
            </div>
            <ChevronRight className="h-5 w-5 text-ink-muted" />
          </Card>
        </Link>
      </div>
    </div>
  );
}
