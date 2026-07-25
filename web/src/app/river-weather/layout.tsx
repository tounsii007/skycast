import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

// Crawlable "river weather" hub metadata. The per-city /river-weather/<…> pages set their own.
export const metadata = viewMetadata({
  title: "River Weather — Live Discharge & Flow Outlook by City",
  description:
    "River conditions for any place worldwide: current discharge, flow versus the seasonal normal, 7/30/90-day trend, the GloFAS ensemble forecast and the monthly flow pattern from a multi-decade record.",
  path: "/river-weather",
  og: { eyebrow: "River Weather", title: "River weather", subtitle: "Discharge · flow vs. normal · ensemble" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
