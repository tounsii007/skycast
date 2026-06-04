import { RadarMap } from "@/components/map/RadarMap";
import { PageHeading } from "@/components/shell/PageHeading";

export default function MapPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="mb-3" />
      <RadarMap />
    </div>
  );
}
