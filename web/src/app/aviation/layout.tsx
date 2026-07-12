import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Aviation Weather — Flight Categories",
  description: "Aviation weather: flight category (VFR/MVFR/IFR/LIFR), ceiling, visibility, wind and pressure for airports and any coordinate.",
  path: "/aviation",
  og: { eyebrow: "Aviation Weather", title: "Flight categories", subtitle: "VFR · MVFR · IFR · LIFR · ceiling · wind" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
