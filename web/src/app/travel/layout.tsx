import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /travel. Same builder as the localized /<lang>/travel twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/travel).
export const metadata: Metadata = localizedViewMetadata({
  view: "travel",
  lang: "en",
  titleKey: "page.travelTitle",
  descKey: "page.travelDesc",
  path: "/travel",
  ogEyebrow: "Travel Weather",
  ogSubtitle: "Cities · beaches · ski · compare",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
