import { RadarMapLoader } from "@/components/map/RadarMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";

export default function MapPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="mb-3" />
      {/* RadarMap (maplibre-gl, WebGL) is code-split + client-only: see RadarMapLoader. */}
      <RadarMapLoader />
    </div>
  );
}
