import { Suspense } from "react";
import { WeatherMapLoader } from "@/components/map/WeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";

export default function MapPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="mb-3" />
      {/* The unified WeatherMap (maplibre-gl, WebGL) is code-split + client-only:
          see WeatherMapLoader. It merges the former radar (/map) and city (/cities)
          views — basemap style and weather overlay are orthogonal axes. The
          Suspense boundary is required because WeatherMap reads useSearchParams
          (to seed shareable ?style=&overlay=&cities= deep links). */}
      <Suspense>
        <WeatherMapLoader />
      </Suspense>
    </div>
  );
}
