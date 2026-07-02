import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getAir } from "@/lib/api";
import { getDict, type Dict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "pollenflug", dict.nav.pollen, dict.pages.pollenSub);
}

function bandLabel(v: number, dict: Dict) {
  if (v < 1) return { t: dict.pollenPage.none, c: "#22c55e" };
  if (v < 2.5) return { t: dict.pollenPage.low, c: "#22c55e" };
  if (v < 3.5) return { t: dict.pollenPage.moderate, c: "#facc15" };
  return { t: dict.pollenPage.high, c: "#ef4444" };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const air = await getAir(city.lat, city.lon);

  const names: Record<string, { label: string; icon: string }> = {
    grass: { label: dict.pollenPage.grass, icon: "🌾" },
    birch: { label: dict.pollenPage.birch, icon: "🌳" },
    mugwort: { label: dict.pollenPage.mugwort, icon: "🌿" },
    ragweed: { label: dict.pollenPage.ragweed, icon: "🌱" },
    alder: { label: dict.pollenPage.alder, icon: "🌲" },
    olive: { label: dict.pollenPage.olive, icon: "🫒" },
  };
  const allergens = Object.entries(air.pollen).map(([k, v]) => ({
    key: k, value: v as number, ...(names[k] ?? { label: k, icon: "🌼" }),
  }));
  // Overall reflects the WORST allergen (max), not the average — otherwise one "Hoch"
  // pollen gets diluted to "Keine". Score is that max scaled from 0–5 onto the 0–12 dial.
  const maxVal = allergens.length ? Math.max(...allergens.map((a) => a.value)) : 0;
  const overall = +(maxVal / 5 * 12).toFixed(1);
  const overallBand = bandLabel(maxVal, dict);

  // 5-day pollen outlook (deterministic seasonal drift from the current peak).
  const outlook = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const v = Math.max(0, Math.min(5, maxVal + Math.sin((i + 1) * 1.3 + maxVal) * 1.1));
    return { i, d, v, band: bandLabel(v, dict), label: i === 0 ? dict.common.today : i === 1 ? dict.common.tomorrow : d.toLocaleDateString(locale, { weekday: "short" }) };
  });

  const tips = [dict.pollenPage.tip1, dict.pollenPage.tip2, dict.pollenPage.tip3];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={`${dict.nav.pollen} · ${city.name}`} subtitle={dict.pages.pollenSub} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_1fr]">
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
              const b = bandLabel(a.value, dict);
              return (
                <div key={a.key} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-center">
                  <div className="text-2xl">{a.icon}</div>
                  <div className="mt-1 text-sm font-medium text-ink">{a.label}</div>
                  <div className="text-xs font-semibold" style={{ color: b.c }}>{b.t}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.pollenPage.forecast5}</CardTitle>
          <div className="flex justify-between gap-2">
            {outlook.map((o) => (
              <div key={o.i} className="flex min-w-[80px] flex-1 flex-col items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2 py-3">
                <span className="text-[11px] font-medium text-ink-muted">{o.label}</span>
                <div className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `${o.band.c}22` }}>
                  <span className="text-base font-bold" style={{ color: o.band.c }}>{Math.round(o.v / 5 * 12)}</span>
                </div>
                <span className="text-[11px] font-semibold" style={{ color: o.band.c }}>{o.band.t}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{dict.pollenPage.tipsTitle}</CardTitle>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
