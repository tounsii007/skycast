import { CityWeatherMapLoader } from "@/components/map/CityWeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";

export default function CitiesPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.citiesTitle" descKey="page.citiesDesc" className="mb-3" />
      {/* CityWeatherMap (maplibre-gl, WebGL) is code-split + client-only: see CityWeatherMapLoader. */}
      <CityWeatherMapLoader />
    </div>
  );
}
