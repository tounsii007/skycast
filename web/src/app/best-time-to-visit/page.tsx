import type { Metadata } from "next";
import { BestTimeHubView, bestTimeHubMetadata } from "@/components/seo/BestTimeHubView";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return bestTimeHubMetadata("en");
}

export default function BestTimeHubPage() {
  return <BestTimeHubView lang="en" />;
}
