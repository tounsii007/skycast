import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /long-range-forecast. Same builder as the localized /<lang>/long-range-forecast twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/long-range-forecast).
export const metadata: Metadata = localizedViewMetadata({
  view: "longrange",
  lang: "en",
  titleKey: "page.longrangeTitle",
  descKey: "page.longrangeDesc",
  path: "/long-range-forecast",
  hasChildren: true,
  ogEyebrow: "Long-Range Outlook",
  ogSubtitle: "Ensemble · confidence cone",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
