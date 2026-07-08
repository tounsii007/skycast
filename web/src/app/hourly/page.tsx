import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { HourlyTable } from "@/components/dashboard/HourlyTable";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Dedicated "hourly forecast" view. The detailed 48-hour table used to sit inline on
// the overview; it now lives here so the overview stays glanceable. The compact,
// interactive HourlyStrip leads (quick browse), the full table follows (every field
// + CSV export). Forecast context is app-wide (src/app/providers.tsx), so this route
// gets the same live forecast as the dashboard with no extra wiring.
export default function HourlyPage() {
  return (
    <DashboardGate>
      <div className="grid content-start gap-3 pb-6 sm:gap-4">
        <HourlyStrip />
        {/* Ad — between the interactive strip and the detailed table (never over
            live weather data; hidden on mobile, which shows the inline banner below). */}
        <AdBanner />
        <HourlyTable />
        <AdMobileBanner />
      </div>
    </DashboardGate>
  );
}
