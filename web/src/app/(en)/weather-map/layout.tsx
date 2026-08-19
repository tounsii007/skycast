import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /weather-map. Same builder as the localized /<lang>/weather-map twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/weather-map).
export const metadata: Metadata = localizedViewMetadata({
  view: "map",
  lang: "en",
  titleKey: "page.mapTitle",
  descKey: "page.mapDesc",
  path: "/weather-map",
  ogEyebrow: "Weather Map",
  ogSubtitle: "Precipitation · wind · temperature · cloud",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
