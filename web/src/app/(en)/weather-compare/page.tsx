import type { Metadata } from "next";
import { compareHubMetadata, compareHubLd } from "@/lib/seo/compare-hub";
import { CompareHubView } from "@/components/seo/CompareHubView";

export const revalidate = 86400;

// English (x-default) hub. The localized copy lives at /<lang>/weather-compare (app/(intl)/[lang]);
// metadata + JSON-LD come from the shared compare-hub module.
export function generateMetadata(): Metadata {
  return compareHubMetadata("en");
}

export default function CompareHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: compareHubLd("en") }} />
      <CompareHubView />
    </>
  );
}
