import type { Metadata } from "next";
import { SkiHubView } from "@/components/seo/SkiHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";
import { skiHubMetadata, skiHubLd, skiResortSeeds } from "@/lib/seo/ski-hub";

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  return skiHubMetadata("en");
}

export default async function SkiHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: skiHubLd("en") }} />
      <SkiHubView lang="en" resorts={skiResortSeeds()} live={<CollectionHubLive vertical="ski" lang={"en"} prefix={""} entries={hubEntries("ski", "en")} />} />
    </>
  );
}
