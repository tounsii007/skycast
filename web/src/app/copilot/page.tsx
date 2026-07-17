import { CopilotClient } from "@/components/copilot/CopilotClient";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

// Server component: the interactive chat lives in CopilotClient (client), so the page
// can render structured data + a crawlable intro/FAQ into the SSR HTML — the copilot
// board itself hydrates client-side and is not indexable on its own.
export default function CopilotPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="copilot" />
      <ViewBreadcrumb titleKey="page.copilotTitle" className="mb-2" />
      <PageHeading titleKey="page.copilotTitle" descKey="page.copilotDesc" className="mb-3" />
      <ViewIntro view="copilot" />
      {/* Visible data-source + freshness cue (SSR EN, the indexable surface). */}
      <FreshnessNote lang="en" className="mb-4" />
      <CopilotClient />
      <ViewFaq view="copilot" />
      <ViewExplore view="copilot" />
    </div>
  );
}
