"use client";

// Rich "dashboard" metric cards for the SEO city page — the same polished UV / wind-rose /
// humidity / pressure / visibility / sunrise-arc gauges + 48h temperature heatstrip + 24h
// precip bars + 15-day stats chart used on the home dashboard, fed with THIS city's
// server-fetched forecast via a seeded forecast context (StaleForecastProvider). Mount-gated:
// it renders nothing on SSR / the first paint (so it adds no hydration-sensitive markup and
// the page's crawlable SEO content is untouched), then mounts the live cards client-side —
// units follow the visitor's own °C/°F preference.
import { useEffect, useState } from "react";
import { StaleForecastProvider } from "@/lib/forecast-context";
import {
  HumidityCard,
  PressureCard,
  SunriseSunsetCard,
  UvCard,
  VisibilityCard,
  WindCard,
} from "@/components/dashboard/Metrics";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { StatsChart } from "@/components/dashboard/StatsChart";
import type { Forecast } from "@/lib/types";

export function CityLiveCards({ forecast }: { forecast: Forecast }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <StaleForecastProvider stale={{ forecast, ts: 0 }} retry={() => {}}>
      <div className="space-y-4">
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <UvCard />
          <WindCard />
          <HumidityCard />
          <PressureCard />
          <VisibilityCard />
          <SunriseSunsetCard />
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <NextHoursTempCard />
          <NextHoursPrecipCard />
        </div>
        <StatsChart />
      </div>
    </StaleForecastProvider>
  );
}
