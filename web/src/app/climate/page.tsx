import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function ClimatePage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.climateTitle" descKey="page.climateDesc" />
      <ClimateView />
    </div>
  );
}
