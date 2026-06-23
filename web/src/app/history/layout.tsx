import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Weather History — Recent Conditions",
  description: "Recent weather history: the last weeks of daily highs, lows, rainfall and the warmest, coldest and wettest days.",
  alternates: { canonical: `${SITE_URL}/history` },
  openGraph: { title: "Weather History — Recent Conditions", description: "Recent weather history: the last weeks of daily highs, lows, rainfall and the warmest, coldest and wettest days.", url: `${SITE_URL}/history`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
