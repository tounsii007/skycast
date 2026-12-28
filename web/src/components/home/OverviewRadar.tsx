"use client";

import dynamic from "next/dynamic";
import { useForecastData } from "@/lib/forecast-context";
import { precipContext } from "@/lib/weather/precip-context";

// Keep radar UI and its city translation tables outside the dry-weather entry path.
const RadarContent = dynamic(() => import("./OverviewRadarContent").then(module => module.OverviewRadarContent));

export function OverviewRadar() {
  const { forecast } = useForecastData();
  return precipContext(forecast).show ? <RadarContent /> : null;
}
