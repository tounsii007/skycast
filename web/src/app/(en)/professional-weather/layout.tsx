import type { ReactNode } from "react";
import type { Metadata } from "next";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { hasProLocale } from "@/lib/pro-faq";

// English x-default for /professional-weather. Same builder + reciprocal hreflang cluster as the localized
// /<lang>/professional-weather twins (predicate = hasProLocale, since /professional-weather's copy lives outside VIEW_SEO).
export const metadata: Metadata = localizedViewMetadata({
  view: "pro",
  lang: "en",
  titleKey: "page.proTitle",
  metaTitleView: "pro",
  descKey: "page.proDesc",
  path: "/professional-weather",
  ogEyebrow: "Weathervio Pro",
  ogSubtitle: "Solar · wind · aviation · agri · marine",
  isTranslated: hasProLocale,
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
