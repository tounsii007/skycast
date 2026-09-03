import type { ReactNode } from "react";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { crt } from "@/lib/seo/climate-risk-i18n";

// English root of the /climate-risk hub. Uses localizedViewMetadata (like the /<lang> twins) so it
// emits the FULL reciprocal hreflang cluster — the 33 localized twins each advertise the whole
// cluster, so a self-only English hub (the old viewMetadata) made the alternates non-reciprocal and
// Google could drop the localized hubs. lang:"en" yields the English canonical + the cluster.
export const metadata = localizedViewMetadata({
  view: "climate-risk",
  lang: "en",
  titleFor: (l) => crt(l).hubMetaTitle,
  descFor: (l) => crt(l).hubMetaDesc,
  path: "/climate-risk",
  hasChildren: true,
  ogEyebrow: "Climate Risk",
  ogSubtitle: "Heat · drought · rainfall · energy demand",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
