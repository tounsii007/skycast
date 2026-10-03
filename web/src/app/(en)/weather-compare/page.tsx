import type { Metadata } from "next";
import { compareHubMetadata, compareHubLd } from "@/lib/seo/compare-hub";
import { CompareHubView } from "@/components/seo/CompareHubView";
import { CompareHubFeatured } from "@/components/seo/CompareHubFeatured";
import { ViewHubLive } from "@/components/seo/ViewHubLive";

export const revalidate = 1800;

// English (x-default) hub. The localized copy lives at /<lang>/weather-compare (app/(intl)/[lang]);
// metadata + JSON-LD come from the shared compare-hub module.
export function generateMetadata(): Metadata {
  return compareHubMetadata("en");
}

export default async function CompareHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: compareHubLd("en") }} />
      <CompareHubView featured={<CompareHubFeatured lang="en" />} />
      <ViewHubLive view="compare" lang="en" />
    </>
  );
}
