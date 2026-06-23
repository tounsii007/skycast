import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Live Weather Radar & Map",
  description: "Interactive weather map: animated precipitation radar plus wind, temperature and cloud overlays on a global basemap.",
  alternates: { canonical: `${SITE_URL}/map` },
  openGraph: { title: "Live Weather Radar & Map", description: "Interactive weather map: animated precipitation radar plus wind, temperature and cloud overlays on a global basemap.", url: `${SITE_URL}/map`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
