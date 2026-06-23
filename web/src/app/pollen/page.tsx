import type { Metadata } from "next";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Menu entry → redirects to the pollen page for the user's current city. noindex: a personal
// redirect shell, not a canonical SEO URL (those live at /pollen/<…>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PollenIndexPage() {
  return <LocationRedirect kind="pollen" />;
}
