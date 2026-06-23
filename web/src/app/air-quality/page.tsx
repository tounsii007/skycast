import type { Metadata } from "next";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Menu entry → redirects to the air-quality page for the user's current city. noindex: this
// is a personal redirect shell, not a canonical SEO URL (those live at /air-quality/<…>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AirQualityIndexPage() {
  return <LocationRedirect kind="air-quality" />;
}
