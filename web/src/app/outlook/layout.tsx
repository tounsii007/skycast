import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "16-Day Weather Outlook",
  description: "The extended 16-day weather outlook: daily highs, lows, conditions and rain chance for your location.",
  path: "/outlook",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
