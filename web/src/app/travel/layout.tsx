import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Travel Weather — Best Destinations Now",
  description: "Find the best weather to travel to right now: live destination rankings worldwide, across Europe and nearby, by temperature, sun and rain.",
  alternates: { canonical: `${SITE_URL}/travel` },
  openGraph: { title: "Travel Weather — Best Destinations Now", description: "Find the best weather to travel to right now: live destination rankings worldwide, across Europe and nearby, by temperature, sun and rain.", url: `${SITE_URL}/travel`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
