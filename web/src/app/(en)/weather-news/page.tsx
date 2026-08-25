import type { Metadata } from "next";
import { NewsHubView, newsHubMetadata } from "@/components/seo/NewsHubView";

// The hub above the ~384 per-topic ranking pages. It is fully static — the list of topics is a
// compile-time constant, so nothing here waits on an upstream — and long-lived: a topic is added
// by a deploy, never at runtime.
export const revalidate = 86400;

export const metadata: Metadata = newsHubMetadata("en");

export default function WeatherNewsHubPage() {
  return <NewsHubView lang="en" />;
}
