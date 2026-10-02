import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /flood-risk HUB. Same builder as the localized /<lang>/flood-risk twins →
// reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/flood-risk). The
// per-city /flood-risk/<…> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "flood-risk",
  lang: "en",
  titleKey: "page.floodRiskTitle",
  descKey: "page.floodRiskDesc",
  path: "/flood-risk",
  metaTitleView: "flood",
  hasChildren: true,
  ogEyebrow: "Flood Risk",
  ogSubtitle: "GloFAS discharge · ensemble · return levels",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
