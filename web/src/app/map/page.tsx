import { Suspense } from "react";
import { WeatherMapLoader } from "@/components/map/WeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function MapPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="map" />
      {/* SEO/a11y heading kept in the DOM but visually hidden: a visible block here
          would push the map down and stop the sticky map from pinning right under the
          app header, which is what let the bottom style-picker drift on scroll. The
          map itself is the page's visible title. */}
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="sr-only" />
      {/* The unified WeatherMap (maplibre-gl, WebGL) is code-split + client-only:
          see WeatherMapLoader. It merges the former radar (/map) and city (/cities)
          views — basemap style and weather overlay are orthogonal axes. The
          Suspense boundary is required because WeatherMap reads useSearchParams
          (to seed shareable ?style=&overlay=&cities= deep links). */}
      <Suspense>
        <WeatherMapLoader />
      </Suspense>
      {/* Ad — below the map + layer controls, never over them. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Crawlable intro + FAQ BELOW the map so the sticky map still pins to the top
          (a visible block above it would push it down). Still in the SSR HTML. */}
      <ViewIntro view="map" />
      <ViewFaq view="map" />
      <ViewExplore view="map" />
    </div>
  );
}
