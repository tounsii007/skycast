import type { Metadata } from "next";
import { BeachHubView } from "@/components/seo/BeachHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";
import { beachHubMetadata, beachHubLd, beachSeeds } from "@/lib/seo/beach-hub";

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  return beachHubMetadata("en");
}

export default async function BeachHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: beachHubLd("en") }} />
      <BeachHubView lang="en" places={beachSeeds()} live={<CollectionHubLive vertical="beach" lang={"en"} prefix={""} entries={hubEntries("beach", "en")} />} />
    </>
  );
}
