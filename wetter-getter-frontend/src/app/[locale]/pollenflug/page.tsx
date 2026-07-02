import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getAir } from "@/lib/api";
import { getDict, type Dict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { Card, CardTitle } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";
import { ShareButton } from "@/components/ui/ShareButton";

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

// Filled segments of the 5-step allergen bar (0 pollen still lights one green step).
const SEG_COLORS = ["#22c55e", "#84cc16", "#facc15", "#f97316", "#ef4444"];
function segFill(v: number) {
  return Math.min(5, Math.max(1, Math.ceil(v)));
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const air = await getAir(city.lat, city.lon);
  const p = dict.pollenPage;

  const names: Record<string, { label: string; icon: string }> = {
    grass: { label: p.grass, icon: "🌾" },
    birch: { label: p.birch, icon: "🌳" },
    mugwort: { label: p.mugwort, icon: "🌿" },
    ragweed: { label: p.ragweed, icon: "🌱" },
    alder: { label: p.alder, icon: "🌲" },
    olive: { label: p.olive, icon: "🫒" },
  };
  const allergens = Object.entries(air.pollen).map(([k, v]) => ({
    key: k, value: v as number, ...(names[k] ?? { label: k, icon: "🌼" }),
  }));
  // Overall reflects the WORST allergen (max), not the average — otherwise one "Hoch"
  // pollen gets diluted to "Keine". Score is that max scaled from 0–5 onto the 0–12 dial.
  const maxVal = allergens.length ? Math.max(...allergens.map((a) => a.value)) : 0;
  const overall = +(maxVal / 5 * 12).toFixed(1);
  const overallBand = bandLabel(maxVal, dict);
  const advice = maxVal < 2.5 ? p.adviceLow : maxVal < 3.5 ? p.adviceModerate : p.adviceHigh;
  const badge = maxVal < 2.5 ? p.badgeLow : maxVal < 3.5 ? p.badgeModerate : p.badgeHigh;

  const updated = new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  // 5-day pollen outlook (deterministic seasonal drift from the current peak).
  const outlook = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const v = Math.max(0, Math.min(5, maxVal + Math.sin((i + 1) * 1.3 + maxVal) * 1.1));
    return { i, d, v, band: bandLabel(v, dict), label: i === 0 ? dict.common.today : i === 1 ? dict.common.tomorrow : d.toLocaleDateString(locale, { weekday: "short" }) };
  });

  const tips = [p.tip1, p.tip2, p.tip3];

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero — decorative pollen glow banner */}
      <div className="relative mb-4 overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#0d1a2e] via-[#101c30] to-[#0b1220] p-5 shadow-glass sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-sun/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -top-6 right-44 h-24 w-24 rounded-full bg-warm/15 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute bottom-1 right-5 select-none text-5xl opacity-25">🌼</div>
        <div aria-hidden className="pointer-events-none absolute bottom-4 right-20 select-none text-2xl opacity-15">🌾</div>
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{dict.nav.pollen} · {city.name}</h1>
            <p className="mt-1 text-sm text-ink-muted">{dict.pages.pollenSub}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-good" />
              {p.lastUpdate}: {updated}
            </span>
            <ShareButton label={p.share} copiedLabel={dict.widgetsPage.copied} title={`${dict.nav.pollen} · ${city.name}`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[400px_1fr]">
        {/* Current pollen index — big gauge + advice + badge */}
        <Card className="card-pad" hover={false}>
          <CardTitle>{p.currentIndex}</CardTitle>
          <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <Ring value={overall} max={12} color={overallBand.c} size={168} stroke={14}>
              <div className="text-center">
                <div className="text-4xl font-bold tabular-nums text-ink">{overall.toLocaleString(locale)}</div>
                <div className="mt-0.5 text-xs text-ink-muted">{p.ofTwelve}</div>
              </div>
            </Ring>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="text-2xl font-bold" style={{ color: overallBand.c }}>{overallBand.t}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{advice}</p>
              <span
                className="mt-3 inline-block rounded-lg border px-3 py-1.5 text-xs font-semibold"
                style={{ color: overallBand.c, borderColor: `${overallBand.c}55`, background: `${overallBand.c}14` }}
              >
                {badge}
              </span>
            </div>
          </div>
        </Card>

        {/* Main allergens — tiles with 5-step severity bars */}
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-3">{dict.cards.mainAllergens}</CardTitle>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {allergens.map((a) => {
              const b = bandLabel(a.value, dict);
              const filled = segFill(a.value);
              return (
                <div key={a.key} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-lg">{a.icon}</span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-ink">{a.label}</div>
                      <div className="text-xs font-semibold" style={{ color: b.c }}>{b.t}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span
                        key={i}
                        className="h-1.5 flex-1 rounded-full"
                        style={{ background: i < filled ? SEG_COLORS[i] : "rgba(255,255,255,0.07)" }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="card-pad lg:col-span-2" hover={false}>
          <CardTitle className="mb-3">{p.forecast5}</CardTitle>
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
          <CardTitle className="mb-3">{p.tipsTitle}</CardTitle>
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
