import type { Metadata } from "next";
import { NewsHubView, newsHubMetadata } from "@/components/seo/NewsHubView";

// The hub above the ~384 per-topic ranking pages. It is fully static — the list of topics is a
// compile-time constant, so nothing here waits on an upstream — and long-lived: a topic is added
// by a deploy, never at runtime.
// 30 Minuten statt eines Tages: die Seite traegt seit v1.28.10 aktuelle Messwerte, und ein
// ISR-Fenster von 24 Stunden haette gestern Abend neben heutige Ortsnamen gestellt.
export const revalidate = 1800;

export const metadata: Metadata = newsHubMetadata("en");

export default function WeatherNewsHubPage() {
  return <NewsHubView lang="en" />;
}
