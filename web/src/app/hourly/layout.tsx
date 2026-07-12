import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Hourly Weather Forecast",
  description:
    "The detailed hour-by-hour forecast for the next 48 hours — temperature, feels-like, precipitation, wind, gusts, pressure, humidity, cloud cover, visibility and UV for your location.",
  path: "/hourly",
  og: { eyebrow: "Hourly Forecast", title: "Next 48 hours", subtitle: "Temperature · rain · wind · CSV export" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
