import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the bare /outlook hub. Reciprocal hreflang cluster with the
// localized /<lang>/outlook twins. (The per-country /outlook/<cc> pages set their own
// metadata in the route's generateMetadata.)
export const metadata: Metadata = localizedViewMetadata({
  view: "outlook",
  lang: "en",
  titleKey: "page.outlookTitle",
  descKey: "page.outlookDesc",
  path: "/outlook",
  ogEyebrow: "16-Day Outlook",
  ogSubtitle: "Highs · lows · rain chance · heatmap",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
