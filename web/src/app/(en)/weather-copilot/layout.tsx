import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";

// English x-default for /weather-copilot. Same builder as the localized /<lang>/weather-copilot twins → reciprocal
// hreflang cluster (x-default + en + every natively translated /<lang>/weather-copilot).
export const metadata: Metadata = localizedViewMetadata({
  view: "copilot",
  lang: "en",
  titleKey: "page.copilotTitle",
  metaTitleView: "copilot",
  descKey: "page.copilotDesc",
  path: "/weather-copilot",
  ogEyebrow: "Weather Copilot",
  ogSubtitle: "Ask · answers · recommendations",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
