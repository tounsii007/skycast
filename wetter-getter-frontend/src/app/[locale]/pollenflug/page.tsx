import type { Metadata } from "next";
import { Moon, Sun, Info, ArrowRight, AppWindow, Shirt, Fan, Glasses, Pill } from "lucide-react";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getAir, getForecast } from "@/lib/api";
import { getDict, type Dict } from "@/i18n/dictionaries";
import { codeToLabel } from "@/lib/weather";
import { isLocale } from "@/i18n/config";
import Link from "next/link";
import { Card, CardTitle } from "@/components/ui/Card";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Ring } from "@/components/ui/Ring";
import { ShareButton } from "@/components/ui/ShareButton";
import { SeasonRing } from "@/components/pollen/SeasonRing";
import { HistoryChart } from "@/components/pollen/HistoryChart";
import { HeroArt } from "@/components/pollen/HeroArt";
import { AdBanner, AdMobileBanner } from "@/components/ads";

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
  return Math.min(5, Math.max(1, Math.round(v)));
}

// Contiguous low/high window in the 24h pollen curve (circular, wraps midnight).
function hourWindow(hrs: number[], center: number, ok: (v: number) => boolean) {
  let start = center, end = center, len = 1;
  while (len < 24 && ok(hrs[(start + 23) % 24])) { start = (start + 23) % 24; len++; }
  while (len < 24 && ok(hrs[(end + 1) % 24])) { end = (end + 1) % 24; len++; }
  return { start, end: (end + 1) % 24 };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const sp = await searchParams;
  const days = sp.days === "7" ? 7 : 5;
  const [air, forecast] = await Promise.all([getAir(city.lat, city.lon), getForecast(city.lat, city.lon)]);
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

  const updated = new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) + (locale === "de" ? " Uhr" : "");

  // Best/worst daytime windows from today's hourly curve; typical biology
  // defaults (rural morning peak, calm evening) when the curve is flat.
  const hrs = air.pollenHours?.length === 24 ? air.pollenHours : Array(24).fill(0);
  const maxH = Math.max(...hrs), minH = Math.min(...hrs), span = maxH - minH;
  const flat = span < 0.3;
  const worstW = flat ? { start: 5, end: 10 } : hourWindow(hrs, hrs.indexOf(maxH), (v) => v >= maxH - span * 0.25);
  const bestW = flat ? { start: 18, end: 6 } : hourWindow(hrs, hrs.indexOf(minH), (v) => v <= minH + span * 0.25);
  const fmtH = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const hourSuffix = locale === "de" ? " Uhr" : "";

  const fmtMonthLong = (m: number) => new Date(Date.UTC(2026, m, 15)).toLocaleDateString(locale, { month: "long" });

  // Pollen outlook (deterministic seasonal drift from the current peak),
  // paired with the real daily weather forecast for icon/temps/condition.
  const outlook = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const v = Math.max(0, Math.min(5, maxVal + Math.sin((i + 1) * 1.3 + maxVal) * 1.1));
    const day = forecast.daily[i];
    return {
      i, d, v, day,
      band: bandLabel(v, dict),
      label: i === 0 ? dict.common.today : i === 1 ? dict.common.tomorrow : d.toLocaleDateString(locale, { weekday: "short" }),
      date: d.toLocaleDateString(locale, { day: "numeric", month: "short" }),
    };
  });

  const tips = [
    { icon: AppWindow, t: p.tipWindowT, d: p.tipWindowD },
    { icon: Shirt, t: p.tipClothesT, d: p.tipClothesD },
    { icon: Fan, t: p.tipFilterT, d: p.tipFilterD },
    { icon: Glasses, t: p.tipGlassesT, d: p.tipGlassesD },
    { icon: Pill, t: p.tipMedsT, d: p.tipMedsD },
  ];

  // 7-day history (daily maxima incl. today) with localized date labels.
  const history = air.pollenHistory?.length === 7 ? air.pollenHistory : Array(7).fill(maxVal);
  const histLabels = history.map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return i === 6 ? dict.common.today : d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  });
  const fmtRange = (a: number, b: number) => `(${a.toLocaleString(locale)}–${b.toLocaleString(locale)})`;
  const legend = [
    { c: "#22c55e", t: `${p.low} ${fmtRange(0, 2.4)}` },
    { c: "#facc15", t: `${p.moderate} ${fmtRange(2.5, 5.4)}` },
    { c: "#ef4444", t: `${p.high} ${fmtRange(5.5, 8.4)}` },
    { c: "#b91c1c", t: `${p.veryHigh} ${fmtRange(8.5, 12)}` },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.pollen, path: `/${locale}/pollenflug` }]} />
      {/* Hero — decorative pollen glow banner */}
      <div className="relative mb-4 overflow-hidden rounded-2xl border border-white/6 hero-panel p-6 shadow-glass sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-sun/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -top-6 right-44 h-24 w-24 rounded-full bg-warm/15 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-sun/5 to-transparent" />
        <HeroArt />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{dict.nav.pollen} · {city.name}</h1>
            <p className="mt-1.5 text-[15px] text-ink-muted">{dict.pages.pollenSub}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-2 rounded-full border border-white/8 bg-white/5 px-3.5 py-2 text-xs font-medium text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-good" />
              {p.lastUpdate}: {updated}
            </span>
            <ShareButton label={p.share} copiedLabel={dict.widgetsPage.copied} title={`${dict.nav.pollen} · ${city.name}`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* ── Main column ─────────────────────────────────────────────────── */}
        <div className="grid min-w-0 grid-cols-1 content-start gap-4 lg:grid-cols-[minmax(0,400px)_1fr]">
          {/* Current pollen index — big gauge + advice + badge */}
          <Card className="card-pad" hover={false}>
            <CardTitle>{p.currentIndex}<span data-tooltip={p.disclaimer} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
            <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
              <div role="img" aria-label={`${p.currentIndex}: ${overall.toLocaleString(locale)} ${p.ofTwelve} — ${overallBand.t}`}>
              <Ring value={overall} max={12} color={overallBand.c} size={176} stroke={15} glow>
                <div className="text-center">
                  <div className="text-5xl font-bold tabular-nums tracking-tight text-ink">{overall.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</div>
                  <div className="mt-1 text-[13px] text-ink-muted">{p.ofTwelve}</div>
                </div>
              </Ring>
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="text-[26px] font-bold leading-tight" style={{ color: overallBand.c }}>{overallBand.t}<span data-tooltip={advice} className="ml-2 inline-flex align-middle"><Info className="h-4 w-4 cursor-help text-ink-muted/60" /></span></div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{advice}</p>
                <span
                  className="mt-3.5 inline-block rounded-lg border px-3.5 py-2 text-[13px] font-semibold"
                  style={{ color: overallBand.c, borderColor: `${overallBand.c}66`, background: `${overallBand.c}1a`, boxShadow: `0 0 18px ${overallBand.c}22` }}
                >
                  {badge}
                </span>
              </div>
            </div>
          </Card>

          {/* Main allergens — tiles with 5-step severity bars */}
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-3">{dict.cards.mainAllergens}<span data-tooltip={dict.pages.pollenSub} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {allergens.map((a) => {
                const b = bandLabel(a.value, dict);
                const filled = segFill(a.value);
                return (
                  <div key={a.key} className="rounded-xl border border-white/6 bg-white/3 p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-good/15 bg-good/10 text-base">{a.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-tight text-ink">{a.label}</div>
                        <div className="text-xs font-semibold" style={{ color: b.c }}>{b.t}</div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex gap-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className="h-2 flex-1 rounded-full"
                          style={{ background: i < filled ? SEG_COLORS[i] : "var(--seg-off)" }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="card-pad lg:col-span-2" hover={false}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <CardTitle>{days === 7 ? p.forecast5.replace("5", "7") : p.forecast5}</CardTitle>
              <Link
                href={days === 7 ? "?" : "?days=7"}
                className="flex items-center gap-1 text-xs font-medium text-cyan hover:underline"
              >
                {days === 7 ? p.forecast5 : p.show7} <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {outlook.map((o) => (
                <div key={o.i} className={`rounded-xl border p-3 ${o.i === 0 ? "border-white/[0.14] bg-white/6" : "border-white/6 bg-white/3"}`}>
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold leading-tight text-ink">{o.label}</div>
                      <div className="text-[10px] text-ink-muted">{o.date}</div>
                    </div>
                    {o.day && <WeatherIcon code={o.day.weatherCode} className="h-8 w-8 shrink-0" />}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <span className="text-2xl font-bold leading-none tabular-nums" style={{ color: o.band.c }}>
                      {(o.v / 5 * 12).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{ color: o.band.c, background: `${o.band.c}1c` }}
                    >
                      {o.band.t}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold" style={{ color: o.band.c }}>{o.band.t}</span>
                    {o.day && (
                      <span className="text-[11px] tabular-nums text-ink-muted">
                        {Math.round(o.day.tempMax)}° / {Math.round(o.day.tempMin)}°
                      </span>
                    )}
                  </div>
                  {o.day && (
                    <div className="mt-0.5 truncate text-[10px] text-ink-muted">
                      {codeToLabel(o.day.weatherCode, locale)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Ad — after the pollen outlook grid; full-width in the grid. */}
          <AdBanner className="hidden md:block lg:col-span-2" context={{ pageType: "pollen", position: "after-outlook" }} />
          <AdMobileBanner context={{ pageType: "pollen", position: "after-outlook" }} />

          <Card id="pollen-tipps" className="card-pad lg:col-span-2" hover={false}>
            <CardTitle className="mb-3">{p.tipsTitle}<span data-tooltip={p.seasonNote} className="ml-1.5 inline-flex align-middle"><Info className="h-3.5 w-3.5 cursor-help text-ink-muted/60" /></span></CardTitle>
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
              {tips.map((t, i) => (
                <li key={i} className="flex flex-col items-center gap-2 rounded-xl border border-white/6 bg-white/3 px-3 py-4 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-good/25 bg-good/8 text-good">
                    <t.icon className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-sm font-semibold text-ink">{t.t}</span>
                  <span className="text-[11px] leading-relaxed text-ink-muted">{t.d}</span>
                </li>
              ))}
            </ul>
            <Link
              href={`/${locale}/luftqualitaet`}
              className="mt-3 flex items-center justify-center gap-1 text-sm font-medium text-cyan hover:underline"
            >
              {p.moreTips} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          {/* 7-day pollen history */}
          <Card className="card-pad lg:col-span-2" hover={false}>
            <CardTitle className="mb-2">{p.history7}</CardTitle>
            <HistoryChart values={history} labels={histLabels} locale={locale} ariaLabel={p.history7} />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
              {legend.map((l) => (
                <span key={l.c} className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.c }} />
                  {l.t}
                </span>
              ))}
            </div>
          </Card>

          <p className="text-xs text-ink-muted lg:col-span-2">{p.disclaimer}</p>
        </div>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <div className="grid min-w-0 content-start gap-4">
          {/* Pollen season calendar */}
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-2">{p.calendar}</CardTitle>
            <SeasonRing locale={locale} centerTop={p.mainSeason} centerBottom={`${fmtMonthLong(2)} – ${fmtMonthLong(6)}`} ariaLabel={`${p.calendar}: ${p.mainSeason} ${fmtMonthLong(2)} – ${fmtMonthLong(6)}`} />
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-sun/15 bg-sun/6 p-3.5">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-sun/30 bg-sun/15 text-sun">
                <Info className="h-4 w-4" />
              </span>
              <div className="text-xs leading-relaxed text-ink-muted">
                {p.seasonNote}
                <a href="#pollen-tipps" className="mt-1.5 flex items-center gap-1 font-semibold text-cyan hover:underline">
                  {dict.common.learnMore} <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </Card>

          {/* Best & worst times of day */}
          <Card className="card-pad" hover={false}>
            <CardTitle className="mb-3">{p.bestWorst}</CardTitle>
            <div className="grid gap-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-good/20 bg-good/[0.07] p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-good/15 text-good">
                  <Moon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-good">{p.bestTime}</div>
                  <div className="text-lg font-bold tabular-nums text-ink">{fmtH(bestW.start)} – {fmtH(bestW.end)}{hourSuffix}</div>
                  <div className="text-xs text-ink-muted">{p.lowLoad}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-danger/25 bg-danger/8 p-3" style={{ borderColor: "rgba(239,68,68,0.25)", background: "rgba(239,68,68,0.08)" }}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}>
                  <Sun className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold" style={{ color: "#ef4444" }}>{p.worstTime}</div>
                  <div className="text-lg font-bold tabular-nums text-ink">{fmtH(worstW.start)} – {fmtH(worstW.end)}{hourSuffix}</div>
                  <div className="text-xs text-ink-muted">{p.highLoad}</div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
