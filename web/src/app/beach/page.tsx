import type { Metadata } from "next";
import { BeachHubView, beachHubMetadata } from "@/components/seo/BeachHubView";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return beachHubMetadata("en");
}

export default function BeachHubPage() {
  return <BeachHubView lang="en" />;
}
