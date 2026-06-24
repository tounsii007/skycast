"use client";

// Rich "dashboard" cards for the SEO city page — the same polished gauges, charts and copilot
// advice shown on the home dashboard, but keyed to THIS city. The forecast is seeded from the
// page's server fetch (StaleForecastProvider); a CityLocationProvider overrides only the active
// place so the air-quality / copilot / alerts cards fetch the CITY's air + warnings (not the
// visitor's geolocation) while °C/°F still follows the visitor. Mount-gated: it renders nothing
// on SSR / the first paint (so it adds no hydration-sensitive markup and the page's crawlable
// SEO content is untouched), then mounts the live cards client-side.
import { useEffect, useState } from "react";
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
import { StatsChart } from "@/components/dashboard/StatsChart";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import type { Forecast, GeoPlace } from "@/lib/types";

export function CityLiveCards({ forecast, place }: { forecast: Forecast; place: GeoPlace }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <CityLocationProvider place={place}>
      <StaleForecastProvider stale={{ forecast, ts: 0 }} retry={() => {}}>
        <div className="space-y-4">
          {/* Air-quality + UV + the core metric gauges. */}
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AirQualityCard />
            <UvCard />
            <WindCard />
            <HumidityCard />
            <PressureCard />
            <VisibilityCard />
          </div>
          {/* 48h temperature heatstrip + 24h precip bars. */}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <NextHoursTempCard />
            <NextHoursPrecipCard />
          </div>
          {/* Sunrise/sunset arc + official severe-weather warnings. */}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <SunriseSunsetCard />
            <AlertsCard />
          </div>
          {/* Outdoor-conditions score + hourly suitability + activity / allergy advice
              (showSun off — the arc above already covers sunrise/sunset). */}
          <CopilotRecommendations showSun={false} />
          {/* 15-day temperature / precip / wind statistics chart. */}
          <StatsChart />
        </div>
      </StaleForecastProvider>
    </CityLocationProvider>
  );
}
