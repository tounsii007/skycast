import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Severe Weather Center — Alerts & Warnings",
  description: "Severe-weather center: live storm, wind, heat, flood and air-quality alerts and warnings for your area.",
  alternates: { canonical: `${SITE_URL}/severe` },
  openGraph: { title: "Severe Weather Center — Alerts & Warnings", description: "Severe-weather center: live storm, wind, heat, flood and air-quality alerts and warnings for your area.", url: `${SITE_URL}/severe`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
