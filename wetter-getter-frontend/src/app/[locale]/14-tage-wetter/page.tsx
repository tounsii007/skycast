import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getForecast, getModelCompare, getEnsemble } from "@/lib/api";
import { ModelCompareCard } from "@/components/weather/ModelCompareCard";
import { EnsembleBand } from "@/components/ui/EnsembleBand";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { DailyList } from "@/components/weather/DailyList";
import { HourlyStrip } from "@/components/weather/HourlyStrip";
import { TempRangeChart } from "@/components/ui/TempRangeChart";
import { Droplets, Wind, Sun } from "lucide-react";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "14-tage-wetter", dict.nav.forecast14, dict.pages.forecast14Sub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const [f, models, ensemble] = await Promise.all([
    getForecast(city.lat, city.lon),
    getModelCompare(city.lat, city.lon),
    getEnsemble(city.lat, city.lon),
  ]);
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  const avgRain = Math.round(f.daily.reduce((a, d) => a + d.precipitationProbability, 0) / f.daily.length);
  const maxWind = Math.round(Math.max(...f.daily.map((d) => d.windSpeedMax)));
  const maxUv = Math.round(Math.max(...f.daily.map((d) => d.uvIndexMax)));

  return (
    <div className="mx-auto max-w-5xl">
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
          <div className="mt-3 grid grid-cols-3 gap-2.5 border-t border-white/[0.06] pt-3">
            <div className="flex items-center gap-2 text-sm"><Droplets className="h-4 w-4 text-cyan" /><span className="text-ink-muted">{t("Ø Regen", "Ø Rain", "Ø Pluie")}</span> <b className="ml-auto text-ink">{avgRain}%</b></div>
            <div className="flex items-center gap-2 text-sm"><Wind className="h-4 w-4 text-cyan" /><span className="text-ink-muted">{t("Max Wind", "Max wind", "Vent max")}</span> <b className="ml-auto text-ink">{maxWind} km/h</b></div>
            <div className="flex items-center gap-2 text-sm"><Sun className="h-4 w-4 text-sun" /><span className="text-ink-muted">Max UV</span> <b className="ml-auto text-ink">{maxUv}</b></div>
          </div>
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-2">{dict.cards.hourly}</CardTitle>
          <HourlyStrip hours={f.hourly} dict={dict} locale={locale} count={24} />
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-1">{dict.cards.forecast14Title}</CardTitle>
          <DailyList days={f.daily} dict={dict} locale={locale} detailed />
        </Card>
        {ensemble && (
          <Card className="card-pad" hover={false}>
            <h2 className="text-base font-semibold text-ink">
              {t("Ensemble-Trend: Unsicherheitsband", "Ensemble trend: uncertainty band", "Tendance d'ensemble : incertitude")}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {t(
                "Spannweite der Tageshöchstwerte über ~31 ICON-Ensemble-Läufe — je schmaler das Band, desto verlässlicher der Trend.",
                "Daily-high spread across ~31 ICON ensemble members — the narrower the band, the more reliable the trend.",
                "Amplitude des maximales sur ~31 membres de l'ensemble ICON — plus la bande est étroite, plus la tendance est fiable."
              )}
            </p>
            <div className="mt-2">
              <EnsembleBand days={ensemble} locale={locale} />
            </div>
          </Card>
        )}
        {models && <ModelCompareCard days={models} locale={locale} />}
      </div>
    </div>
  );
}
