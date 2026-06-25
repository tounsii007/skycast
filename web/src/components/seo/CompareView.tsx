"use client";

// Client view for /compare/<a>-vs-<b>. The server resolves the pair + briefs and emits
// English JSON-LD for SEO; this renders the side-by-side comparison in the APP language
// (useLocale) — labels, verdict, table and FAQ — with unit-aware values. SSR (default
// 'en') matches the JSON-LD for Googlebot; the user sees their language.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, CloudSun, Crown, Droplets, SunMedium, Thermometer, ThermometerSun, Umbrella, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { fmtNum, fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { ACCENTS, METRIC } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { CityPicker } from "@/components/seo/CityPicker";
import { Flag } from "@/components/ui/Flag";
import type { GeoPlace } from "@/lib/types";

export interface CompareSide {
  name: string;
  countryCode: string;
  country: string;
  path: string;
  temp: number;
  apparent: number;
  tempMax: number;
  tempMin: number;
  code: number;
  precip: number;
  wind: number;
  humidity: number;
  uv: number;
  score: number;
}

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const scoreColorOf = (s: number) => (s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad);

type Better = "a" | "b" | "none";

export function CompareView({ a, b }: { a: CompareSide; b: CompareSide }) {
  const { t, code, tag } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const router = useRouter();
  // Rebuild the canonical /compare/<a>-vs-<b> route from two city names (English
  // names → slug tokens, the same tokens resolveCityLoose() parses server-side), so
  // swapping a city or the two sides updates the URL + re-renders the comparison.
  // Country-scoped token (<countrySlug>_<citySlug>) so same-name cities resolve to
  // the right one (Marburg DE vs Marburg AU); falls back to the bare city slug.
  const tok = (name: string, cc: string) => {
    const city = slugify(name);
    const cs = countrySlugFromCode(cc);
    return cs && city ? `${cs}_${city}` : city;
  };
  const go = (an: string, acc: string, bn: string, bcc: string) =>
    router.push(`/compare/${tok(an, acc)}-vs-${tok(bn, bcc)}`);
  const spd = units === "imperial" ? "mph" : "km/h";
  const aName = localizedCity(a.name, code);
  const bName = localizedCity(b.name, code);

  const cmp = (x: number, y: number): Better => (Math.abs(x - y) < 0.5 ? "none" : x < y ? "a" : "b"); // lower is better (rain/wind)
  const tmp = (n: number) => fmtTemp(n, units, true, tag);
  // `va/vb` (raw) + `lo/hi` (a sensible fixed scale per metric) drive a head-to-head
  // bar; `color` is the metric's category accent. Rows without va/vb (condition)
  // render no bar.
  type Row = { icon: LucideIcon; label: string; a: string; b: string; better: Better; aHot?: boolean; bHot?: boolean; va?: number; vb?: number; lo?: number; hi?: number; color?: string };
  const rows: Row[] = [
    { icon: Thermometer, label: t("cmp.temperature"), a: tmp(a.temp), b: tmp(b.temp), better: "none", aHot: a.temp >= 33, bHot: b.temp >= 33, va: a.temp, vb: b.temp, lo: -15, hi: 45, color: METRIC.temp },
    { icon: ThermometerSun, label: t("cmp.feelsLike"), a: tmp(a.apparent), b: tmp(b.apparent), better: "none", aHot: a.apparent >= 33, bHot: b.apparent >= 33, va: a.apparent, vb: b.apparent, lo: -15, hi: 45, color: METRIC.temp },
    { icon: Thermometer, label: t("cmp.highLow"), a: `${tmp(a.tempMax)} / ${tmp(a.tempMin)}`, b: `${tmp(b.tempMax)} / ${tmp(b.tempMin)}`, better: "none", aHot: a.tempMax >= 33, bHot: b.tempMax >= 33, va: a.tempMax, vb: b.tempMax, lo: -15, hi: 45, color: METRIC.temp },
    { icon: CloudSun, label: t("cmp.condition"), a: localizedCondition(a.code, code), b: localizedCondition(b.code, code), better: "none" },
    { icon: Umbrella, label: t("cmp.rain"), a: `${fmtNum(round(a.precip), tag)}%`, b: `${fmtNum(round(b.precip), tag)}%`, better: cmp(a.precip, b.precip), va: a.precip, vb: b.precip, lo: 0, hi: 100, color: METRIC.precip },
    { icon: Wind, label: t("m.wind"), a: `${fmtSpeed(a.wind, units, tag)} ${spd}`, b: `${fmtSpeed(b.wind, units, tag)} ${spd}`, better: cmp(a.wind, b.wind), va: a.wind, vb: b.wind, lo: 0, hi: 50, color: METRIC.wind },
    { icon: Droplets, label: t("m.humidity"), a: `${fmtNum(round(a.humidity), tag)}%`, b: `${fmtNum(round(b.humidity), tag)}%`, better: "none", va: a.humidity, vb: b.humidity, lo: 0, hi: 100, color: METRIC.humidity },
    { icon: SunMedium, label: t("m.uvIndex"), a: fmtNum(round(a.uv), tag), b: fmtNum(round(b.uv), tag), better: "none", va: a.uv, vb: b.uv, lo: 0, hi: 11, color: METRIC.uv },
  ];

  const tie = Math.abs(a.score - b.score) < 4;
  const winner = tie ? null : a.score > b.score ? a : b;
  const verdict = winner
    ? interp(t("cmp.verdict"), { winner: localizedCity(winner.name, code), sw: fmtNum(Math.max(a.score, b.score), tag), sl: fmtNum(Math.min(a.score, b.score), tag) })
    : interp(t("cmp.tie"), { a: aName, b: bName, sa: fmtNum(a.score, tag), sb: fmtNum(b.score, tag) });
  const summary = `${interp(t("cmp.summary"), { a: aName, b: bName })} ${verdict}`;

  const faqs = [
    { q: interp(t("cmp.faqQ1"), { a: aName, b: bName }), a: verdict },
    { q: interp(t("cmp.faqQ2"), { a: aName, b: bName }), a: interp(t("cmp.faqA2"), { a: aName, b: bName, ta: tmp(a.temp), tb: tmp(b.temp) }) },
  ];

  const head = (side: CompareSide, label: string, isWinner: boolean, onPick: (p: GeoPlace) => void) => {
    const col = scoreColorOf(side.score);
    return (
      <div
        className={`relative flex-1 rounded-2xl p-4 text-center transition ${isWinner ? "ring-1 ring-white/20" : ""}`}
        style={{ background: isWinner ? `${col}14` : undefined }}
      >
        {/* Winner gets a soft accent hairline across the top + a gold crown badge. */}
        {isWinner && (
          <>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${col}, transparent)` }} aria-hidden="true" />
            <span className="absolute -top-2.5 left-1/2 grid size-5 -translate-x-1/2 place-items-center rounded-full bg-[#f5c451] shadow-[0_0_12px_#f5c45199]" aria-hidden="true">
              <Crown className="size-3 text-[#3a2a05]" />
            </span>
          </>
        )}
        {/* City name (with flag) is an inline picker — tap to search + swap in any city worldwide. */}
        <CityPicker label={label} flagCode={side.countryCode} onSelect={onPick} />
        <Link href={side.path} className="mt-0.5 block text-[11px] text-ink-dim transition hover:text-ink-soft">{localizedCountry(side.countryCode, code, side.country)}</Link>
        {/* Comfort score as a radial gauge — the same ring language as the overview,
            Travel and air-quality pages. Two heads = a head-to-head of rings. */}
        <div className="mt-2 grid place-items-center">
          <span className="relative grid place-items-center">
            <RingGauge value={side.score} max={100} color={col} size={72} />
            <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{fmtNum(side.score, tag)}</span>
          </span>
          <span className="mt-1 text-[10px] text-ink-dim">/100</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{aName} vs {bName}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{interp(t("cmp.title"), { a: aName, b: bName })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <div className="flex items-stretch gap-2 rounded-3xl glass p-3 sm:gap-3">
        {head(a, aName, winner === a, (p) => go(p.name, p.countryCode, b.name, b.countryCode))}
        {/* Swap the two sides — keeps both cities, flips which is left/right. */}
        <button
          type="button"
          onClick={() => go(b.name, b.countryCode, a.name, a.countryCode)}
          aria-label={`${aName} ⇄ ${bName}`}
          className="group grid size-9 shrink-0 cursor-pointer select-none place-items-center self-center rounded-full bg-white/5 text-ink-dim outline-none transition hover:bg-white/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/60 active:scale-90"
        >
          <ArrowLeftRight className="size-4 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
        </button>
        {head(b, bName, winner === b, (p) => go(a.name, a.countryCode, p.name, p.countryCode))}
      </div>

      <section className="rounded-3xl glass p-4 sm:p-5" aria-label={interp(t("cmp.title"), { a: aName, b: bName })}>
        {/* Column orientation: which flag is the left value vs the right value. */}
        <div className="mb-2 flex items-center gap-2.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">
          <span className="flex-1">{t("cmp.metric")}</span>
          <span className="inline-flex items-center gap-1.5"><Flag code={a.countryCode} className="text-sm" /><span className="hidden text-ink-soft sm:inline">{aName}</span></span>
          <span className="opacity-40">·</span>
          <span className="inline-flex items-center gap-1.5"><Flag code={b.countryCode} className="text-sm" /><span className="hidden text-ink-soft sm:inline">{bName}</span></span>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {rows.map((r, i) => {
            const span = r.hi != null && r.lo != null ? r.hi - r.lo : 1;
            const frac = (v: number) => Math.max(0.03, Math.min(1, (v - (r.lo ?? 0)) / (span || 1)));
            const hasBar = r.va != null && r.vb != null;
            const valCls = (hot?: boolean, win?: boolean) => `${hasBar ? "w-[4.25rem] shrink-0" : "flex-1 min-w-0 truncate"} text-sm tnum ${hot ? "skycast-alarm font-semibold" : win ? "font-semibold" : "text-ink-soft"}`;
            const valColor = (hot?: boolean, win?: boolean) => (hot ? ACCENTS.bad : win ? ACCENTS.good : undefined);
            return (
              <motion.div
                key={r.label}
                className="py-2.5"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ delay: reduce ? 0 : Math.min(i * 0.04, 0.32), duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="mb-1.5 flex items-center gap-2 px-1 text-[11px] uppercase tracking-wide text-ink-dim">
                  <r.icon className="size-3.5 shrink-0 text-ink-dim/80" aria-hidden="true" />
                  {r.label}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className={`${valCls(r.aHot, r.better === "a")} text-right`} style={valColor(r.aHot, r.better === "a") ? { color: valColor(r.aHot, r.better === "a") } : undefined}>{r.a}</span>
                  {hasBar ? (
                    <span className="relative h-2 flex-1 rounded-full bg-white/[0.05]" aria-hidden="true">
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" />
                      {/* Bars grow out from the centre when the row scrolls into view. The
                          side with the HIGHER value gets the full, glowing colour; the
                          lower side is muted — so the difference reads at a glance. */}
                      <motion.span
                        className="absolute right-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-l-full"
                        style={{ background: r.color, opacity: r.va! >= r.vb! ? 1 : 0.3, boxShadow: r.va! > r.vb! ? `0 0 8px ${r.color}aa` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.va!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                      <motion.span
                        className="absolute left-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-r-full"
                        style={{ background: r.color, opacity: r.vb! >= r.va! ? 1 : 0.3, boxShadow: r.vb! > r.va! ? `0 0 8px ${r.color}aa` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.vb!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                    </span>
                  ) : (
                    <span className="shrink-0 px-2 text-[10px] uppercase tracking-wide text-ink-dim/60">vs</span>
                  )}
                  <span className={valCls(r.bHot, r.better === "b")} style={valColor(r.bHot, r.better === "b") ? { color: valColor(r.bHot, r.better === "b") } : undefined}>{r.b}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
      <p className="text-[11px] text-ink-dim">{t("cmp.scoreNote")}</p>

      <section className="rounded-3xl glass p-5" aria-label="FAQ">
        <div className="divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
