import type { Metadata } from "next";
import { CompareRedirect } from "@/components/seo/CompareRedirect";

// Menu entry → redirects to a comparison of the user's current city vs a random
// European capital. noindex: a personal redirect shell, not a canonical SEO URL
// (those live at /compare/<a>-vs-<b>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CompareIndexPage() {
  return <CompareRedirect />;
}
