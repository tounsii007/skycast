import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Weather History — Recent Conditions",
  description: "Recent weather history: the last weeks of daily highs, lows, rainfall and the warmest, coldest and wettest days.",
  path: "/weather-history",
  og: { eyebrow: "Weather History", title: "Recent conditions", subtitle: "Daily highs · lows · rainfall" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
