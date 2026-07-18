import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /aviation. Same builder as the localized /<lang>/aviation twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/aviation).
export const metadata: Metadata = localizedViewMetadata({
  view: "aviation",
  lang: "en",
  titleKey: "page.flightTitle",
  descKey: "page.flightDesc",
  path: "/aviation",
  ogEyebrow: "Aviation Weather",
  ogSubtitle: "VFR · MVFR · IFR · LIFR · ceiling · wind",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
