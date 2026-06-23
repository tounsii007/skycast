import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Severe Weather Center — Alerts & Warnings",
  description: "Severe-weather center: live storm, wind, heat, flood and air-quality alerts and warnings for your area.",
  path: "/severe",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
