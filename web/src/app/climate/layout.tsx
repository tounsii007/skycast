import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Climate Explorer — Normals, Records & Trends",
  description: "Explore the climate of any city: month-by-month temperature and rainfall normals, all-time records and the warming trend from ERA5.",
  path: "/climate",
  og: { eyebrow: "Climate & Averages", title: "Monthly normals", subtitle: "Temperature · rainfall · records · trend" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
