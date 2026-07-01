import type { Metadata } from "next";
import { Sunrise, Sunset, Moon } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { SunArc } from "@/components/ui/SunArc";
import { moonInfo, nextFullMoon, nextNewMoon, sunArcProgress } from "@/lib/astro";
import { fmtTimeShort } from "@/lib/weather";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.sunmoon, description: dict.pages.sunmoonSub };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const day = f.daily[0];
  const now = new Date();
  const m = moonInfo(now, locale);
  const full = nextFullMoon(now);
  const nw = nextNewMoon(now);
  const dfmt = (d: Date) => d.toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={`${dict.nav.sunmoon} · ${city.name}`} subtitle={dict.pages.sunmoonSub} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="card-pad" hover={false}>
          <CardTitle>{dict.metrics.sunrise} & {dict.metrics.sunset}</CardTitle>
          <SunArc progress={sunArcProgress(day.sunrise, day.sunset)} className="mt-3 h-32 w-full" />
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-2"><Sunrise className="h-5 w-5 text-sun" /><div><div className="text-xs text-ink-muted">{dict.metrics.sunrise}</div><div className="font-semibold text-ink">{fmtTimeShort(day.sunrise)}</div></div></div>
            <div className="text-center text-xs text-ink-muted">{dict.metrics.daylight}<div className="text-base font-semibold text-ink">{Math.floor(day.daylightHours)}h {Math.round((day.daylightHours % 1) * 60)}min</div></div>
            <div className="flex items-center gap-2"><Sunset className="h-5 w-5 text-warm" /><div className="text-right"><div className="text-xs text-ink-muted">{dict.metrics.sunset}</div><div className="font-semibold text-ink">{fmtTimeShort(day.sunset)}</div></div></div>
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle right={<Moon className="h-5 w-5 text-slate-300" />}>{dict.metrics.moonPhase}</CardTitle>
          <div className="mt-3 flex items-center gap-5">
            <div className="text-6xl">{m.emoji}</div>
            <div>
              <div className="text-xl font-semibold text-ink">{m.name}</div>
              <div className="text-sm text-ink-muted">{dict.metrics.illuminated} {m.illumination}%</div>
              <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-slate-200" style={{ width: `${m.illumination}%` }} />
              </div>
            </div>
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle>{locale === "en" ? "Next full moon" : locale === "fr" ? "Prochaine pleine lune" : "Nächster Vollmond"}</CardTitle>
          <div className="mt-2 flex items-center gap-3"><span className="text-3xl">🌕</span><span className="text-lg font-semibold text-ink">{dfmt(full)}</span></div>
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle>{locale === "en" ? "Next new moon" : locale === "fr" ? "Prochaine nouvelle lune" : "Nächster Neumond"}</CardTitle>
          <div className="mt-2 flex items-center gap-3"><span className="text-3xl">🌑</span><span className="text-lg font-semibold text-ink">{dfmt(nw)}</span></div>
        </Card>
      </div>
    </div>
  );
}
