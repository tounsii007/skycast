import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "16-Day Weather Outlook",
  description: "The extended 16-day weather outlook: daily highs, lows, conditions and rain chance for your location.",
  alternates: { canonical: `${SITE_URL}/outlook` },
  openGraph: { title: "16-Day Weather Outlook", description: "The extended 16-day weather outlook: daily highs, lows, conditions and rain chance for your location.", url: `${SITE_URL}/outlook`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
