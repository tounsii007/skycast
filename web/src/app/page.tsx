import { CurrentHero } from "@/components/dashboard/CurrentHero";
import { TodayInsights } from "@/components/dashboard/TodayInsights";
import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { TenDay } from "@/components/dashboard/TenDay";
import {
  AirQualityCard,
  HumidityCard,
  PressureCard,
  SunriseSunsetCard,
  UvCard,
  VisibilityCard,
  WindCard,
} from "@/components/dashboard/Metrics";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { TravelCard } from "@/components/dashboard/TravelCard";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import { NearbyCities } from "@/components/dashboard/NearbyCities";

export default function DashboardPage() {
  return (
    <DashboardGate>
    <div className="grid content-start gap-3 pb-6 sm:gap-4">
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
      {/* Main column. Goes 2/3-wide beside the sidebar from `lg` (tablet
          landscape, when the nav rail appears) — not `xl` — so the tablet range
          fills the width instead of stretching to one tall column. */}
      <div className="grid content-start gap-3 sm:gap-4 lg:col-span-2">
        <CurrentHero />
        <TodayInsights />
        <HourlyStrip />
        {/* TenDay + the metric stack sit side-by-side on small/large screens but
            STACK at `lg`, where the main column is narrower (3-col with the nav),
            so the gauge metric cards keep a comfortable width instead of cramping.
            `items-start`: when one column is shorter (the 15-day list has fewer
            rows than the metric stack — and far fewer on the MET Norway fallback,
            which forecasts ~10 days, not 15) it sizes to its content instead of
            stretching to the taller column and showing a tall empty card tail. */}
        <div className="grid items-start gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <TenDay />
          <div className="grid content-start gap-3 sm:gap-4">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <AirQualityCard />
              <UvCard />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <WindCard />
              <HumidityCard />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <PressureCard />
              <VisibilityCard />
            </div>
            {/* A 48h temperature ribbon + a 24h rain-probability timeline fill the
                space beside the tall 15-day list with glanceable, non-redundant
                data (the dashboard had no compact hourly heatmap or precip bars). */}
            <NextHoursTempCard />
            <NextHoursPrecipCard />
          </div>
        </div>
        <StatsChart />
      </div>

      {/* Sidebar column — ordered most→least urgent: warnings, then the
          outdoor-conditions advice (score gauge + what-to-wear / health / pollen /
          activities; sunrise/sunset omitted — its own card follows), then sun
          times, then the travel ranking. */}
      <div className="grid content-start gap-3 sm:gap-4">
        <AlertsCard />
        <CopilotRecommendations showSun={false} />
        <SunriseSunsetCard />
        <TravelCard />
      </div>
    </div>
    {/* Cities nearby — full-width strip at the very bottom of the overview, like the
        SEO city page. Lazy (dynamic world-cities import); click switches the live city. */}
    <NearbyCities />
    </div>
    </DashboardGate>
  );
}
