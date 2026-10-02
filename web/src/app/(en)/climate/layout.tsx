import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /climate HUB. Same builder as the localized /<lang>/climate twins →
// reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/climate). The
// per-city /climate/<city> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "climate",
  lang: "en",
  titleKey: "page.climateTitle",
  descKey: "page.climateDesc",
  path: "/climate",
  metaTitleView: "climate",
  hasChildren: true,
  ogEyebrow: "Climate & Averages",
  ogSubtitle: "Temperature · rainfall · records · trend",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
