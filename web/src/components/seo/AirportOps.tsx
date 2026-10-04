import type { ComponentType } from "react";
import { ACCENTS, tint } from "@/lib/colors";
import { apStr } from "@/lib/seo/airport-locales";
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { OpsLevel, OpsFactorKey, DelayLevel, WarnKey, WarnLevel } from "@/lib/seo/aviation-ops";
import {
  Wind, Eye, CloudLightning, CloudFog, Snowflake, Thermometer, ThermometerSnowflake, CloudDrizzle, ShieldCheck,
} from "lucide-react";

// Iteration 1 of the airport-weather modernisation: three colour-coded status panels rendered
// SERVER-SIDE (SEO-safe) with pure CSS motion — the takeoff/landing "traffic light", the delay-risk
// meter, and the animated weather-warning banners. All copy via apStr (localised, English-fallback).

type IconT = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

// One label + icon per hazard, shared by the operability factors and the warning banners.
const HAZ: Record<OpsFactorKey | WarnKey, { key: string; Icon: IconT }> = {
  gusts: { key: "hazGusts", Icon: Wind },
  wind: { key: "hazWind", Icon: Wind },
  visibility: { key: "hazVisibility", Icon: Eye },
  thunderstorm: { key: "hazThunderstorm", Icon: CloudLightning },
  fog: { key: "hazFog", Icon: CloudFog },
  snow: { key: "hazSnow", Icon: Snowflake },
  freezing: { key: "hazFreezing", Icon: CloudDrizzle },
  heat: { key: "hazHeat", Icon: Thermometer },
  cold: { key: "hazCold", Icon: ThermometerSnowflake },
  ice: { key: "hazIce", Icon: Snowflake },
};

const OPS_COLOR = [ACCENTS.good, ACCENTS.warn, ACCENTS.bad] as const;
const OPS_LABEL = ["opsGood", "opsLimited", "opsCritical"] as const;
const DELAY_COLOR = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;
const DELAY_LABEL = ["delayVeryLow", "delayLow", "delayMedium", "delayHigh"] as const;

export function AirportOps({
  lang, ops, delay, warnings,
}: {
  lang: PageLang;
  ops: { level: OpsLevel; reasons: OpsFactorKey[] };
  delay: { level: DelayLevel } | null;
  warnings: Array<{ key: WarnKey; level: WarnLevel }>;
}) {
  const s = (k: string, v?: Record<string, string | number>) => apStr(lang, k, v);
  const opsColor = OPS_COLOR[ops.level];

  return (
    <>
      {/* ── Takeoff / landing operability — a traffic light + the limiting factors ── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="airport-ops-title">
        <h2 id="airport-ops-title" className="text-sm font-semibold text-ink">{s("opsTitle")}</h2>
        <div className="mt-4 flex items-center gap-5">
          {/* Real 3-lamp traffic light; only the active level's lamp is lit (glowing). */}
          <div className="flex shrink-0 flex-col gap-1.5 rounded-2xl bg-black/25 p-2 ring-1 ring-white/10" aria-hidden="true">
            {[2, 1, 0].map((lvl) => {
              const on = ops.level === lvl;
              const col = OPS_COLOR[lvl];
              return (
                <span
                  key={lvl}
                  className="size-5 rounded-full transition"
                  style={{
                    background: on ? col : tint(col, 8),
                    boxShadow: on ? `0 0 12px 2px ${col}, inset 0 0 4px rgba(255,255,255,0.5)` : "none",
                    opacity: on ? 1 : 0.35,
                  }}
                />
              );
            })}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-ink-dim">{s("flightCategory")}</div>
            <div className="text-2xl font-bold tracking-tight" style={{ color: opsColor }}>{s(OPS_LABEL[ops.level])}</div>
            {ops.reasons.length > 0 ? (
              <div className="mt-2">
                <div className="text-[11px] font-medium text-ink-dim">{s("opsLimitedBy")}</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {ops.reasons.map((r) => {
                    const { key, Icon } = HAZ[r];
                    return (
                      <span key={r} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{ background: tint(opsColor, 13), color: opsColor }}>
                        <Icon className="size-3.5" aria-hidden="true" />{s(key)}
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-ink-soft">{s("opsClear")}</p>
            )}
          </div>
        </div>
      </section>

      {/* ── Weather-delay risk — a 4-segment meter for passengers ──
           Only where there ARE passengers. On an air base the badge above already says
           "no scheduled passenger service"; a delay meter three centimetres below it
           contradicts that in the same breath. ── */}
      {delay ? (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-ops-delay-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="airport-ops-delay-title" className="text-sm font-semibold text-ink">{s("delayTitle")}</h2>
            <span className="text-sm font-semibold" style={{ color: DELAY_COLOR[delay.level] }}>{s(DELAY_LABEL[delay.level])}</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-dim">{s("delayCaption")}</p>
          <div className="mt-3 flex gap-1.5" role="img" aria-label={s(DELAY_LABEL[delay.level])}>
            {[0, 1, 2, 3].map((seg) => (
              <span
                key={seg}
                className="h-2.5 flex-1 rounded-full transition"
                style={{
                  background: seg <= delay.level ? DELAY_COLOR[delay.level] : "var(--color-veil-strong)",
                  boxShadow: seg <= delay.level ? `0 0 8px -1px ${DELAY_COLOR[delay.level]}` : "none",
                }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-ink-dim">
            <span>{s("delayVeryLow")}</span>
            <span>{s("delayHigh")}</span>
          </div>
        </section>
      ) : null}

      {/* ── Weather warnings — animated banners; severe ones pulse ── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="airport-ops-warn-title">
        <h2 id="airport-ops-warn-title" className="text-sm font-semibold text-ink">{s("warnTitle")}</h2>
        {warnings.length === 0 ? (
          <div className="mt-3 inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm"
            style={{ background: tint(ACCENTS.good, 10), color: ACCENTS.good }}>
            <ShieldCheck className="size-4" aria-hidden="true" />{s("warnNone")}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {warnings.map(({ key, level }) => {
              const { key: labelKey, Icon } = HAZ[key];
              const col = level === 2 ? ACCENTS.bad : ACCENTS.warn;
              return (
                <div
                  key={key}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 ring-1 ${level === 2 ? "weathervio-alarm" : ""}`}
                  style={{ background: tint(col, 12), color: col, boxShadow: `inset 0 0 0 1px ${tint(col, 25)}` }}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold">{s(labelKey)}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
