import type { Metadata } from "next";
import { SurfSpotsHubView, surfSpotsHubMetadata } from "@/components/seo/SurfSpotsHubView";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return surfSpotsHubMetadata("en");
}

export default function SurfSpotsHubPage() {
  return <SurfSpotsHubView lang="en" />;
}
