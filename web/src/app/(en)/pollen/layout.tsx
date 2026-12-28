import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /pollen HUB. Same builder as the localized /<lang>/pollen twins →
// reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/pollen). The
// per-city /pollen/<…> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "pollen",
  lang: "en",
  titleKey: "page.pollenTitle",
  descKey: "page.pollenDesc",
  path: "/pollen",
  metaTitleView: "pollen",
  hasChildren: true,
  ogEyebrow: "Pollen & Allergy",
  ogSubtitle: "Grass · birch · ragweed · risk & outlook",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
