import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /weather-history HUB. Same builder as the localized /<lang>/weather-history
// twins → reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/weather-history).
// The per-city /weather-history/<…> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "history",
  lang: "en",
  titleKey: "page.historyTitle",
  descKey: "page.historyDesc",
  path: "/weather-history",
  metaTitleView: "history",
  hasChildren: true,
  ogEyebrow: "Weather History",
  ogSubtitle: "Recent conditions · past weeks",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
