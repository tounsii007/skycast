import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Pro Weather Board — Solar, Wind, Aviation & Agri",
  description: "Professional-grade weather board: solar radiation, wind energy, aviation flight categories, agriculture and marine — live charts for 16 metrics.",
  path: "/pro",
  og: {
    eyebrow: "Pro Weather Board",
    title: "16 pro metrics",
    subtitle: "Solar · Wind · Aviation · Agriculture · Marine",
  },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
