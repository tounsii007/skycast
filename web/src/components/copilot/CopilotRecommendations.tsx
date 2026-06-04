"use client";

import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { outdoorScore, recommendations, type CopilotContext, type Recommendation } from "@/lib/copilot-engine";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Gauge } from "@/components/ui/Gauge";

export function CopilotRecommendations() {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  if (!forecast) {
    return <GlassCard className="h-[520px] skeleton" sheen={false}><span /></GlassCard>;
  }
  const ctx: CopilotContext = { place, forecast, air, units, lang: code };
  const recs = recommendations(ctx);
  const score = outdoorScore(ctx);
  const scoreColor = score >= 75 ? "#38e08a" : score >= 50 ? "#ffd24c" : "#ff5d6c";

  return (
    <div className="grid content-start gap-4">
      <GlassCard className="flex flex-col items-center">
        <CardLabel>{t("cop.outdoor")}</CardLabel>
        <div className="mt-2">
          <Gauge value={score} max={100} color={scoreColor} label={`${score}`} sublabel={t("cop.outOf100")} />
        </div>
        <p className="mt-1 text-center text-xs text-ink-dim">
          {score >= 75 ? t("cop.scoreGreat") : score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor")}
        </p>
      </GlassCard>

      <RecGroup title={t("cop.grpClothing")} recs={recs.clothing} />
      <RecGroup title={t("cop.grpActivity")} recs={recs.activity} />
      <RecGroup title={t("cop.grpHealth")} recs={recs.health} />
      <RecGroup title={t("cop.grpAllergy")} recs={recs.allergy} />
    </div>
  );
}

function RecGroup({ title, recs }: { title: string; recs: Recommendation[] }) {
  return (
    <GlassCard>
      <CardLabel>{title}</CardLabel>
      <div className="mt-3 flex flex-col gap-2">
        {recs.map((r, i) => (
          <div key={i} className="flex gap-3 rounded-2xl bg-white/[0.03] p-3">
            <span className="text-lg leading-none">{r.icon}</span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-ink">{r.title}</div>
              <div className="text-xs leading-relaxed text-ink-dim">{r.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
