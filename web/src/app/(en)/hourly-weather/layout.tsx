import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /hourly. Uses the SAME builder as the localized /<lang>/hourly
// twins so the hreflang cluster is reciprocal: /hourly declares x-default + en + every
// natively translated /<lang>/hourly, and each localized page points back here.
export const metadata: Metadata = localizedViewMetadata({
  view: "hourly",
  lang: "en",
  titleKey: "page.hourlyTitle",
  metaTitleView: "hourly",
  descKey: "page.hourlyDesc",
  path: "/hourly-weather",
  ogEyebrow: "Hourly Forecast",
  ogSubtitle: "Temperature · rain · wind · CSV export",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
