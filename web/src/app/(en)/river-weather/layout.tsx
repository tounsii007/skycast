import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for the /river-weather HUB. Same builder as the localized /<lang>/river-weather twins →
// reciprocal hreflang cluster (x-default + en + every natively translated /<lang>/river-weather). The
// per-city /river-weather/<…> pages set their own metadata (they override this layout).
export const metadata: Metadata = localizedViewMetadata({
  view: "river-weather",
  lang: "en",
  titleKey: "page.riverWeatherTitle",
  descKey: "page.riverWeatherDesc",
  path: "/river-weather",
  metaTitleView: "river",
  hasChildren: true,
  ogEyebrow: "River Weather",
  ogSubtitle: "Discharge · flow vs. normal · ensemble",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
