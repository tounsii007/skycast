import type { Metadata } from "next";
import { TriangleAlert, ShieldCheck } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast, getAlerts } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.severe, description: dict.pages.severeSub };
}

const SEV: Record<string, { c: string; bg: string; ring: string; step: number }> = {
  warning: { c: "#ef4444", bg: "from-danger/20", ring: "border-danger/40", step: 3 },
  watch: { c: "#f97316", bg: "from-warm/15", ring: "border-warm/40", step: 2 },
  advisory: { c: "#facc15", bg: "from-sun/15", ring: "border-sun/30", step: 1 },
};

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const f = await getForecast(city.lat, city.lon);
  const alerts = await getAlerts(city.lat, city.lon, f);
  const sevWord = (s: string) => locale === "en" ? { warning: "Warning", watch: "Watch", advisory: "Advisory" }[s] : locale === "fr" ? { warning: "Alerte", watch: "Vigilance", advisory: "Avis" }[s] : { warning: "Warnung", watch: "Vorwarnung", advisory: "Hinweis" }[s];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={`${dict.nav.severe} · ${city.name}`} subtitle={dict.pages.severeSub} />
      {alerts.length === 0 ? (
        <Card className="card-pad flex items-center gap-3" hover={false}>
          <ShieldCheck className="h-10 w-10 text-good" />
          <div>
            <div className="text-lg font-semibold text-ink">{locale === "en" ? "No active warnings" : locale === "fr" ? "Aucune alerte active" : "Keine aktiven Warnungen"}</div>
            <p className="text-sm text-ink-muted">{locale === "en" ? "There are currently no severe weather warnings for this region." : locale === "fr" ? "Aucune alerte météo pour cette région actuellement." : "Aktuell liegen keine Unwetterwarnungen für diese Region vor."}</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3">
          {alerts.map((a) => {
            const s = SEV[a.severity] ?? SEV.advisory;
            return (
              <Card key={a.id} className={`relative overflow-hidden border ${s.ring} card-pad`} hover={false}>
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.bg} to-transparent`} />
                <div className="relative flex gap-3">
                  <TriangleAlert className="h-6 w-6 shrink-0" style={{ color: s.c }} />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{a.title}</h2>
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: `${s.c}22`, color: s.c }}>
                        {sevWord(a.severity)} · {locale === "en" ? "level" : locale === "fr" ? "niveau" : "Stufe"} {s.step}/4
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-ink-muted">{a.detail}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
