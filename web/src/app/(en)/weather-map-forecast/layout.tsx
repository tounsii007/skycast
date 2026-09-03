import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the bare /16-day-forecast hub. Reciprocal hreflang cluster with the
// localized /<lang>/16-day-forecast twins. (The per-country /16-day-forecast/<cc> pages set their own
// metadata in the route's generateMetadata.)
const hub = localizedViewMetadata({
  view: "outlook",
  lang: "en",
  titleKey: "page.outlookTitle",
  descKey: "page.outlookDesc",
  path: "/weather-map-forecast",
  hasChildren: true,
  ogEyebrow: "Weather Forecast Map",
  ogSubtitle: "Temperature · rain · wind · 3-day forecast",
});

export const metadata: Metadata = hub;

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
