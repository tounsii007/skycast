import type { Metadata } from "next";
import { BestTimeHubView } from "@/components/seo/BestTimeHubView";
import { bestTimeHubMetadata, bestTimeHubLd, bestTimeSeeds } from "@/lib/seo/best-time-hub";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return bestTimeHubMetadata("en");
}

export default async function BestTimeHubPage() {
  const [ld, dests] = await Promise.all([bestTimeHubLd("en"), bestTimeSeeds()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <BestTimeHubView lang="en" dests={dests} />
    </>
  );
}
