import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getForecast, getModelCompare, getEnsemble } from "@/lib/api";
import { ModelCompareCard } from "@/components/weather/ModelCompareCard";
import { EnsembleBand } from "@/components/ui/EnsembleBand";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { Card, CardTitle } from "@/components/ui/Card";
import { DailyList } from "@/components/weather/DailyList";
import { HourlyStrip } from "@/components/weather/HourlyStrip";
import { TempRangeChart } from "@/components/ui/TempRangeChart";
import { Droplets, Wind, Sun } from "lucide-react";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { ControlledWeatherCard } from "@/components/weather/ControlledWeatherCard";
import { controlledWeather, readControlledWeather } from "@/lib/controlled-weather";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  if (controlledWeather) {
    const title = l === "de" ? "Wettertrend" : "Weather outlook";
    return sectionMetadata(l, "14-tage-wetter", title, title);
  }
  return sectionMetadata(l, "14-tage-wetter", dict.nav.forecast14, dict.pages.forecast14Sub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  if (controlledWeather) {
    const title = locale === "de" ? "Wettertrend" : "Weather outlook";
    return <div className="mx-auto max-w-5xl space-y-4">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: title, path: `/${locale}/14-tage-wetter` }]} />
      <PageHeader title={`${title} · ${city.name}`} />
      <ControlledWeatherCard result={await readControlledWeather(city, { days: 14, current: false })} locale={locale}
        heading={dict.cards.tempRange} showCurrent={false} requestedDays={14} />
      <AdBanner className="hidden md:block" context={{ pageType: "forecast", position: "after-16day" }} />
      <AdMobileBanner context={{ pageType: "forecast", position: "after-16day" }} />
      <AdBanner className="hidden md:block" context={{ pageType: "forecast", position: "before-footer" }} />
    </div>;
  }
  const [f, models, ensemble] = await Promise.all([
    getForecast(city.lat, city.lon),
    getModelCompare(city.lat, city.lon),
    getEnsemble(city.lat, city.lon),
  ]);
  const avgRain = Math.round(f.daily.reduce((a, d) => a + d.precipitationProbability, 0) / f.daily.length);
  const maxWind = Math.round(Math.max(...f.daily.map((d) => d.windSpeedMax)));
  const maxUv = Math.round(Math.max(...f.daily.map((d) => d.uvIndexMax)));

  return (
    <div className="mx-auto max-w-5xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.forecast14, path: `/${locale}/14-tage-wetter` }]} />
      <PageHeader title={`${dict.nav.forecast14} · ${city.name}`} subtitle={dict.pages.forecast14Sub} />
      <div className="grid grid-cols-1 gap-4">
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-2" right={
            <div className="flex items-center gap-3 text-xs text-ink-muted">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warm" /> Max</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan" /> Min</span>
            </div>
          }>{dict.cards.tempRange}</CardTitle>
          <TempRangeChart days={f.daily} locale={locale} />
          {/* period summary */}
          <div className="mt-3 grid grid-cols-3 gap-2.5 border-t border-white/6 pt-3">
            <div className="flex items-center gap-2 text-sm"><Droplets className="h-4 w-4 text-cyan" /><span className="text-ink-muted">{dict.forecastPage.avgRain}</span> <b className="ml-auto text-ink">{avgRain}%</b></div>
            <div className="flex items-center gap-2 text-sm"><Wind className="h-4 w-4 text-cyan" /><span className="text-ink-muted">{dict.forecastPage.maxWind}</span> <b className="ml-auto text-ink">{maxWind} km/h</b></div>
            <div className="flex items-center gap-2 text-sm"><Sun className="h-4 w-4 text-sun" /><span className="text-ink-muted">Max UV</span> <b className="ml-auto text-ink">{maxUv}</b></div>
          </div>
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-2">{dict.cards.hourly}</CardTitle>
          <HourlyStrip hours={f.hourly} dict={dict} locale={locale} count={24} timezone={f.timezone} />
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-1">{dict.cards.forecast14Title}</CardTitle>
          <DailyList days={f.daily} dict={dict} locale={locale} detailed />
        </Card>
        {/* Ad — after the 16-day trend. Banner on desktop/tablet, the single mobile ad here. */}
        <AdBanner className="hidden md:block" context={{ pageType: "forecast", position: "after-16day" }} />
        <AdMobileBanner context={{ pageType: "forecast", position: "after-16day" }} />
        {ensemble && (
          <Card className="card-pad" hover={false}>
            <h2 className="text-base font-semibold text-ink">
              {dict.forecastPage.ensembleTitle}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {dict.forecastPage.ensembleSub}
            </p>
            <div className="mt-2">
              <EnsembleBand days={ensemble} locale={locale} />
            </div>
          </Card>
        )}
        {models && <ModelCompareCard days={models} locale={locale} />}
      </div>
      {/* Ad — final banner before the footer (desktop/tablet). */}
      <AdBanner className="hidden md:block" context={{ pageType: "forecast", position: "before-footer" }} />
    </div>
  );
}
