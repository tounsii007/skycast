"use client";

// Rich "dashboard" cards for the SEO city page — the same polished gauges, charts and copilot
// advice shown on the home dashboard, but keyed to THIS city. The forecast is seeded from the
// page's server fetch (StaleForecastProvider); a CityLocationProvider overrides only the active
// place so the air-quality / copilot / alerts cards fetch the CITY's air + warnings (not the
// visitor's geolocation) while °C/°F still follows the visitor. Mount-gated: it renders nothing
// on SSR / the first paint (so it adds no hydration-sensitive markup and the page's crawlable
// SEO content is untouched), then mounts the live cards client-side.
import { useEffect, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { StaleForecastProvider } from "@/lib/forecast-context";
import { CityLocationProvider } from "@/lib/location-context";
import {
  AirQualityCard,
  HumidityCard,
  PressureCard,
  SunriseSunsetCard,
  UvCard,
  VisibilityCard,
  WindCard,
} from "@/components/dashboard/Metrics";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { NowcastCard } from "@/components/dashboard/NowcastCard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import type { Forecast, GeoPlace } from "@/lib/types";

export function CityLiveCards({ forecast, place, label }: { forecast: Forecast; place: GeoPlace; label?: string }) {
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!mounted) return null;

  // Subtle staggered entrance: each section fades + rises in after the mount gate,
  // so the rich card stack assembles elegantly instead of popping. Reduced-motion
  // collapses the variants to an instant reveal (no offset, no duration).
  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07 } } };
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  // These cards restate five values the page's SSR fact tiles already show (UV, wind, humidity,
  // pressure, visibility) — deliberately, because each adds what a single number cannot: the
  // day's wind low/high and gusts, the dew point behind the humidity, the 3h barometric
  // tendency, today's visibility range, the UV dial and its sun-protection advice. What made the
  // repeat read as a bug was that the UV card DISAGREED with the tile (see lib/weather/uv-scale);
  // with that fixed the two are a summary and its detail. Labelling the region says so to
  // assistive tech, which otherwise meets the same six metric names twice with nothing between.
  return (
    <CityLocationProvider place={place}>
      <StaleForecastProvider stale={{ forecast, ts: 0 }} retry={() => {}}>
        <motion.section aria-label={label} className="space-y-4" variants={container} initial="hidden" animate="show">
          {/* Air-quality + UV + the core metric gauges. */}
          <motion.div variants={item} className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AirQualityCard />
            <UvCard />
            <WindCard />
            <HumidityCard />
            <PressureCard />
            <VisibilityCard />
          </motion.div>
          {/* Minute nowcast — the next 2h of precip at 15-min radar resolution. */}
          <motion.div variants={item}>
            <NowcastCard />
          </motion.div>
          {/* 48h temperature heatstrip + 24h precip bars. */}
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2">
            <NextHoursTempCard />
            <NextHoursPrecipCard />
          </motion.div>
          {/* Sunrise/sunset arc + official severe-weather warnings. */}
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2">
            <SunriseSunsetCard />
            {/* When there are no active warnings this severe-weather slot becomes an
                ad (it sits beside the tall sunrise arc and is otherwise empty); falls
                back to the all-clear card when ads are off/premium. */}
            <AlertsCard adWhenClear />
          </motion.div>
          {/* Outdoor-conditions score + hourly suitability + activity / allergy advice
              (showSun off — the arc above already covers sunrise/sunset). */}
          <motion.div variants={item}>
            <CopilotRecommendations showSun={false} />
          </motion.div>
          {/* 16-day temperature / precip / wind statistics chart. */}
          <motion.div variants={item}>
            <StatsChart />
          </motion.div>
        </motion.section>
      </StaleForecastProvider>
    </CityLocationProvider>
  );
}
