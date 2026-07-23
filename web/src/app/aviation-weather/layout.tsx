import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /aviation-weather. Same builder as the localized /<lang>/aviation-weather twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/aviation-weather).
export const metadata: Metadata = localizedViewMetadata({
  view: "aviation",
  lang: "en",
  titleKey: "page.flightTitle",
  metaTitleView: "flight",
  descKey: "page.flightDesc",
  path: "/aviation-weather",
  ogEyebrow: "Aviation Weather",
  ogSubtitle: "VFR · MVFR · IFR · LIFR · ceiling · wind",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
