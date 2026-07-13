import { CopilotClient } from "@/components/copilot/CopilotClient";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";

// Server component: the interactive chat lives in CopilotClient (client), so the page
// can render structured data + a crawlable intro/FAQ into the SSR HTML — the copilot
// board itself hydrates client-side and is not indexable on its own.
export default function CopilotPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="copilot" />
      <PageHeading titleKey="page.copilotTitle" descKey="page.copilotDesc" className="mb-3" />
      <ViewIntro view="copilot" />
      <CopilotClient />
      <ViewFaq view="copilot" />
      <ViewExplore view="copilot" />
    </div>
  );
}
