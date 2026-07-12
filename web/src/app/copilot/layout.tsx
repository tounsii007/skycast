import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Weather Copilot — AI Assistant",
  description: "Ask the Weathervio weather copilot — a conversational AI assistant for forecasts, travel timing and what to wear, grounded in live data.",
  path: "/copilot",
  og: { eyebrow: "Weather Copilot", title: "AI weather assistant", subtitle: "Ask · answers · recommendations" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
