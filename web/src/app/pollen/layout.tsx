import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

// Crawlable "pollen forecast" hub metadata (the head-term landing the per-city pages
// don't target). The per-city /pollen/<…> pages set their own metadata in their route.
export const metadata = viewMetadata({
  title: "Pollen Forecast — Grass, Birch & Ragweed Allergy Outlook",
  description:
    "Today's pollen count and the multi-day allergy outlook for anywhere in Europe: grass, birch, alder, mugwort, ragweed and olive pollen with a clear low-to-high risk.",
  path: "/pollen",
  og: { eyebrow: "Pollen & Allergy", title: "Pollen forecast", subtitle: "Grass · birch · ragweed · risk & outlook" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
