import { CurrentHero } from "@/components/dashboard/CurrentHero";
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
import { StatsChart } from "@/components/dashboard/StatsChart";
import { TravelCard } from "@/components/dashboard/TravelCard";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";

export default function DashboardPage() {
  return (
    <DashboardGate>
    <div className="grid gap-3 pb-6 sm:gap-4 xl:grid-cols-3">
      {/* Main column */}
      <div className="grid content-start gap-3 sm:gap-4 xl:col-span-2">
        <CurrentHero />
        <HourlyStrip />
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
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
    </DashboardGate>
  );
}
