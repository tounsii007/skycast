// Shared premium air-quality dashboard — rendered by the section view (?city)
// and by the indexable per-city SEO routes (/luftqualitaet/{country}/{city}).
import Link from "next/link";
import { Leaf, Baby, Activity, HeartPulse, Users, ChevronRight, Flower2 } from "lucide-react";
import { getAir, getForecast } from "@/lib/api";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { CityRef } from "@/lib/types";
import { SECTIONS } from "@/components/shell/nav";
import { AirHero } from "@/components/air/AirHero";
import { AQIGauge } from "@/components/air/AQIGauge";
import { PollutantCard } from "@/components/air/PollutantCard";
import { AQIChart } from "@/components/air/AQIChart";
import { AQIScaleCard } from "@/components/air/AQIScaleCard";
import { ActivityScores } from "@/components/air/ActivityScores";
import { Moon, Maximize2, Shield, AppWindow, TreePine, Car as CarIcon, Factory as FactoryIcon, Flower2 as PollenIcon, CloudSun, Info } from "lucide-react";
import { LeafletMap } from "@/components/map/LeafletMap";
import { withLoc } from "@/lib/loc-link";
import { Haze, Cloud, Sun, Car, Factory, Flame, ArrowRight } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { aqiBand } from "@/lib/weather";
import { AdBanner, AdSidebar, AdMobileBanner } from "@/components/ads";

export async function AirDashboard({ locale, dict, city, crumbs }: { locale: Locale; dict: Dict; city: CityRef; crumbs?: React.ReactNode }) {
  const [air, forecast] = await Promise.all([getAir(city.lat, city.lon), getForecast(city.lat, city.lon)]);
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

  const advice = air.aqi <= 50
    ? dict.airPage.adviceGood
    : dict.airPage.adviceSensitive;
  // Dominant pollutant = highest value-to-limit ratio.
  const dominant = pollutants.reduce((a, b) => (b.value / b.limit > a.value / a.limit ? b : a), pollutants[0]);
  // Best/worst air windows from today's hourly AQI (circular, wraps midnight). Guard the
  // shape: a partial upstream must degrade to a flat 24h array, never crash the page.
  const hrs = air.aqiTabs?.today?.length ? air.aqiTabs.today.map((p) => p.v) : Array(24).fill(0);
  const win = (center: number, ok: (v: number) => boolean) => {
    let a = center, b = center, len = 1;
    while (len < 24 && ok(hrs[(a + 23) % 24])) { a = (a + 23) % 24; len++; }
    while (len < 24 && ok(hrs[(b + 1) % 24])) { b = (b + 1) % 24; len++; }
    return { start: a, end: (b + 1) % 24 };
  };
  const mx = Math.max(...hrs), mn = Math.min(...hrs), span = mx - mn;
  const flat = span < 5;
  const bestW = flat ? { start: 18, end: 6 } : win(hrs.indexOf(mn), (v) => v <= mn + span * 0.25);
  const worstW = flat ? { start: 5, end: 10 } : win(hrs.indexOf(mx), (v) => v >= mx - span * 0.25);
  const fmtH = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const hourSuffix = locale === "de" ? " Uhr" : "";

  // Influence factors, data-driven: traffic←NO2, industry←SO2, pollen←max level,
  // weather←dispersion (wind/rain clear the air).
  const maxPollen = Math.max(0, ...Object.values(air.pollen));
  const wind = forecast.current.windSpeed ?? 0;
  const factorWord = (r: number) => (r < 0.35 ? { t: dict.uvLevels.low, c: "#22c55e" } : r < 0.7 ? { t: dict.uvLevels.moderate, c: "#facc15" } : { t: dict.uvLevels.high, c: "#ef4444" });
  const factors = [
    { icon: CarIcon, label: dict.airPage.traffic, ...factorWord(air.no2 / 40) },
    { icon: FactoryIcon, label: dict.airPage.industry, ...factorWord(air.so2 / 20) },
    { icon: PollenIcon, label: dict.nav.pollen, ...factorWord(maxPollen / 5) },
    { icon: CloudSun, label: dict.airPage.weatherFactor, ...(wind >= 12 ? { t: dict.aqiLevels.good, c: "#22c55e" } : factorWord(air.aqi / 150)) },
  ];
  const health = [
    { icon: Shield, t: dict.airPage.general, d: advice },
    { icon: Moon, t: dict.airPage.sensitive, d: dict.airPage.adviceSensitive },
    { icon: AppWindow, t: dict.airPage.ventilationT, d: dict.airPage.ventilationD },
    { icon: TreePine, t: dict.airPage.activitiesTitle, d: dict.airPage.outdoorD },
  ];

  const groups = [
    { icon: <Users className="h-4 w-4" />, name: dict.airPage.general, ok: air.aqi <= 100 },
    { icon: <HeartPulse className="h-4 w-4" />, name: dict.airPage.sensitive, ok: air.aqi <= 50 },
    { icon: <Activity className="h-4 w-4" />, name: dict.airPage.athletes, ok: air.aqi <= 75 },
    { icon: <Baby className="h-4 w-4" />, name: dict.airPage.children, ok: air.aqi <= 60 },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip">
      {crumbs}
      <AirHero city={city} dict={dict} locale={locale} aqiColor={band.color} updated={updated} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-4 lg:grid-cols-2">
        <Card className="card-pad relative overflow-hidden" hover={false}>
          <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full blur-3xl transition-colors duration-700" style={{ background: `${band.color}24` }} />
          <CardTitle>{dict.cards.airQuality} (AQI)<span data-tooltip={dict.airPage.scaleTitle} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
          <div className="relative mt-2">
            <AQIGauge aqi={air.aqi} label={band.label} color={band.color} />
            <p className="mx-auto mt-3 max-w-[300px] text-center text-sm leading-relaxed text-ink-muted">{advice}</p>
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-ink-muted">
                {dict.airPage.mainPollutant}: <b className="text-ink">{dominant.label.replace(/\s*\(.*\)/, "")}</b>
              </span>
            </div>
            {/* Gesundheits-Minikarte mit Pflanzen-Illustration */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: `${band.color}33`, background: `${band.color}0f` }}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl" style={{ background: `${band.color}1a` }}>🌿</span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-ink">{dict.airPage.healthImpact}</div>
                <div className="text-xs leading-relaxed text-ink-muted">{advice}</div>
              </div>
            </div>
          </div>
          {/* health groups */}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/6 pt-3">
            {groups.map((g) => (
              <div key={g.name} className="flex items-center gap-2 rounded-lg bg-white/3 px-2.5 py-2 text-xs">
                <span className="shrink-0" style={{ color: g.ok ? "#22c55e" : "#f97316" }}>{g.icon}</span>
                <span className="min-w-0 flex-1 leading-tight text-ink-muted">{g.name}</span>
                <span className="shrink-0 text-sm font-semibold" style={{ color: g.ok ? "#22c55e" : "#f97316" }}>{g.ok ? "✓" : "!"}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-pad self-start lg:col-span-1" hover={false}>
          <CardTitle>{dict.cards.aqiHistory}</CardTitle>
          <div className="mb-2 mt-1 text-xs text-ink-muted">{dict.airPage.hoverDetails}</div>
          <AQIChart
            tabs={air.aqiTabs}
            locale={locale}
            tabLabels={{ today: dict.common.today, yesterday: dict.airPage.yesterday, week: dict.airPage.days7, month: dict.airPage.days30 }}
            levelWords={dict.aqiLevels}
            advices={{ good: dict.airPage.adviceGood, sensitive: dict.airPage.adviceSensitive }}
          />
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
                  sub={(() => { const parts = p.desc.split(/ — |: /); const head = parts[0]; const name = p.label.replace(/\s*\(.*\)/, ""); return head !== name ? head : (parts[1] ?? "").split(".")[0]; })()}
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

        {/* Ad — after the pollutant cards; full-width in the grid. */}
        <AdBanner className="hidden md:block lg:col-span-2" context={{ pageType: "air", position: "after-pollutants" }} />
        <AdMobileBanner context={{ pageType: "air", position: "after-pollutants" }} />

        {/* Aktivitäten */}
        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.airPage.activitiesTitle}<span data-tooltip={dict.pages.travelSub} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
          <ActivityScores
            aqi={air.aqi}
            labels={{ walking: dict.airPage.walking, running: dict.activities.running, cycling: dict.activities.cycling, outdoorSport: dict.airPage.outdoorSport, camping: dict.airPage.camping }}
            suitWords={{ veryGood: dict.airPage.suitVeryGood, good: dict.airPage.suitGood, moderate: dict.airPage.suitModerate, poor: dict.airPage.suitPoor }}
          />
        </Card>
        {/* Gesundheitsempfehlungen */}
        <Card id="air-gesundheit" className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.cards.healthAdvice}<span data-tooltip={dict.airPage.adviceSensitive} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {health.map((hcard) => (
              <div key={hcard.t} className="rounded-xl border border-white/6 bg-white/3 p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-good/25">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-good/20 bg-good/10 text-good"><hcard.icon className="h-5 w-5" /></span>
                <div className="mt-2 text-sm font-semibold text-ink">{hcard.t}</div>
                <div className="mt-1 text-xs leading-relaxed text-ink-muted">{hcard.d}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Einflussfaktoren */}
        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.airPage.influencesTitle}</CardTitle>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {factors.map((f) => (
              <div key={f.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-white/6 bg-white/3 px-2 py-4 text-center transition duration-200 hover:-translate-y-0.5 hover:bg-white/5 hover:shadow-[0_0_20px_var(--fc)]" style={{ ["--fc" as string]: `${f.c}2e` }}>
                <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: `${f.c}1a`, color: f.c }}><f.icon className="h-5 w-5" /></span>
                <span className="text-[13px] font-semibold text-ink">{f.label}</span>
                <span className="text-xs font-semibold" style={{ color: f.c }}>{f.t}</span>
              </div>
            ))}
          </div>
        </Card>
        </div>

        {/* ── Sidebar ── */}
        <div className="grid min-w-0 content-start gap-4">
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-3">{dict.airPage.scaleTitle}<span data-tooltip={dict.pages.airSub} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
            <AQIScaleCard aqi={air.aqi} words={dict.aqiLevels} />
          </Card>

          {/* AQI-Karte */}
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-3">{dict.airPage.mapTitle}<span data-tooltip={dict.airPage.hoverDetails} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
            <div className="relative h-56 overflow-hidden rounded-xl">
              <LeafletMap lat={city.lat} lon={city.lon} name={city.name} zoom={9} cities interactive={false} className="h-full w-full" locale={locale} />
              {/* AQI-Heat-Glow um die Stadt */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: [
                    `radial-gradient(42% 42% at 50% 50%, ${band.color}45 0%, ${band.color}18 48%, transparent 70%)`,
                    `radial-gradient(26% 26% at 30% 38%, ${band.color}2e 0%, transparent 70%)`,
                    `radial-gradient(30% 30% at 68% 62%, ${band.color}26 0%, transparent 70%)`,
                  ].join(", "),
                }}
              />
              <span
                className="absolute left-1/2 top-1/2 z-500 -translate-x-1/2 translate-y-[-130%] rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white shadow-lg"
                style={{ background: band.color }}
              >
                {Math.round(air.aqi)}
              </span>
            </div>
            {/* Legende */}
            <div className="mt-3">
              <div className="mb-1 text-[11px] font-medium text-ink-muted">AQI (US)</div>
              <div className="h-2 rounded-full" style={{ background: "linear-gradient(90deg,#22c55e,#84cc16,#facc15,#f97316,#ef4444,#8b5cf6)" }} />
              <div className="mt-1 flex justify-between text-[9.5px] tabular-nums text-ink-muted">
                <span>0</span><span>50</span><span>100</span><span>150</span><span>200</span><span>300</span><span>500</span>
              </div>
            </div>
            <Link
              href={withLoc(`/${locale}/wetterkarten`, { name: city.name, lat: city.lat, lon: city.lon, cc: city.countryCode || undefined })}
              className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-cyan hover:underline"
            >
              {dict.airPage.openFullMap} <Maximize2 className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-3">{dict.pollenPage.bestWorst}</CardTitle>
            <div className="grid gap-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-good/20 bg-good/[0.07] p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-good/15 text-good"><Moon className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-good">{dict.pollenPage.bestTime}</div>
                  <div className="text-lg font-bold tabular-nums text-ink">{fmtH(bestW.start)} – {fmtH(bestW.end)}{hourSuffix}</div>
                  <div className="text-xs text-ink-muted">{dict.airPage.bestAir}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl p-3" style={{ border: "1px solid rgba(239,68,68,0.25)", background: "rgba(239,68,68,0.08)" }}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}><Sun className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold" style={{ color: "#ef4444" }}>{dict.pollenPage.worstTime}</div>
                  <div className="text-lg font-bold tabular-nums text-ink">{fmtH(worstW.start)} – {fmtH(worstW.end)}{hourSuffix}</div>
                  <div className="text-xs text-ink-muted">{dict.airPage.worstAir}</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Cross-link to pollen */}
          <Link href={`/${locale}/${SECTIONS.pollen}`}>
            <Card className="card-pad flex items-center gap-3" hover>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-good/15"><Flower2 className="h-5 w-5 text-good" /></span>
              <div className="flex-1">
                <div className="text-sm font-semibold text-ink">{dict.nav.pollen}</div>
                <div className="text-xs text-ink-muted">{dict.airPage.pollenLink}</div>
              </div>
              <ChevronRight className="h-5 w-5 text-ink-muted" />
            </Card>
          </Link>
          {/* Ad — desktop sidebar rail, below all sidebar cards (never over the map). */}
          <AdSidebar context={{ pageType: "air", position: "rail" }} />
        </div>
      </div>

      {/* Ad — final banner before the footer (desktop/tablet). */}
      <AdBanner className="hidden md:block" context={{ pageType: "air", position: "before-footer" }} />
    </div>
  );
}
