import type { Metadata } from "next";
import { WeatherRecordsHub, weatherRecordsHubMetadata } from "@/components/seo/WeatherRecordsHub";

// Index / distributor for the /weather-records/<country> leaves — the target of the PRO_NAV
// "records" entry. English (x-default) route; the localized copy lives at /<lang>/weather-records.
export const revalidate = 3600;

export const metadata: Metadata = weatherRecordsHubMetadata("en");

export default function WeatherRecordsHubPage() {
  return <WeatherRecordsHub lang="en" />;
}
