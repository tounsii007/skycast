import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { Sunrise, Sunset, Moon, Camera, Sparkles } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { Card, CardTitle } from "@/components/ui/Card";
import { SunArc } from "@/components/ui/SunArc";
import { MoonVisual } from "@/components/ui/MoonVisual";
import { LocalClock } from "@/components/ui/LocalClock";
import { moonInfo, nextFullMoon, nextNewMoon, sunArcProgress, offsetTime, moonTimes } from "@/lib/astro";
import { ArrowUp, ArrowDown } from "lucide-react";
import { fmtTimeShort } from "@/lib/weather";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "sonne-mond", dict.nav.sunmoon, dict.pages.sunmoonSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const day = f.daily[0];
  const now = new Date();
  const m = moonInfo(now, locale);
  const full = nextFullMoon(now);
  const nw = nextNewMoon(now);
  // Moonrise / moonset for this city, formatted in the city's own timezone.
  // Open-Meteo/DB may report the literal "auto" — an invalid IANA id for Intl → guard.
  const tz = f.timezone && f.timezone !== "auto" ? f.timezone : undefined;
  const mt = moonTimes(now, city.lat, city.lon);
  const moonFmt = (d: Date | null) =>
    d ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(d) : "—";
  const dfmt = (d: Date) => d.toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" });
  // Golden hour (≈1h after sunrise / before sunset) and blue hour (≈30min around twilight).
  const sr = day.sunrise, ss = day.sunset;
  const moonWeek = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() + i * 86400000);
    return { d, m: moonInfo(d, locale) };
  });

  return (
    <div className="mx-auto max-w-4xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.sunmoon, path: `/${locale}/sonne-mond` }]} />
      <PageHeader title={`${dict.nav.sunmoon} · ${city.name}`} subtitle={dict.pages.sunmoonSub} right={tz ? <LocalClock timeZone={tz} locale={locale} /> : null} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
          <CardTitle right={<Moon className="h-5 w-5 text-ink-muted" />}>{dict.metrics.moonPhase}</CardTitle>
          <div className="mt-3 flex items-center gap-5">
            <MoonVisual phase={m.phase} className="h-20 w-20 shrink-0 drop-shadow-[0_0_12px_rgba(226,232,240,0.15)]" />
            <div>
              <div className="text-xl font-semibold text-ink">{m.name}</div>
              <div className="text-sm text-ink-muted">{dict.metrics.illuminated} {m.illumination}%</div>
              <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${m.illumination}%`, background: "rgb(var(--ink-muted))" }} />
              </div>
            </div>
          </div>
          {/* Moonrise / moonset */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/6 pt-3">
            <div className="flex items-center gap-2">
              <ArrowUp className="h-4 w-4 text-cyan" />
              <div><div className="text-xs text-ink-muted">{dict.sunmoonPage.moonrise}</div><div className="font-semibold tabular-nums text-ink">{moonFmt(mt.rise)}</div></div>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div><div className="text-xs text-ink-muted">{dict.sunmoonPage.moonset}</div><div className="font-semibold tabular-nums text-ink">{moonFmt(mt.set)}</div></div>
            </div>
          </div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle>{dict.sunmoonPage.nextFullMoon}</CardTitle>
          <div className="mt-2 flex items-center gap-3"><span className="text-3xl">🌕</span><span className="text-lg font-semibold text-ink">{dfmt(full)}</span></div>
        </Card>
        <Card className="card-pad" hover={false}>
          <CardTitle>{dict.sunmoonPage.nextNewMoon}</CardTitle>
          <div className="mt-2 flex items-center gap-3"><span className="text-3xl">🌑</span><span className="text-lg font-semibold text-ink">{dfmt(nw)}</span></div>
        </Card>

        {/* Golden & blue hour — photographer's light windows */}
        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle right={<Camera className="h-5 w-5 text-warm" />}>{dict.sunmoonPage.goldenBlue}</CardTitle>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: dict.sunmoonPage.blueAM, val: `${offsetTime(sr, -30)}–${fmtTimeShort(sr)}`, icon: <Sparkles className="h-4 w-4 text-primary" />, c: "#2563eb" },
              { label: dict.sunmoonPage.goldenAM, val: `${fmtTimeShort(sr)}–${offsetTime(sr, 60)}`, icon: <Sparkles className="h-4 w-4 text-sun" />, c: "#facc15" },
              { label: dict.sunmoonPage.goldenPM, val: `${offsetTime(ss, -60)}–${fmtTimeShort(ss)}`, icon: <Sparkles className="h-4 w-4 text-warm" />, c: "#f97316" },
              { label: dict.sunmoonPage.bluePM, val: `${fmtTimeShort(ss)}–${offsetTime(ss, 30)}`, icon: <Sparkles className="h-4 w-4 text-primary" />, c: "#2563eb" },
            ].map((g) => (
              <div key={g.label} className="rounded-xl border border-white/6 bg-white/3 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">{g.icon} {g.label}</div>
                <div className="mt-1 text-sm font-semibold tabular-nums text-ink">{g.val}</div>
                <div className="mt-2 h-1 rounded-full" style={{ background: g.c }} />
              </div>
            ))}
          </div>
        </Card>

        {/* Ad — between sections, full-width in the grid. */}
        <AdBanner className="hidden md:block lg:col-span-2" context={{ pageType: "generic", position: "sunmoon-mid" }} />
        <AdMobileBanner context={{ pageType: "generic", position: "sunmoon-mid" }} />

        {/* 7-day moon phases */}
        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle>{dict.sunmoonPage.phases7}</CardTitle>
          <div className="mt-3 flex justify-between gap-2 overflow-x-auto no-scrollbar">
            {moonWeek.map(({ d, m: mm }, i) => (
              <div key={i} className="flex min-w-[64px] flex-col items-center gap-1 rounded-xl border border-white/6 bg-white/3 px-2 py-2.5">
                <span className="text-[11px] text-ink-muted">{i === 0 ? dict.common.today : d.toLocaleDateString(locale, { weekday: "short" })}</span>
                <MoonVisual phase={mm.phase} craters={false} className="h-8 w-8" />
                <span className="text-[11px] font-medium text-ink">{mm.illumination}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
