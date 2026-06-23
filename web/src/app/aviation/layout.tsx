import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviation Weather — Flight Categories",
  description: "Aviation weather: flight category (VFR/MVFR/IFR/LIFR), ceiling, visibility, wind and pressure for airports and any coordinate.",
  alternates: { canonical: `${SITE_URL}/aviation` },
  openGraph: { title: "Aviation Weather — Flight Categories", description: "Aviation weather: flight category (VFR/MVFR/IFR/LIFR), ceiling, visibility, wind and pressure for airports and any coordinate.", url: `${SITE_URL}/aviation`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
