import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pro Weather Board — Solar, Wind, Aviation & Agri",
  description: "Professional-grade weather board: solar radiation, wind energy, aviation flight categories, agriculture and marine — live charts for 16 metrics.",
  alternates: { canonical: `${SITE_URL}/pro` },
  openGraph: { title: "Pro Weather Board — Solar, Wind, Aviation & Agri", description: "Professional-grade weather board: solar radiation, wind energy, aviation flight categories, agriculture and marine — live charts for 16 metrics.", url: `${SITE_URL}/pro`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
