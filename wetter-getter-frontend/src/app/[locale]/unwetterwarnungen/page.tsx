import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { TriangleAlert, ShieldCheck } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast, getAlerts } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { Card, CardTitle } from "@/components/ui/Card";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "unwetterwarnungen", dict.nav.severe, dict.pages.severeSub);
}

const SEV: Record<string, { c: string; bg: string; ring: string; step: number }> = {
  extreme: { c: "#8b5cf6", bg: "from-violet-500/20", ring: "border-violet-500/40", step: 4 },
  warning: { c: "#ef4444", bg: "from-danger/20", ring: "border-danger/40", step: 3 },
  watch: { c: "#f97316", bg: "from-warm/15", ring: "border-warm/40", step: 2 },
  advisory: { c: "#facc15", bg: "from-sun/15", ring: "border-sun/30", step: 1 },
};

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const alerts = await getAlerts(city.lat, city.lon, f, locale);
  const sevWord = (s: string) =>
    ({ extreme: dict.severePage.sevExtreme, warning: dict.severePage.sevWarning, watch: dict.severePage.sevWatch, advisory: dict.severePage.sevAdvisory } as Record<string, string>)[s];

  return (
    <div className="mx-auto max-w-4xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.severe, path: `/${locale}/unwetterwarnungen` }]} />
      <PageHeader title={`${dict.nav.severe} · ${city.name}`} subtitle={dict.pages.severeSub} />
      {alerts.length === 0 ? (
        <Card className="card-pad flex items-center gap-3" hover={false}>
          <ShieldCheck className="h-10 w-10 text-good" />
          <div>
            <div className="text-lg font-semibold text-ink">{dict.severePage.noActive}</div>
            <p className="text-sm text-ink-muted">{dict.severePage.noActiveDesc}</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {alerts.map((a) => {
            const s = SEV[a.severity] ?? SEV.advisory;
            return (
              <Card key={a.id} className={`relative overflow-hidden border ${s.ring} card-pad`} hover={false}>
                <div className={`pointer-events-none absolute inset-0 bg-linear-to-br ${s.bg} to-transparent`} />
                <div className="relative flex gap-3">
                  <TriangleAlert className="h-6 w-6 shrink-0" style={{ color: s.c }} />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{a.title}</h2>
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: `${s.c}22`, color: s.c }}>
                        {sevWord(a.severity)} · {dict.severePage.levelWord} {s.step}/4
                      </span>
                      {a.source && (
                        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                          {dict.severePage.official}{a.source}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-ink-muted">{a.detail}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Warning levels legend + safety tips (always shown) */}
      {(() => {
        const dict = getDict(isLocale(locale) ? locale : "de");
        const levels = [
          { c: "#facc15", n: dict.severePage.level1, d: dict.severePage.level1d },
          { c: "#f97316", n: dict.severePage.level2, d: dict.severePage.level2d },
          { c: "#ef4444", n: dict.severePage.level3, d: dict.severePage.level3d },
          { c: "#8b5cf6", n: dict.severePage.level4, d: dict.severePage.level4d },
        ];
        const tips = [
          { icon: "⛈️", h: dict.severePage.thunder, d: dict.severePage.thunderTip },
          { icon: "🌡️", h: dict.severePage.heat, d: dict.severePage.heatTip },
          { icon: "💨", h: dict.severePage.storm, d: dict.severePage.stormTip },
          { icon: "🌊", h: dict.severePage.rain, d: dict.severePage.rainTip },
        ];
        return (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="card-pad" hover={false}>
              <CardTitle className="mb-3">{dict.severePage.warnLevels}</CardTitle>
              <div className="grid grid-cols-1 gap-2">
                {levels.map((l) => (
                  <div key={l.n} className="flex items-start gap-2.5">
                    <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: l.c }} />
                    <div><div className="text-sm font-medium text-ink">{l.n}</div><div className="text-xs text-ink-muted">{l.d}</div></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="card-pad" hover={false}>
              <CardTitle className="mb-3">{dict.severePage.safetyTips}</CardTitle>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {tips.map((tp) => (
                  <div key={tp.h} className="rounded-xl border border-white/6 bg-white/3 p-3">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-ink"><span>{tp.icon}</span> {tp.h}</div>
                    <p className="mt-1 text-xs text-ink-muted">{tp.d}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        );
      })()}

      {/* Ad — only at the very end, after the safety tips (never beside a warning card). */}
      <AdBanner className="mt-4 hidden md:block" context={{ pageType: "severe", position: "before-footer" }} />
      <AdMobileBanner className="mt-4" context={{ pageType: "severe", position: "before-footer" }} />
    </div>
  );
}
