import { OutlookView } from "@/components/outlook/OutlookView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";

/**
 * Country outlook with a shareable URL. The optional catch-all serves:
 *   /outlook                 → resolves the saved/detected country (client-side
 *                              redirect to the canonical URL below)
 *   /outlook/<cc>            → that country, today
 *   /outlook/<cc>/<day>      → that country + day (today | tomorrow | in-2-days)
 * e.g. /outlook/tn/tomorrow. OutlookView validates the params and drives all
 * country/day changes through the router so links and back/forward just work.
 */
export default async function OutlookPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  return (
    <div className="pb-6">
      <ViewJsonLd view="outlook" />
      <ViewBreadcrumb titleKey="page.outlookTitle" className="mb-2" />
      <PageHeading titleKey="page.outlookTitle" descKey="page.outlookDesc" className="mb-3" />
      <ViewIntro view="outlook" />
      <OutlookView routeCc={slug?.[0]} routeDay={slug?.[1]} />
      {/* Ad — below the country outlook heatmap + day cards, never over the map. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="outlook" />
      <ViewExplore view="outlook" />
    </div>
  );
}
