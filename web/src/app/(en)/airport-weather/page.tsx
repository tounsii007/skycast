import type { Metadata } from "next";
import { AirportHubView, airportHubMetadata } from "@/components/seo/AirportHubView";

// Fully static: the airport dataset is a bundled JSON constant, so nothing here waits on an
// upstream and a day-long window costs nothing.
export const revalidate = 86400;

export const metadata: Metadata = airportHubMetadata("en");

export default function AirportHubPage() {
  return <AirportHubView lang="en" />;
}
