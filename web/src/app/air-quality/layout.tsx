import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

// Crawlable "air quality" hub metadata (the head-term the per-city pages don't target).
// The per-city /air-quality/<…> pages set their own metadata in their route.
export const metadata = viewMetadata({
  title: "Air Quality Index — Live Pollution & PM2.5 by City",
  description:
    "Live air quality for any city: the European Air Quality Index plus PM2.5, PM10, NO₂, O₃ and SO₂ levels, a plain-language health read and the 24-hour trend.",
  path: "/air-quality",
  og: { eyebrow: "Air Quality", title: "Air quality index", subtitle: "EAQI · PM2.5 · health read · 24-h trend" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
