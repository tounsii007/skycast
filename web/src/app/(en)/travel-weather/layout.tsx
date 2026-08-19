import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /travel-weather. Same builder as the localized /<lang>/travel-weather twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/travel-weather).
export const metadata: Metadata = localizedViewMetadata({
  view: "travel",
  lang: "en",
  titleKey: "page.travelTitle",
  descKey: "page.travelDesc",
  path: "/travel-weather",
  ogEyebrow: "Travel Weather",
  ogSubtitle: "Cities · beaches · ski · compare",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
