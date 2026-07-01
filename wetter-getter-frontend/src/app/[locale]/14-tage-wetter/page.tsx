import type { Metadata } from "next";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { DailyList } from "@/components/weather/DailyList";
import { HourlyStrip } from "@/components/weather/HourlyStrip";
import { Sparkline } from "@/components/ui/Sparkline";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.forecast14, description: dict.pages.forecast14Sub };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const trend = f.daily.map((d) => Math.round(d.tempMax));
  const trendLabels = f.daily.map((d) => new Date(d.date + "T12:00").toLocaleDateString(locale, { weekday: "short" }));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={`${dict.nav.forecast14} · ${city.name}`} subtitle={dict.pages.forecast14Sub} />
      <div className="grid gap-4">
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-3">{dict.cards.tempRange} (°)</CardTitle>
          <Sparkline data={trend} labels={trendLabels} color="#f97316" height={140} />
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-2">{dict.cards.hourly}</CardTitle>
          <HourlyStrip hours={f.hourly} dict={dict} locale={locale} count={24} />
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-1">{dict.cards.forecast14Title}</CardTitle>
          <DailyList days={f.daily} dict={dict} locale={locale} detailed />
        </Card>
      </div>
    </div>
  );
}
