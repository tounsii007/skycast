import type { Metadata } from "next";
import { resolvePage } from "@/lib/page-utils";
import { getAir } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.pollen, description: dict.pages.pollenSub };
}

function bandLabel(v: number, locale: string) {
  const t = (de: string, en: string, fr: string) => (locale === "en" ? en : locale === "fr" ? fr : de);
  if (v < 1) return { t: t("Keine", "None", "Nulle"), c: "#22c55e" };
  if (v < 2.5) return { t: t("Niedrig", "Low", "Faible"), c: "#22c55e" };
  if (v < 3.5) return { t: t("Mittel", "Moderate", "Modéré"), c: "#facc15" };
  return { t: t("Hoch", "High", "Élevé"), c: "#ef4444" };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const air = await getAir(city.lat, city.lon);

  const names: Record<string, { de: string; en: string; fr: string; icon: string }> = {
    grass: { de: "Gräser", en: "Grass", fr: "Graminées", icon: "🌾" },
    birch: { de: "Birke", en: "Birch", fr: "Bouleau", icon: "🌳" },
    mugwort: { de: "Beifuß", en: "Mugwort", fr: "Armoise", icon: "🌿" },
    ragweed: { de: "Ambrosia", en: "Ragweed", fr: "Ambroisie", icon: "🌱" },
    alder: { de: "Erle", en: "Alder", fr: "Aulne", icon: "🌲" },
    olive: { de: "Olive", en: "Olive", fr: "Olivier", icon: "🫒" },
  };
  const allergens = Object.entries(air.pollen).map(([k, v]) => ({
    key: k, value: v as number, ...(names[k] ?? { de: k, en: k, fr: k, icon: "🌼" }),
  }));
  // Overall reflects the WORST allergen (max), not the average — otherwise one "Hoch"
  // pollen gets diluted to "Keine". Score is that max scaled from 0–5 onto the 0–12 dial.
  const maxVal = allergens.length ? Math.max(...allergens.map((a) => a.value)) : 0;
  const overall = +(maxVal / 5 * 12).toFixed(1);
  const overallBand = bandLabel(maxVal, locale);

  const tips = locale === "en"
    ? ["Ventilate in the early morning in the city, late evening in the countryside.", "Keep windows closed during peak hours.", "Rinse hair before bed to remove pollen."]
    : locale === "fr"
    ? ["Aérez tôt le matin en ville, tard le soir à la campagne.", "Gardez les fenêtres fermées aux heures de pointe.", "Rincez-vous les cheveux avant le coucher."]
    : ["In der Stadt früh morgens lüften, auf dem Land spät abends.", "Fenster zu den Stoßzeiten geschlossen halten.", "Haare vor dem Schlafen ausspülen."];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={`${dict.nav.pollen} · ${city.name}`} subtitle={dict.pages.pollenSub} />
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card className="card-pad flex flex-col items-center" hover={false}>
          <CardTitle className="w-full">{dict.nav.pollen}</CardTitle>
          <Ring value={overall} max={12} color={overallBand.c} size={150} stroke={12}>
            <div className="text-center">
              <div className="text-3xl font-bold text-ink">{overall.toLocaleString(locale)}</div>
              <div className="text-xs text-ink-muted">/ 12</div>
            </div>
          </Ring>
          <div className="mt-2 text-lg font-semibold" style={{ color: overallBand.c }}>{overallBand.t}</div>
        </Card>

        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-3">{dict.cards.mainAllergens}</CardTitle>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {allergens.map((a) => {
              const b = bandLabel(a.value, locale);
              return (
                <div key={a.key} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-center">
                  <div className="text-2xl">{a.icon}</div>
                  <div className="mt-1 text-sm font-medium text-ink">{a[locale as "de" | "en" | "fr"]}</div>
                  <div className="text-xs font-semibold" style={{ color: b.c }}>{b.t}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{locale === "en" ? "Tips for allergy sufferers" : locale === "fr" ? "Conseils pour les allergiques" : "Tipps für Allergiker"}</CardTitle>
          <ul className="grid gap-2 sm:grid-cols-3">
            {tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-sm text-ink-muted">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-good/20 text-[11px] font-bold text-good">{i + 1}</span>
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
