import type { Metadata } from "next";
import { BeachHubView } from "@/components/seo/BeachHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";
import { beachHubMetadata, beachHubLd, beachSeeds } from "@/lib/seo/beach-hub";
import { beachCountryLive } from "@/lib/seo/beach-country-live";

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  return beachHubMetadata("en");
}

export default async function BeachHubPage() {
  const seeds = beachSeeds();
  const { byCc, label } = await beachCountryLive(seeds, "en");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: beachHubLd("en") }} />
      <BeachHubView lang="en" places={seeds} liveByCc={byCc} liveLabel={label} live={<CollectionHubLive vertical="beach" lang={"en"} prefix={""} entries={hubEntries("beach", "en")} />} />
    </>
  );
}
