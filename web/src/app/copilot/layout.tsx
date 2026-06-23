import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Weather Copilot — AI Assistant",
  description: "Ask the SkyCast weather copilot — a conversational AI assistant for forecasts, travel timing and what to wear, grounded in live data.",
  alternates: { canonical: `${SITE_URL}/copilot` },
  openGraph: { title: "Weather Copilot — AI Assistant", description: "Ask the SkyCast weather copilot — a conversational AI assistant for forecasts, travel timing and what to wear, grounded in live data.", url: `${SITE_URL}/copilot`, siteName: "SkyCast", type: "website" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
