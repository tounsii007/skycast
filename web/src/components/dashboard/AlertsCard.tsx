"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { pluralFrom } from "@/lib/plural";
import { fmtNum } from "@/lib/units";
import { useAirQuality } from "@/lib/hooks";
import { deriveAlerts, severityColor, type WeatherAlert } from "@/lib/alerts";
import { fetchOfficialWarnings } from "@/lib/warnings";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

export function AlertsCard() {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code, tag } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  // Real official government warnings (NWS for the US, Meteoalarm for Europe),
  // merged ahead of the locally-derived advisories.
  const [official, setOfficial] = useState<WeatherAlert[]>([]);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchOfficialWarnings(place, ctrl.signal)
      .then(setOfficial)
      .catch(() => setOfficial([]));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.id]);

  if (!forecast) {
    return <Skeleton className="h-[200px] rounded-3xl glass" />;
  }
  const alerts = [...official, ...deriveAlerts(forecast, air, code, units)];

  if (alerts.length === 0) {
    return (
      <GlassCard className="flex h-full flex-col">
        <CardLabel>{t("sec.severe")}</CardLabel>
        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-good/12">
            <ShieldCheck className="size-6 text-good" />
          </span>
          <div className="mt-3 text-sm font-medium text-ink">{t("sec.allClear")}</div>
          <div className="mt-0.5 text-xs text-ink-dim">{t("lbl.noAlerts")} {place.name}</div>
        </div>
      </GlassCard>
    );
  }

  const top = alerts[0];
  return (
    <GlassCard
      className="flex h-full flex-col"
      style={{ borderColor: `${severityColor[top.severity]}55` } as React.CSSProperties}
    >
      <div className="flex items-center justify-between">
        <CardLabel>{t("sec.severe")}</CardLabel>
        <span
          className="eyebrow rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{ background: `${severityColor[top.severity]}22`, color: severityColor[top.severity] }}
        >
          {/* Pluralized "N active alert(s)" badge. `lbl.activeAlerts` carries the
              CLDR plural forms (one|other, plus few/many/two/zero where the
              language needs them); pluralFrom() selects the grammatical category
              from the raw count, then renders {n} in the locale's native digits. */}
          {pluralFrom(tag, alerts.length, t("lbl.activeAlerts"), (n) => fmtNum(n, tag))}
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {alerts.slice(0, 3).map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl p-3"
            style={{ background: `${severityColor[a.severity]}12` }}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">{a.icon}</span>
              <span className="text-sm font-semibold" style={{ color: severityColor[a.severity] }}>
                {a.title}
              </span>
              {a.source && (
                <span className="eyebrow ms-auto shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-ink-dim">
                  {a.source}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">{a.detail}</p>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
