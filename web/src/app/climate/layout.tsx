import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Climate Explorer — Normals, Records & Trends",
  description: "Explore the climate of any city: month-by-month temperature and rainfall normals, all-time records and the warming trend from ERA5.",
  alternates: { canonical: `${SITE_URL}/climate` },
  openGraph: { title: "Climate Explorer — Normals, Records & Trends", description: "Explore the climate of any city: month-by-month temperature and rainfall normals, all-time records and the warming trend from ERA5.", url: `${SITE_URL}/climate`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
