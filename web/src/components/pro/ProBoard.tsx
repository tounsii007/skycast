"use client";

import { useEffect, useState } from "react";
import { Plane, Sprout, Sun, Waves, Wind } from "lucide-react";
import { getProfessional, type ProInsights } from "@/lib/professional";
import { useLocation } from "@/lib/location-context";
import { compass, fmtSpeed } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Sparkline } from "@/components/ui/Sparkline";

const CAT_COLOR: Record<string, string> = {
  VFR: "#38e08a",
  MVFR: "#4cc9ff",
  IFR: "#ff5d6c",
  LIFR: "#b06cff",
};

export function ProBoard() {
  const { place, units } = useLocation();
  const [data, setData] = useState<ProInsights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    getProfessional(place.latitude, place.longitude, ctrl.signal)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [place.latitude, place.longitude]);

  if (loading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <GlassCard key={i} className="h-52 skeleton" sheen={false}><span /></GlassCard>
        ))}
      </div>
    );
  }

  const { solar, wind, agri, aviation, marine } = data;
  const spd = units === "imperial" ? "mph" : "km/h";

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {/* Solar */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <CardLabel>Solar production</CardLabel>
          <Sun className="size-4 text-mod" />
        </div>
        <div className="mt-3 flex items-end gap-2">
          <span className="text-4xl font-semibold text-ink">{solar.kWhPerKWp.toFixed(1)}</span>
          <span className="mb-1 text-sm text-ink-soft">kWh/kWp today</span>
        </div>
        <Sparkline values={solar.series.length ? solar.series : [0, 0]} color="#ffd24c" height={48} className="mt-2" />
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim">
          <div><div className="font-semibold text-ink-soft">{Math.round(solar.nowGHI)}</div>W/m² now</div>
          <div><div className="font-semibold text-ink-soft">{Math.round(solar.peakGHI)}</div>peak</div>
          <div><div className="font-semibold text-ink-soft">{solar.peakSunHours.toFixed(1)}</div>sun hrs</div>
        </div>
      </GlassCard>

      {/* Wind energy */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <CardLabel>Wind energy</CardLabel>
          <Wind className="size-4 text-brand" />
        </div>
        <div className="mt-3 flex items-end gap-2">
          <span className="text-4xl font-semibold text-ink">{Math.round(wind.capacityFactorNow * 100)}</span>
          <span className="mb-1 text-sm text-ink-soft">% capacity now</span>
        </div>
        <Sparkline values={wind.series.length ? wind.series : [0, 0]} color="#4cc9ff" height={48} className="mt-2" />
        <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
          <div><div className="font-semibold text-ink-soft">{fmtSpeed(wind.now100, units)} {spd}</div>120 m wind</div>
          <div><div className="font-semibold text-ink-soft">{Math.round(wind.avgCF24h * 100)}%</div>24 h avg</div>
        </div>
      </GlassCard>

      {/* Aviation */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <CardLabel>Aviation</CardLabel>
          <Plane className="size-4 text-brand" />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span
            className="rounded-2xl px-3 py-1.5 text-lg font-bold"
            style={{ background: `${CAT_COLOR[aviation.category]}1f`, color: CAT_COLOR[aviation.category] }}
          >
            {aviation.category}
          </span>
          <span className="text-xs text-ink-dim">flight category (est.)</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim">
          <div><div className="font-semibold text-ink-soft">{aviation.visibilityKm.toFixed(0)} km</div>visibility</div>
          <div><div className="font-semibold text-ink-soft">{fmtSpeed(aviation.windSpeed, units)} {compass(aviation.windDir)}</div>wind</div>
          <div><div className="font-semibold text-ink-soft">{aviation.cloudCover}%</div>cloud</div>
        </div>
      </GlassCard>

      {/* Agriculture */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <CardLabel>Agriculture</CardLabel>
          <Sprout className="size-4 text-good" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill ok={!agri.frostRisk} okText="No frost tonight" badText={`Frost risk · ${agri.minTonight.toFixed(0)}°`} />
          <Pill ok={agri.sprayOk} okText="Good spray window" badText="Poor spray window" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim">
          <div><div className="font-semibold text-ink-soft">{agri.et0Today.toFixed(1)} mm</div>ET₀ today</div>
          <div><div className="font-semibold text-ink-soft">{agri.gdd.toFixed(1)}</div>GDD (base 10)</div>
          <div><div className="font-semibold text-ink-soft">{agri.rainNext6h.toFixed(1)} mm</div>rain 6 h</div>
        </div>
      </GlassCard>

      {/* Marine */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <CardLabel>Marine</CardLabel>
          <Waves className="size-4 text-cold" />
        </div>
        {marine.available ? (
          <>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-semibold text-ink">{marine.waveHeight.toFixed(1)}</span>
              <span className="mb-1 text-sm text-ink-soft">m wave height</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
              <div><div className="font-semibold text-ink-soft">{marine.wavePeriod.toFixed(0)} s</div>period</div>
              <div><div className="font-semibold text-ink-soft">{compass(marine.waveDirection)}</div>direction</div>
            </div>
          </>
        ) : (
          <div className="grid h-32 place-items-center text-center text-sm text-ink-dim">
            <div>
              <Waves className="mx-auto mb-2 size-6 opacity-50" />
              Inland location — no marine data.
            </div>
          </div>
        )}
      </GlassCard>

      {/* Renewable summary */}
      <GlassCard strong>
        <CardLabel>Renewable outlook</CardLabel>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {summary(solar.kWhPerKWp, wind.avgCF24h)}
        </p>
        <div className="mt-3 flex gap-2">
          <div className="flex-1 rounded-2xl bg-mod/10 p-3 text-center">
            <div className="text-lg font-semibold text-mod">{solar.kWhPerKWp.toFixed(1)}</div>
            <div className="text-xs text-ink-dim">solar kWh/kWp</div>
          </div>
          <div className="flex-1 rounded-2xl bg-brand/10 p-3 text-center">
            <div className="text-lg font-semibold text-brand">{Math.round(wind.avgCF24h * 100)}%</div>
            <div className="text-xs text-ink-dim">wind capacity</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function Pill({ ok, okText, badText }: { ok: boolean; okText: string; badText: string }) {
  return (
    <span
      className="rounded-full px-3 py-1 text-xs font-medium"
      style={ok ? { background: "rgba(56,224,138,0.12)", color: "#38e08a" } : { background: "rgba(255,93,108,0.12)", color: "#ff5d6c" }}
    >
      {ok ? okText : badText}
    </span>
  );
}

function summary(solarYield: number, windCF: number): string {
  const s = solarYield >= 5 ? "strong" : solarYield >= 3 ? "moderate" : "weak";
  const w = windCF >= 0.4 ? "strong" : windCF >= 0.2 ? "moderate" : "light";
  return `Solar generation looks ${s} today and wind generation looks ${w}. ${
    solarYield >= 4 || windCF >= 0.35
      ? "Favorable conditions for renewable output."
      : "Below-average renewable yield expected."
  }`;
}
