import type { ReactNode } from "react";
import { viewMetadata } from "@/lib/seo/view-meta";

export const metadata = viewMetadata({
  title: "Long-Range 35-Day Outlook",
  description: "The long-range 35-day weather outlook: ensemble temperature and precipitation trends with a confidence cone.",
  path: "/longrange",
  og: { eyebrow: "Long-Range Outlook", title: "35-day trend", subtitle: "Ensemble · confidence cone" },
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
