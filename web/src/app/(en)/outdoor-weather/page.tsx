import type { Metadata } from "next";
import { OutdoorHubView, outdoorHubMetadata } from "@/components/seo/OutdoorHubView";

// Static: five links and two strings, nothing that waits on an upstream.
export const revalidate = 86400;

export const metadata: Metadata = outdoorHubMetadata("en");

export default function OutdoorHubPage() {
  return <OutdoorHubView lang="en" />;
}
