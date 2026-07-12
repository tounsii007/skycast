import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Live Weather Radar & Map",
  description: "Interactive weather map: animated precipitation radar plus wind, temperature and cloud overlays on a global basemap.",
  path: "/map",
  og: { eyebrow: "Weather Map", title: "Radar & overlays", subtitle: "Precipitation · wind · temperature · cloud" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
