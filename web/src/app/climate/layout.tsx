import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Climate Explorer — Normals, Records & Trends",
  description: "Explore the climate of any city: month-by-month temperature and rainfall normals, all-time records and the warming trend from ERA5.",
  path: "/climate",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
