import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /air-quality HUB. Same builder as the localized /<lang>/air-quality twins →
// reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/air-quality). The
// per-city /air-quality/<…> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "air-quality",
  lang: "en",
  titleKey: "page.airQualityTitle",
  descKey: "page.airQualityDesc",
  path: "/air-quality",
  metaTitleView: "air",
  hasChildren: true,
  ogEyebrow: "Air Quality",
  ogSubtitle: "EAQI · PM2.5 · health read · 24-h trend",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
