import type { Metadata } from "next";
import { WeatherRecordsHub, weatherRecordsHubMetadata } from "@/components/seo/WeatherRecordsHub";

// Index / distributor for the /weather-records/<country> leaves — the target of the PRO_NAV
// "records" entry. English (x-default) route; the localized copy lives at /<lang>/weather-records.
// 30 Minuten statt eines Tages: die Seite traegt seit v1.28.10 aktuelle Messwerte, und ein
// ISR-Fenster von 24 Stunden haette gestern Abend neben heutige Ortsnamen gestellt.
export const revalidate = 1800;

export const metadata: Metadata = weatherRecordsHubMetadata("en");

export default function WeatherRecordsHubPage() {
  return <WeatherRecordsHub lang="en" />;
}
