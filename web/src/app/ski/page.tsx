import type { Metadata } from "next";
import { SkiHubView } from "@/components/seo/SkiHubView";
import { skiHubMetadata, skiHubLd, skiResortSeeds } from "@/lib/seo/ski-hub";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return skiHubMetadata("en");
}

export default function SkiHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: skiHubLd("en") }} />
      <SkiHubView lang="en" resorts={skiResortSeeds()} />
    </>
  );
}
