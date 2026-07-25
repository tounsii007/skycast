import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

// Crawlable "flood risk" hub metadata. The per-city /flood-risk/<…> pages set their own.
export const metadata = viewMetadata({
  title: "River Flood Risk — Live Discharge & Outlook by City",
  description:
    "River flood risk for any place worldwide: current simulated discharge, deviation from the seasonal normal, 7/30/90-day trend, the GloFAS ensemble spread and seasonal flood risk. Model guidance — not an official warning.",
  path: "/flood-risk",
  og: { eyebrow: "Flood Risk", title: "River flood risk", subtitle: "GloFAS discharge · ensemble · return levels" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
