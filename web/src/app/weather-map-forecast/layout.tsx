import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the bare /16-day-forecast hub. Reciprocal hreflang cluster with the
// localized /<lang>/16-day-forecast twins. (The per-country /16-day-forecast/<cc> pages set their own
// metadata in the route's generateMetadata.)
export const metadata: Metadata = localizedViewMetadata({
  view: "outlook",
  lang: "en",
  titleKey: "page.outlookTitle",
  descKey: "page.outlookDesc",
  path: "/weather-map-forecast",
  ogEyebrow: "16-Day Outlook",
  ogSubtitle: "Highs · lows · rain chance · heatmap",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
