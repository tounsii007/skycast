import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { TriangleAlert, ShieldCheck } from "lucide-react";
import { resolvePage } from "@/lib/page-utils";
import { getForecast, getAlerts } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";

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
    locale === "de" ? { extreme: "Extremwarnung", warning: "Warnung", watch: "Vorwarnung", advisory: "Hinweis" }[s]
    : locale === "fr" ? { extreme: "Extrême", warning: "Alerte", watch: "Vigilance", advisory: "Avis" }[s]
    : { extreme: "Extreme", warning: "Warning", watch: "Watch", advisory: "Advisory" }[s];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={`${dict.nav.severe} · ${city.name}`} subtitle={dict.pages.severeSub} />
      {alerts.length === 0 ? (
        <Card className="card-pad flex items-center gap-3" hover={false}>
          <ShieldCheck className="h-10 w-10 text-good" />
          <div>
            <div className="text-lg font-semibold text-ink">{locale === "de" ? "Keine aktiven Warnungen" : locale === "fr" ? "Aucune alerte active" : "No active warnings"}</div>
            <p className="text-sm text-ink-muted">{locale === "de" ? "Aktuell liegen keine Unwetterwarnungen für diese Region vor." : locale === "fr" ? "Aucune alerte météo pour cette région actuellement." : "There are currently no severe weather warnings for this region."}</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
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
                        {sevWord(a.severity)} · {locale === "de" ? "Stufe" : locale === "fr" ? "niveau" : "level"} {s.step}/4
                      </span>
                      {a.source && (
                        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                          {locale === "de" ? "Amtlich · " : locale === "fr" ? "Officiel · " : "Official · "}{a.source}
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
        const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
        const levels = [
          { c: "#facc15", n: t("Stufe 1 · Hinweis", "Level 1 · Advisory", "Niveau 1 · Avis"), d: t("Wetterbedingte Beeinträchtigungen möglich.", "Weather-related disruption possible.", "Perturbations possibles.") },
          { c: "#f97316", n: t("Stufe 2 · Vorwarnung", "Level 2 · Watch", "Niveau 2 · Vigilance"), d: t("Gefährliches Wetter wahrscheinlich.", "Dangerous weather likely.", "Météo dangereuse probable.") },
          { c: "#ef4444", n: t("Stufe 3 · Warnung", "Level 3 · Warning", "Niveau 3 · Alerte"), d: t("Erhebliche Gefahr — Vorsicht geboten.", "Significant danger — take care.", "Danger important — prudence.") },
          { c: "#8b5cf6", n: t("Stufe 4 · Extrem", "Level 4 · Extreme", "Niveau 4 · Extrême"), d: t("Extreme Gefahr für Leib und Leben.", "Extreme threat to life.", "Danger extrême pour la vie.") },
        ];
        const tips = [
          { icon: "⛈️", h: t("Gewitter", "Thunderstorm", "Orage"), d: t("Im Gebäude bleiben, Bäume und offene Flächen meiden.", "Stay indoors, avoid trees and open areas.", "Restez à l'intérieur, évitez les arbres.") },
          { icon: "🌡️", h: t("Hitze", "Heat", "Chaleur"), d: t("Viel trinken, Mittagssonne meiden, kühl bleiben.", "Drink plenty, avoid midday sun, stay cool.", "Buvez beaucoup, évitez le soleil de midi.") },
          { icon: "💨", h: t("Sturm", "Storm", "Tempête"), d: t("Lose Gegenstände sichern, Fenster schließen.", "Secure loose objects, close windows.", "Sécurisez les objets, fermez les fenêtres.") },
          { icon: "🌊", h: t("Starkregen", "Heavy rain", "Fortes pluies"), d: t("Überflutete Straßen und Unterführungen meiden.", "Avoid flooded roads and underpasses.", "Évitez les routes inondées.") },
        ];
        return (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="card-pad" hover={false}>
              <CardTitle className="mb-3">{t("Warnstufen", "Warning levels", "Niveaux d'alerte")}</CardTitle>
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
              <CardTitle className="mb-3">{t("Verhaltenstipps", "Safety tips", "Conseils de sécurité")}</CardTitle>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {tips.map((tp) => (
                  <div key={tp.h} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-ink"><span>{tp.icon}</span> {tp.h}</div>
                    <p className="mt-1 text-xs text-ink-muted">{tp.d}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
