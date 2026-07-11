import type { Metadata } from "next";
import { BeachHubView } from "@/components/seo/BeachHubView";
import { beachHubMetadata, beachHubLd, beachSeeds } from "@/lib/seo/beach-hub";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return beachHubMetadata("en");
}

export default function BeachHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: beachHubLd("en") }} />
      <BeachHubView lang="en" places={beachSeeds()} />
    </>
  );
}
