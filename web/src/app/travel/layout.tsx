import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Travel Weather — Best Destinations Now",
  description: "Find the best weather to travel to right now: live destination rankings worldwide, across Europe and nearby, by temperature, sun and rain.",
  path: "/travel",
  og: { eyebrow: "Travel Weather", title: "Best destinations now", subtitle: "Cities · beaches · ski · compare" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
