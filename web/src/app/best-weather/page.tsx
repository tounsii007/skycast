import type { Metadata } from "next";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Menu entry → redirects to the best-weather ranking for the user's current COUNTRY. noindex:
// a personal redirect shell, not a canonical SEO URL (those live at /best-weather/<country>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function BestWeatherIndexPage() {
  return <LocationRedirect kind="best-weather" />;
}
