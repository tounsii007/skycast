import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { SITE_NAME } from "@/lib/site";

// English x-default for the bare /16-day-forecast hub. Reciprocal hreflang cluster with the
// localized /<lang>/16-day-forecast twins. (The per-country /16-day-forecast/<cc> pages set their own
// metadata in the route's generateMetadata.)
const hub = localizedViewMetadata({
  view: "outlook",
  lang: "en",
  titleKey: "page.outlookTitle",
  descKey: "page.outlookDesc",
  path: "/weather-map-forecast",
  ogEyebrow: "Weather Forecast Map",
  ogSubtitle: "Temperature · rain · wind · 3-day forecast",
});

export const metadata: Metadata = {
  ...hub,
  // A plain STRING title in a layout resolves against the root template for this segment but
  // leaves children with no template at all — which is why the 221 country pages shipped as
  // "Germany 16-Day Weather Outlook", 30 characters, with no brand and half of Google's window
  // unused. Re-declaring the template here restores the suffix for every child segment.
  title: { default: String(hub.title ?? ""), template: `%s — ${SITE_NAME}` },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
