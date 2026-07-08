import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Hourly Weather Forecast",
  description:
    "The detailed hour-by-hour forecast for the next 48 hours — temperature, feels-like, precipitation, wind, gusts, pressure, humidity, cloud cover, visibility and UV for your location.",
  path: "/hourly",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
