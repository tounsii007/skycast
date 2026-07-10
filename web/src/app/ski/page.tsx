import type { Metadata } from "next";
import { SkiHubView, skiHubMetadata } from "@/components/seo/SkiHubView";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return skiHubMetadata("en");
}

export default function SkiHubPage() {
  return <SkiHubView lang="en" />;
}
