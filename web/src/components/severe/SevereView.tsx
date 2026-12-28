"use client";

import { Notice } from "@/components/ui/Notice";
import { Suspense, useMemo, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { m as motion, useReducedMotion } from "framer-motion";
import { CloudRain, Droplets, Flame, Navigation, ShieldCheck, Snowflake, UmbrellaOff, Wind, Zap } from "lucide-react";
import { CityLocationProvider, useLocation } from "@/lib/location-context";
import { readWarningLocation } from "@/lib/warning-location";
import { PageHeading } from "@/components/shell/PageHeading";
import { useLocale } from "@/lib/i18n";
import { pluralFrom } from "@/lib/plural";
import { wideRange } from "@/lib/i18n-punctuation";
import { useRetryCountdown, useSevere } from "@/lib/hooks";
import { useOfficialWarnings } from "@/lib/use-official-warnings";
import { WarningStatus } from "@/components/weather/WarningStatus";
import type { WarningResult } from "@/lib/warnings";
import { severityColor as alertSeverityColor } from "@/lib/alerts";
import {
  CONVECTIVE_TIERS,
  hazardTier,
  rainCategory,
  type ConvectiveTier,
  type HazardKey,
  severeWindow,
  type Severe,
} from "@/lib/severe";
import { compass, fmtNum, fmtSpeed, speedUnit } from "@/lib/units";
import type { UnitSystem } from "@/lib/types";
import { ACCENTS, tint } from "@/lib/colors";
import { svgCoord } from "@/lib/svg-coord";
import { cn } from "@/lib/cn";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { IconTile } from "@/components/ui/IconTile";
import { Gauge } from "@/components/ui/Gauge";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { dtf } from "@/lib/intl-cache";
import { CountUp } from "@/components/ui/CountUp";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";


type T = (k: string) => string;

/** A 0-100 severity score → a calm→extreme colour. */
function sevColor(score: number): string {
  if (score < 15) return ACCENTS.good;
  if (score < 40) return ACCENTS.mod;
  if (score < 70) return ACCENTS.warn;
  return ACCENTS.bad;
}

const TIER_COLOR: Record<ConvectiveTier, string> = {
  none: ACCENTS.good,
  marginal: ACCENTS.teal,
  slight: ACCENTS.mod,
  enhanced: ACCENTS.warn,
  moderate: ACCENTS.bad,
  high: ACCENTS.extreme,
};

const HAZARD_ICON: Record<HazardKey, typeof Wind> = {
  wind: Wind,
  hail: CloudRain,
  flood: Droplets,
  lightning: Zap,
  heat: Flame,
  cold: Snowflake,
};

const n0 = (v: number, tag: string) => fmtNum(Math.round(v) + 0, tag);

/** Boenspitze: die Schwellen der Windgefahr dieser Ansicht (Beaufort 8 / 10 / 12 in km/h). */
function gustColor(kmh: number): string {
  if (kmh >= 118) return ACCENTS.bad;
  if (kmh >= 89) return ACCENTS.warn;
  if (kmh >= 62) return ACCENTS.mod;
  return ACCENTS.info;
}

/** Nullgradgrenze als Hagelmass: je tiefer, desto eher kommt Hagel unten an. Ueber 4 km
 *  schmilzt er auf dem Weg meist weg, unter 3 km wird es ernst (gaengige Faustwerte der
 *  Hagelvorhersage). */
function hailColor(m: number): string {
  if (m < 3000) return ACCENTS.warn;
  if (m < 4000) return ACCENTS.mod;
  return ACCENTS.info;
}

/** Hoehe in der Einheit des Lesers: Meter oder Fuss. */
function fmtAlt(m: number, units: UnitSystem, tag: string): string {
  return units === "imperial" ? `${fmtNum(Math.round(m * 3.28084), tag)} ft` : `${fmtNum(Math.round(m), tag)} m`;
}

const MM_TO_IN = 0.0393701;
/** Rain-rate string in the user's unit system: mm/h (metric) or in/h (imperial).
 *  The category thresholds in severe.ts stay in mm — only the DISPLAY converts. */
function fmtRate(mmh: number, units: UnitSystem, tag: string): string {
  if (units === "imperial") {
    const v = Math.round(mmh * MM_TO_IN * 100) / 100;
    return `${fmtNum(v, tag, { maximumFractionDigits: 2 })} in/h`;
  }
  return `${fmtNum(Math.round(mmh * 10) / 10, tag, { maximumFractionDigits: 1 })} mm/h`;
}
/** Storm/steering speed in the user's unit system: km/h (metric) or mph (imperial). */
function fmtWind(kmh: number, units: UnitSystem, tag: string): string {
  return `${fmtSpeed(kmh, units, tag)} ${speedUnit(units, tag)}`;
}

const capeNorm = (cape: number) => Math.min(100, (cape / 3500) * 100);

type SevereViewProps = { lang?: string; children?: ReactNode };

export function SevereView({ lang, children }: SevereViewProps) {
  return (
    <Suspense fallback={<>
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" lang={lang} />
      <div id="local-warnings" className="scroll-mt-24"><Skeleton className="h-44 rounded-3xl glass" /></div>
      {children}
    </>}>
      <SevereLocation lang={lang}>{children}</SevereLocation>
    </Suspense>
  );
}

function SevereLocation({ lang, children }: SevereViewProps) {
  const params = useSearchParams();
  const override = useMemo(() => params && readWarningLocation(params), [params]);
  const content = <>
    <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" lang={lang} withPlace />
    <SevereDetails>{children}</SevereDetails>
  </>;
  return override ? <CityLocationProvider place={override}>{content}</CityLocationProvider> : content;
}

function SevereDetails({ children }: SevereViewProps) {
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const { data: sv, loading, error, retry, staleTs, retryAt } = useSevere(place.latitude, place.longitude);
  const retryInSeconds = useRetryCountdown(error ? retryAt : undefined);

  const warningResult = useOfficialWarnings(place, code);
  const warningPanel = <section id="local-warnings" className="scroll-mt-24" data-local-warnings aria-label={t("sev.warnings")}><Warnings result={warningResult} lang={code} onRetry={warningResult.retry} t={t} tag={tag} /></section>;

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-5">
        {warningPanel}{children}
        <Skeleton className="h-44 rounded-3xl glass" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-56 rounded-3xl glass lg:col-span-2" />
          <Skeleton className="h-56 rounded-3xl glass" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-3xl glass" />
          ))}
        </div>
        <Skeleton className="h-24 rounded-3xl glass" />
        <Skeleton className="h-28 rounded-3xl glass" />
      </div>
    );
  }
  if (error || !sv) return <div className="space-y-4">{warningPanel}{children}<ErrorState onRetry={retry} retrying={loading} retryInSeconds={retryInSeconds} examplePlace={place} /></div>;

  // Dieselbe Schwelle, die das Konvektionsband darueber zeigt oder weglaesst: verlaesst in den
  // naechsten zwoelf Stunden keine Stunde das unterste CAPE-Band, gibt es kein Gewitter - und
  // damit auch keine Zugbahn. Der Steuerungswind allein reicht als Bedingung nicht.
  const zugbahnZeigen = sv.storm.speedKmh > 0 && sv.capeSeries.some((c) => hazardTier(capeNorm(c)) > 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      {staleTs != null && (
        <div className="flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      {warningPanel}{children}
      <ConvectiveOutlook sv={sv} t={t} tag={tag} units={units} />

      {/* ZUGBAHN NUR, WENN ES ETWAS ZU ZIEHEN GIBT.
          Die Bedingung war `speedKmh > 0` — und die ist praktisch immer wahr, denn die Zahl
          kommt aus dem Steuerungswind in 500 hPa (rund 5,5 km Hoehe), der so gut wie nie still
          steht. Am 27.09.2026 stand deshalb "Zugbahn 45 km/h" ueber einem Ort mit 3 km/h
          Bodenwind und CAPE 0. Die 45 km/h sind nicht falsch gerechnet — Hoehenwind IST um ein
          Vielfaches staerker als Bodenwind — aber eine Zugbahn ohne Konvektion ist eine Aussage
          ueber ein Gewitter, das es nicht gibt, und daneben gelesen wirkt sie wie ein
          Widerspruch.

          Geprueft wird jetzt dasselbe wie beim Konvektionsband darueber (`capeWorthShowing`):
          verlaesst in den naechsten zwoelf Stunden keine Stunde das unterste Band, gibt es
          keinen Sturm, dessen Bahn man zeichnen koennte. Der Nowcast nimmt dann die volle
          Zeile — wie bisher schon bei Windstille. */}
      <div className={cn("grid grid-cols-1 gap-4", zugbahnZeigen && "lg:grid-cols-3")}>
        <PrecipNowcast sv={sv} t={t} tag={tag} units={units} wide={!zugbahnZeigen} />
        {zugbahnZeigen && <StormMotion sv={sv} t={t} tag={tag} units={units} />}
      </div>

      <HazardMatrix sv={sv} t={t} tag={tag} />

      <SeverityTimeline sv={sv} t={t} tag={tag} />


      <Notice tone="warn">{t("sev.disclaimer")}</Notice>
    </div>
  );
}

/* --------------------------- convective outlook hero ----------------------- */

const CHIP_VARIANT = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] } },
} as const;

const PILL = "tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold";

function ConvectiveOutlook({ sv, t, tag, units }: { sv: Severe; t: T; tag: string; units: UnitSystem }) {
  const reduce = useReducedMotion();
  const o = sv.outlook;
  const color = TIER_COLOR[o.tier];
  const driverText = o.drivers
    .map((d) => (d === "shear" ? t("sev.driverShear") : d === "lowTrigger" ? t("sev.driverLowTrigger") : t("sev.driverPulse")))
    .join(" · ");
  // The 12-h CAPE ribbon only earns its row when at least one hour leaves the "none" band — twelve
  // identical green cells (the usual picture outside a convective day) say nothing the gauge doesn't.
  const capeWorthShowing = sv.capeSeries.some((c) => hazardTier(capeNorm(c)) > 0);
  return (
    <GlassCard edge="spotlight" edgeColor={color}>
      <CardLabel>{t("sev.outlook")}</CardLabel>
      <div className="mt-2 grid grid-cols-1 items-center gap-4 sm:grid-cols-[150px_1fr]">
        <div className="mx-auto sm:mx-0">
          <Gauge value={o.score} max={100} color={color} size={140} label={n0(o.score, tag)} labelNode={<CountUp value={o.score} format={(v) => n0(v, tag)} />} sublabel={t(`sev.tier.${o.tier}`)} name={t("sev.outlook")} tip={{ label: t("sev.outlook"), value: `${n0(o.score, tag)} · ${t(`sev.tier.${o.tier}`)}`, sub: `CAPE ${n0(o.capePeak, tag)} J/kg${sv.shearKnown ? ` · ${t("sev.shear")} ${n0(o.shearMs, tag)} m/s` : ""}`, accent: color }} />
        </div>
        <div className="min-w-0">
          {/* SPC-style categorical ladder. */}
          <SeverityScale active={o.tierIdx} t={t} />
          <motion.div
            className="mt-4 flex flex-wrap items-center gap-2"
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.08, delayChildren: 0.1 } } }}
          >
            <motion.span className={cn(PILL, "font-medium text-ink-soft")} style={{ background: tint(ACCENTS.info, 10), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 22)}` }} variants={CHIP_VARIANT}>
              <Zap className="size-3.5" style={{ color: ACCENTS.info }} aria-hidden="true" />
              CAPE <span className="font-semibold text-ink">{n0(o.capePeak, tag)}</span> J/kg
            </motion.span>
            {/* Shear only where the 500 hPa level exists — an "n/a" chip is not information. */}
            {sv.shearKnown && (
              <motion.span className={cn(PILL, "font-medium text-ink-soft")} style={{ background: tint(ACCENTS.info, 10), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 22)}` }} variants={CHIP_VARIANT}>
                <Wind className="size-3.5" style={{ color: ACCENTS.info }} aria-hidden="true" />
                {t("sev.shear")} <span className="font-semibold text-ink">{n0(o.shearMs, tag)}</span> m/s
              </motion.span>
            )}
            {driverText && (
              <motion.span className={PILL} style={{ color, background: tint(color, 12), boxShadow: `inset 0 0 0 1px ${tint(color, 28)}` }} variants={CHIP_VARIANT}>
                {driverText}
              </motion.span>
            )}
            {/* Drei Groessen, die der Brief seit jeher mitbringt und die nirgends standen -
                dabei sind es genau die Zutaten, nach denen man eine Gewitterlage beurteilt:
                (lightningNow bleibt bewusst draussen: der Rohwert des Blitzpotenzials ist
                eine Modellgroesse in J/kg, die niemand einordnen kann - "Blitze 1 J/kg" sagt
                weniger als nichts. Die Gefahren-Matrix zeigt ihn normiert als Punktwert.)
                * Boenspitze der naechsten 48 h - die Zahl hinter der Windgefahr.
                * Nullgradgrenze: je tiefer sie liegt, desto eher ueberlebt Hagel den Weg nach
                  unten. Ueber 4 km schmilzt er meist weg, darunter wird es ernst. */}
            {sv.gustMaxKmh > 0 && (
              <motion.span className={cn(PILL, "font-medium text-ink-soft")} style={{ background: tint(gustColor(sv.gustMaxKmh), 10), boxShadow: `inset 0 0 0 1px ${tint(gustColor(sv.gustMaxKmh), 22)}` }} variants={CHIP_VARIANT}>
                <Wind className="size-3.5" style={{ color: gustColor(sv.gustMaxKmh) }} aria-hidden="true" />
                {t("wind.gusts")} <span className="font-semibold text-ink">{fmtWind(sv.gustMaxKmh, units, tag)}</span>
              </motion.span>
            )}
            {sv.freezingLevelM > 0 && (
              <motion.span className={cn(PILL, "font-medium text-ink-soft")} style={{ background: tint(hailColor(sv.freezingLevelM), 10), boxShadow: `inset 0 0 0 1px ${tint(hailColor(sv.freezingLevelM), 22)}` }} variants={CHIP_VARIANT}>
                <Snowflake className="size-3.5" style={{ color: hailColor(sv.freezingLevelM) }} aria-hidden="true" />
                {t("fw.freezingLevel")} <span className="font-semibold text-ink">{fmtAlt(sv.freezingLevelM, units, tag)}</span>
              </motion.span>
            )}
          </motion.div>
        </div>
      </div>
      {capeWorthShowing && (
        <div className="mt-4 border-t border-veil-strong pt-3">
          <div className="mb-1.5 text-[11px] font-medium text-ink-dim">CAPE · 12 h</div>
          <HeatStrip
            values={sv.capeSeries}
            colorFor={(v) => sevColor(capeNorm(v))}
            times={sv.capeTimes.map((x) => x.slice(11, 16))}
            height={28}
            tickEvery={3}
            tickLabel={(i) => sv.capeTimes[i]?.slice(11, 16) ?? ""}
            formatValue={(v) => `${n0(v, tag)} J/kg`}
            tip={(i) => {
              const cape = sv.capeSeries[i];
              const norm = capeNorm(cape);
              return {
                label: sv.capeTimes[i]?.slice(11, 16),
                value: `${n0(cape, tag)} J/kg`,
                sub: [t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")][hazardTier(norm)],
                accent: sevColor(norm),
              };
            }}
            ariaLabel="CAPE · 12 h"
          />
          <p className="sr-only">
            {(() => {
              const pk = sv.capeSeries.reduce((b, v, i, a) => (v > a[b] ? i : b), 0);
              return `CAPE: ${t("chart.peak")} ${n0(sv.capeSeries[pk], tag)} J/kg ${sv.capeTimes[pk]?.slice(11, 16) ?? ""}`;
            })()}
          </p>
        </div>
      )}
    </GlassCard>
  );
}

/** The 6-tier SPC ladder; the active tier is filled + labelled. */
function SeverityScale({ active, t }: { active: number; t: T }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex gap-1" role="img" aria-label={`${t(`sev.tier.${CONVECTIVE_TIERS[active]}`)}`}>
      {CONVECTIVE_TIERS.map((tier, i) => {
        const on = i <= active;
        return (
          <div key={tier} className="min-w-0 flex-1">
            <div className="h-2 overflow-hidden rounded-full" style={{ background: tint(TIER_COLOR[tier], 16) }}>
              {/* The active ladder fills in left-to-right with a short stagger. */}
              <motion.div
                className="h-full origin-left rounded-full"
                style={{ background: TIER_COLOR[tier] }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: on ? 1 : 0 }}
                transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>
            {/* Kein truncate: sechs Stufen teilen sich auf einem 320-px-Schirm 288 px, also 48 je
                Stufe - "Sehr hoch" braucht 55 und stand als "Sehr hoc…" da (gemessen 24.09.2026).
                Die Stufe, in der man gerade steht, ist die eine Auskunft dieser Leiter; sie darf
                umbrechen. */}
            <div className={cn("mt-1.5 hyphens-auto break-words text-center text-[10px] font-medium leading-tight transition", i === active ? "font-semibold text-ink" : "text-ink-dim")}>
              {t(`sev.tier.${tier}`)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ precip nowcast ----------------------------- */

const rateColor = (v: number) => (v < 2.5 ? ACCENTS.info : v < 10 ? ACCENTS.warn : ACCENTS.bad);

function PrecipNowcast({ sv, t, tag, units, wide }: { sv: Severe; t: T; tag: string; units: UnitSystem; wide: boolean }) {
  const reduce = useReducedMotion();
  const nc = sv.nowcast;
  const rates = nc.ratesMmH;
  const n = rates.length;
  const hhmm = (i: number) => sv.nowcastTimes[i]?.slice(11, 16) ?? "";
  const headline =
    nc.rainingNow && nc.stopsInMin != null
      ? pluralFrom(tag, nc.stopsInMin, t("sev.rainStopsIn"), (n) => fmtNum(n, tag))
      : nc.rainingNow
        ? t("sev.rainNow")
        : nc.startsInMin != null
          ? pluralFrom(tag, nc.startsInMin, t("sev.rainStartsIn"), (n) => fmtNum(n, tag))
          : // Dry now but it rained in the observed window → say so, instead of a
            // misleading "no rain" that ignores the shower that just passed.
            nc.stoppedMinAgo != null
            ? pluralFrom(tag, nc.stoppedMinAgo, t("sev.rainStoppedAgo"), (n) => fmtNum(n, tag))
            : t("sev.noRain");
  const catColor = nc.category === "violent" ? ACCENTS.extreme : nc.category === "heavy" ? ACCENTS.bad : nc.category === "moderate" ? ACCENTS.warn : nc.category === "light" ? ACCENTS.info : ACCENTS.good;
  // A window without a single wet step gets a statement, not an empty chart of flat stubs.
  const anyRain = rates.some((r) => r > 0);
  const maxR = Math.max(1, ...rates);
  const tickEvery = Math.max(2, Math.round(n / 4));
  const nowPct = n > 0 ? (nc.nowIndex / n) * 100 : 0;
  const showNow = nc.nowIndex > 0 && nc.nowIndex < n;
  return (
    <GlassCard edge="ring" className={cn("flex flex-col", !wide && "lg:col-span-2")}>
      <CardLabel>{t("sev.nowcast")}</CardLabel>
      {!anyRain ? (
        <div className="mt-3 flex flex-1 items-center gap-3 rounded-2xl px-4 py-4" style={{ background: tint(ACCENTS.good, 10), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.good, 26)}` }}>
          <IconTile icon={UmbrellaOff} color={ACCENTS.good} size="lg" />
          <div className="min-w-0">
            <div className="text-base font-semibold" style={{ color: ACCENTS.good }}>{headline}</div>
            {n > 1 && <div className="tnum mt-0.5 text-[11px] text-ink-dim" dir="ltr">{wideRange(hhmm(0), hhmm(n - 1), tag)}</div>}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <CloudRain className="size-5 shrink-0" style={{ color: catColor }} aria-hidden="true" />
            <motion.div
              key={headline}
              className="text-lg font-semibold text-ink"
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {headline}
            </motion.div>
            {nc.peakRateMmH > 0 && (
              <span className={PILL} style={{ color: catColor, background: tint(catColor, 12), boxShadow: `inset 0 0 0 1px ${tint(catColor, 28)}` }}>
                {t(`sev.rain.${nc.category}`)} · <span dir="ltr">{fmtRate(nc.peakRateMmH, units, tag)}</span>
              </span>
            )}
          </div>
          {/* Observed past (solid) → NOW divider → forecast future (muted), so a shower that already
              passed is visible and clearly separated from the forecast half. */}
          <ScrubOverlay
            className="mt-4"
            ariaLabel={t("sev.nowcast")}
            cols={rates.map((r, i) => {
              const cat = rainCategory(r);
              const accent = r > 0 ? rateColor(r) : "#94a8d6";
              return {
                xPct: ((i + 0.5) / n) * 100,
                accent,
                content: {
                  label: `${hhmm(i)}${i < nc.nowIndex ? ` · ${t("lbl.recent")}` : ""}`,
                  value: fmtRate(r, units, tag),
                  sub: cat === "none" ? t("sev.noRain") : t(`sev.rain.${cat}`),
                  accent,
                },
              };
            })}
          >
            <div dir="ltr">
              <div className="relative h-5">
                {showNow && (
                  <span className="absolute -translate-x-1/2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide" style={{ left: `${nowPct}%`, color: ACCENTS.info, background: tint(ACCENTS.info, 14), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 30)}` }}>
                    {t("lbl.now")}
                  </span>
                )}
              </div>
              <div className="relative mt-1 flex h-24 gap-1">
                {rates.map((r, i) => {
                  const future = i >= nc.nowIndex;
                  const h = r > 0 ? Math.max(10, (r / maxR) * 100) : 0;
                  const c = rateColor(r);
                  return (
                    <div key={i} className="flex flex-1 justify-center">
                      <div className="relative h-full w-full max-w-6 overflow-hidden rounded-full" style={{ background: tint(ACCENTS.info, future ? 6 : 10) }}>
                        {h > 0 && <div className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${h}%`, background: `linear-gradient(to top, ${c}, ${tint(c, 55)})`, opacity: future ? 0.6 : 1 }} />}
                      </div>
                    </div>
                  );
                })}
                {showNow && <div className="pointer-events-none absolute -top-1 bottom-0 border-l-2 border-dashed" style={{ left: `${nowPct}%`, borderColor: tint(ACCENTS.info, 55) }} aria-hidden="true" />}
              </div>
              <div className="mt-2 flex gap-1">
                {rates.map((_, i) => (
                  <span key={i} className="tnum min-w-0 flex-1 whitespace-nowrap text-center text-[10px] font-medium text-ink-soft">{i % tickEvery === 0 ? hhmm(i) : ""}</span>
                ))}
              </div>
            </div>
          </ScrubOverlay>
        </>
      )}
    </GlassCard>
  );
}

/* ------------------------------- storm motion ------------------------------ */

/** Only rendered with a real steering wind — a calm one has no direction to draw (see SevereView). */
function StormMotion({ sv, t, tag, units }: { sv: Severe; t: T; tag: string; units: UnitSystem }) {
  const reduce = useReducedMotion();
  const { bearingDeg, speedKmh } = sv.storm;
  const C = 60;
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: svgCoord(C + r * Math.sin(a)), y: svgCoord(C - r * Math.cos(a)) };
  };
  return (
    <GlassCard edge="aurora" edgeColor={ACCENTS.info} className="flex flex-col">
      <CardLabel>{t("sev.stormMotion")}</CardLabel>
      <div className="mt-3 flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <svg viewBox="0 0 120 120" width={128} height={128} role="img" aria-label={`${t("sev.stormMotion")}: ${compass(bearingDeg, tag)} ${Math.round(bearingDeg)}° · ${fmtWind(speedKmh, units, tag)}`}>
          <defs>
            <radialGradient id="stormDial" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={ACCENTS.info} stopOpacity="0.16" />
              <stop offset="100%" stopColor={ACCENTS.info} stopOpacity="0.02" />
            </radialGradient>
          </defs>
          <circle cx={C} cy={C} r={54} fill="url(#stormDial)" stroke="var(--color-border)" strokeWidth={1} />
          {Array.from({ length: 12 }, (_, k) => k * 30).map((a) => {
            const p1 = pt(a, a % 90 === 0 ? 45 : 49);
            const p2 = pt(a, 54);
            return <line key={a} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--color-border-strong)" strokeWidth={a % 90 === 0 ? 1.5 : 1} />;
          })}
          {[0, 90, 180, 270].map((a) => {
            const p = pt(a, 36);
            return (
              <text key={a} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={9} fontWeight={600} fill="currentColor" className="text-ink-dim">
                {compass(a, tag)}
              </text>
            );
          })}
          <motion.g
            initial={false}
            animate={{ rotate: bearingDeg }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformBox: "view-box", transformOrigin: "center" }}
          >
            <motion.line x1={C} y1={86} x2={C} y2={30} stroke={ACCENTS.info} strokeWidth={3} strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
            <motion.path d="M60,22 l-7,12 l14,0 z" fill={ACCENTS.info} style={{ transformOrigin: "60px 28px" }} initial={reduce ? false : { opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 0.5, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} />
          </motion.g>
          <circle cx={C} cy={C} r={4} fill={ACCENTS.info} />
        </svg>
        <div className="text-center sm:text-start">
          <div className="tnum text-3xl font-semibold leading-none text-ink" dir="ltr">
            {fmtSpeed(speedKmh, units, tag)} <span className="text-sm font-medium text-ink-dim">{speedUnit(units, tag)}</span>
          </div>
          <div className="tnum mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ color: ACCENTS.info, background: tint(ACCENTS.info, 12), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 28)}` }}>
            <Navigation className="size-3" style={{ transform: `rotate(${bearingDeg - 45}deg)` }} aria-hidden="true" />
            {compass(bearingDeg, tag)} · {n0(bearingDeg, tag)}°
          </div>
          <div className="mt-1.5 text-[11px] text-ink-dim">{t("sev.estimated")}</div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ------------------------------ hazard matrix ------------------------------ */

function HazardMatrix({ sv, t, tag }: { sv: Severe; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const tierLabel = (s: number) => [t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")][hazardTier(s)];
  // Only hazards with a value HERE get a gauge. A 0 means "no risk", n/a means this place has no
  // data for it (lightning needs a lightning-potential field most regions lack) — a gauge reading
  // "0" or "n/a" says neither. Zero-risk hazards collapse into one "none" tile that fills the rest
  // of the last tile row; n/a ones are dropped.
  const active = sv.hazards.filter((h) => h.score != null && h.score > 0);
  const quiet = sv.hazards.filter((h) => h.score === 0);
  if (active.length === 0 && quiet.length === 0) return null;
  return (
    // EINE Karte mit Ueberschrift, die Gefahren als Unterkacheln darin (22.09.2026) — wie "Heute"
    // auf Uebersicht und Wetterseite. Vorher stand die Ueberschrift frei auf dem Hintergrund und
    // jede Gefahr war eine eigene Glaskarte, die sich beim Zeigen hob und bei hohem Wert einen
    // umlaufenden Farbrand trug.
    <GlassCard>
      <CardLabel as="h2">{t("sev.hazards")}</CardLabel>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {active.map((h, i) => {
            const Icon = HAZARD_ICON[h.key];
            const score = h.score ?? 0;
            const color = sevColor(score);
            const hot = score >= 70;
            return (
              <motion.div
                key={h.key}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : i * 0.05, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                className="h-full"
              >
                <div className="metric-tile h-full px-3 py-3">
                  <div className="relative flex items-center gap-1.5">
                    <Icon className="size-3.5 shrink-0" style={{ color }} aria-hidden="true" />
                    <span className="truncate text-[11px] font-medium text-ink-dim">{t(`sev.haz.${h.key}`)}</span>
                  </div>
                  <div className="mt-2 grid place-items-center">
                    <Gauge value={score} max={100} color={color} size={76} thickness={7} label={n0(score, tag)} labelNode={<CountUp value={score} format={(v) => n0(v, tag)} />} name={t(`sev.haz.${h.key}`)} tip={{ label: t(`sev.haz.${h.key}`), value: `${n0(score, tag)} / 100`, sub: tierLabel(score), accent: color }} />
                  </div>
                  <div className="mt-1.5 flex justify-center">
                    <motion.span
                      className="truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{ color, background: tint(color, 14) }}
                      animate={hot && !reduce ? { opacity: [1, 0.5, 1] } : undefined}
                      transition={hot && !reduce ? { repeat: Infinity, duration: 1.8, ease: "easeInOut" } : undefined}
                    >
                      {tierLabel(score)}
                    </motion.span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        {quiet.length > 0 && (
          <div className={cn("metric-tile h-full px-3 py-3", QUIET_SPAN_BASE[active.length % 2], QUIET_SPAN_SM[active.length % 3], QUIET_SPAN_LG[active.length % 6])}>
            <div className="relative flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 shrink-0" style={{ color: ACCENTS.good }} aria-hidden="true" />
              <span className="truncate text-[11px] font-medium text-ink-dim">{t("sev.lvlNone")}</span>
            </div>
            <div className="relative mt-3 flex flex-wrap gap-2">
              {quiet.map((h) => {
                const Icon = HAZARD_ICON[h.key];
                return (
                  <span key={h.key} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-soft" style={{ background: tint(ACCENTS.good, 9), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.good, 22)}` }}>
                    <Icon className="size-3.5" style={{ color: ACCENTS.good }} aria-hidden="true" />
                    {t(`sev.haz.${h.key}`)}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/** Column span of the zero-risk tile = what is left of the last tile row (indexed by active % cols;
 *  0 → the full row). Literal class names so Tailwind generates them. */
const QUIET_SPAN_BASE = ["col-span-2", "col-span-1"];
const QUIET_SPAN_SM = ["sm:col-span-3", "sm:col-span-2", "sm:col-span-1"];
const QUIET_SPAN_LG = ["lg:col-span-6", "lg:col-span-5", "lg:col-span-4", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"];

/* ----------------------------- severity timeline --------------------------- */

function SeverityTimeline({ sv, t, tag }: { sv: Severe; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const hours = sv.timeline;
  const labels = hours.map((h) => h.time.slice(11, 16));
  const lvl = [t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")];
  // Mark when severity peaks so the worst window jumps out of the strip.
  const peakIdx = hours.reduce((best, h, i, arr) => (h.composite > arr[best].composite ? i : best), 0);
  const peak = hours[peakIdx]?.composite ?? 0;
  // 48 calm hours are one statement, already made by the hazard line above — no strip of green.
  if (hours.length === 0 || hazardTier(peak) === 0) return null;
  const peakColor = sevColor(peak);
  const peakDay = dtf(tag, { weekday: "short" }).format(new Date(hours[peakIdx].time));
  const leading = hours[peakIdx].leading;
  // Die Spitze allein beantwortet nicht, ob man um 15 Uhr noch losfahren kann. Das Fenster tut es.
  const win = severeWindow(hours, 2);
  const dayOf = (i: number) => dtf(tag, { weekday: "short" }).format(new Date(hours[i].time));
  return (
    <GlassCard edge="breathe">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardLabel>{t("sev.timeline")}</CardLabel>
        <span className={PILL} style={{ color: peakColor, background: tint(peakColor, 12), boxShadow: `inset 0 0 0 1px ${tint(peakColor, 28)}` }}>
          <span className="size-1.5 rounded-full" style={{ background: peakColor }} aria-hidden="true" />
          {lvl[hazardTier(peak)]} · {peakDay} {labels[peakIdx]}
          {leading ? ` · ${t(`sev.haz.${leading}`)}` : ""}
        </span>
      </div>
      <div className="relative mt-4">
        <HeatStrip
          values={hours.map((h) => h.composite)}
          colorFor={sevColor}
          times={labels}
          height={34}
          tickEvery={Math.max(1, Math.ceil(hours.length / 8))}
          tickLabel={(i) => labels[i]}
          formatValue={(v) => n0(v, tag)}
          tip={(i) => ({
            label: labels[i],
            value: `${n0(hours[i].composite, tag)} · ${lvl[hazardTier(hours[i].composite)]}`,
            sub: hours[i].leading ? t(`sev.haz.${hours[i].leading}`) : undefined,
            accent: sevColor(hours[i].composite),
          })}
          ariaLabel={t("sev.timeline")}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 z-10 size-2 -translate-x-1/2 rounded-full"
          style={{ left: `${((peakIdx + 0.5) / hours.length) * 100}%`, background: peakColor, boxShadow: `0 0 8px ${peakColor}` }}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: reduce ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      {win && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className={PILL} style={{ color: sevColor(win.peak), background: tint(sevColor(win.peak), 12), boxShadow: `inset 0 0 0 1px ${tint(sevColor(win.peak), 28)}` }}>
            {lvl[2]}
            {" · "}
            {win.from === win.to
              ? `${dayOf(win.from)} ${labels[win.from]}`
              : wideRange(`${dayOf(win.from)} ${labels[win.from]}`, `${dayOf(win.to)} ${labels[win.to]}`, tag)}
          </span>
        </div>
      )}
      {/* Die Leiste ist eine Farbfolge mit einem aria-label. Als Satz: wann es losgeht, wann
          es am schlimmsten ist und was es treibt. Achtundvierzig Stunden einzeln vorzulesen
          hilft niemandem. */}
      <p className="sr-only">
        {`${t("sev.timeline")}: ${lvl[hazardTier(peak)]} ${peakDay} ${labels[peakIdx]}${leading ? `, ${t(`sev.haz.${leading}`)}` : ""}.`}
        {win
          ? ` ${lvl[2]} ${win.from === win.to ? `${dayOf(win.from)} ${labels[win.from]}` : wideRange(`${dayOf(win.from)} ${labels[win.from]}`, `${dayOf(win.to)} ${labels[win.to]}`, tag)}.`
          : ""}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-soft">
        {[0, 15, 40, 70].map((s, k) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: sevColor(s) }} aria-hidden="true" />
            {lvl[k]}
          </span>
        ))}
      </div>
    </GlassCard>
  );
}

/* -------------------------------- warnings --------------------------------- */

function Warnings({ result, lang, onRetry, t, tag }: { result: WarningResult; lang: string; onRetry: () => void; t: T; tag: string }) {
  const { warnings } = result;
  const reduce = useReducedMotion();
  return (
    <GlassCard edge="ring">
      <div className="flex items-center justify-between">
        <CardLabel>{t("sev.warnings")}</CardLabel>
        {warnings.length > 0 && (
          <motion.span
            className="tnum rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{ background: tint(ACCENTS.bad, 13), color: ACCENTS.bad }}
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
          >
            {fmtNum(warnings.length, tag)}
          </motion.span>
        )}
      </div>
      <WarningStatus {...result} lang={lang} onRetry={onRetry} />
      {warnings.length === 0 && result.status === "ok" ? (
        <div className="mt-3 flex items-center gap-3">
          <IconTile icon={ShieldCheck} color={ACCENTS.good} size="md" />
          <p className="text-sm font-medium text-ink-soft">{t("sev.noWarnings")}</p>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-2" aria-live="polite">
          {warnings.map((w, i) => (
            <motion.div
              key={w.id}
              className="metric-tile flex items-start gap-3 p-3"
              style={{ borderInlineStart: `3px solid ${alertSeverityColor[w.severity]}` }}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: reduce ? 0 : i * 0.06, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-30 blur-2xl" style={{ background: alertSeverityColor[w.severity] }} />
              <span className="relative text-lg" aria-hidden="true">{w.icon}</span>
              <div className="relative min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{w.title}</span>
                  {/* `??` griff nur bei null/undefined — seit die selbst berechneten
                      Meldungen einen LEEREN Herkunftsnamen tragen (statt der internen
                      Kennung "weathervio-backend") waere daraus ein leeres Abzeichen
                      geworden. Truthiness statt Nullish, und 10 px statt 9. */}
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: tint(alertSeverityColor[w.severity], 13), color: alertSeverityColor[w.severity] }}>
                    {w.source || t("sev.derived")}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-ink-soft">{w.detail}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
