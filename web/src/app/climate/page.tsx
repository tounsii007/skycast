import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";

export default function ClimatePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="climate" />
      <ViewBreadcrumb titleKey="page.climateTitle" className="mb-2" />
      <PageHeading titleKey="page.climateTitle" descKey="page.climateDesc" />
      <ViewIntro view="climate" />
      <ClimateView />
      <ViewFaq view="climate" />
      <ViewExplore view="climate" />
    </div>
  );
}
