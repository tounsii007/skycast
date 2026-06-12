import { CityWeatherMap } from "@/components/map/CityWeatherMap";
import { PageHeading } from "@/components/shell/PageHeading";

export default function CitiesPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.citiesTitle" descKey="page.citiesDesc" className="mb-3" />
      <CityWeatherMap />
    </div>
  );
}
