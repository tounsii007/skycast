import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Climate Risk Profiles — How Any City's Climate Shifts to 2050",
  description:
    "City-by-city climate-change risk: projected heat, tropical nights, drought, heavy rain, cooling and heating demand, growing season and soil moisture to 2050, from downscaled CMIP6 climate models.",
  path: "/climate-risk",
  og: { eyebrow: "Climate Risk", title: "City risk to 2050", subtitle: "Heat · drought · rainfall · energy demand" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
