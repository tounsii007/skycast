import type { Metadata } from "next";
import { SurfSpotsHubView, surfSpotsHubMetadata } from "@/components/seo/SurfSpotsHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  return surfSpotsHubMetadata("en");
}

export default async function SurfSpotsHubPage() {
  return (
    <>
      <SurfSpotsHubView lang="en" live={<CollectionHubLive vertical="surf" lang={"en"} prefix={""} entries={hubEntries("surf", "en")} />} />
    </>
  );
}
