import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /severe. Same builder as the localized /<lang>/severe twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/severe).
export const metadata: Metadata = localizedViewMetadata({
  view: "severe",
  lang: "en",
  titleKey: "page.severeTitle",
  metaTitleView: "severe",
  descKey: "page.severeDesc",
  path: "/severe-weather",
  hasChildren: true,
  ogEyebrow: "Severe Weather",
  ogSubtitle: "Storm · wind · heat · official alerts",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
