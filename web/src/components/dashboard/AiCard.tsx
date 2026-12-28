"use client";

import { m as motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useAirQuality } from "@/lib/hooks";
import { summarize } from "@/lib/copilot-engine";
import { GlassCard } from "@/components/ui/GlassCard";

const SUGGESTION_KEYS = ["prompt.rain", "prompt.wear", "prompt.hike"];

export function AiCard() {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  const text = forecast && !forecast.example ? summarize({ place, forecast, air, units, lang: code }) : t("cop.analyzing");

  return (
    <GlassCard strong className="flex h-full flex-col">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-2xl bg-gradient-to-br from-accent to-brand-2 shadow-lg shadow-accent/30">
          <Sparkles className="size-4 text-white" />
        </span>
        <div>
          <div className="text-sm font-semibold text-ink">{t("cop.title")}</div>
          <div className="text-xs text-ink-dim">{t("cop.subtitle")}</div>
        </div>
      </div>

      <motion.p
        key={text}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft"
      >
        {text}
      </motion.p>

      <div className="mt-3 flex flex-col gap-1.5">
        {SUGGESTION_KEYS.map((k) => {
          const s = t(k);
          return (
            <Link
              key={k}
              href={`/copilot?q=${encodeURIComponent(s)}`}
              className="inset-surface flex items-center justify-between rounded-xl px-3 py-2 text-xs text-ink-soft transition hover:bg-veil hover:text-ink"
            >
              {s}
              <ArrowRight className="size-3.5 opacity-60 rtl:-scale-x-100" />
            </Link>
          );
        })}
      </div>

      <Link
        href={localePath("/weather-copilot", code)}
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-brand/15 px-3 py-2.5 text-sm font-medium text-brand transition hover:bg-brand/25"
      >
        {t("cop.open")} <ArrowRight className="size-4 rtl:-scale-x-100" />
      </Link>
    </GlassCard>
  );
}
