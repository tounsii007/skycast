import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Long-Range 35-Day Outlook",
  description: "The long-range 35-day weather outlook: ensemble temperature and precipitation trends with a confidence cone.",
  alternates: { canonical: `${SITE_URL}/longrange` },
  openGraph: { title: "Long-Range 35-Day Outlook", description: "The long-range 35-day weather outlook: ensemble temperature and precipitation trends with a confidence cone.", url: `${SITE_URL}/longrange`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
