// Contact page. Single English route for crawlers; the visible body (ContactView)
// localizes to the app language. Required for ad-network approval.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, webPageLd } from "@/lib/seo/jsonld";
import { ContactView } from "@/components/legal/LegalViews";

export const metadata: Metadata = {
  title: "Contact — SkyCast",
  description: "Get in touch with SkyCast: questions, feedback, data-protection requests or corrections to a place.",
  alternates: { canonical: `${SITE_URL}/contact`, languages: selfHreflang(`${SITE_URL}/contact`, SITE_URL) },
  openGraph: { title: "Contact — SkyCast", description: "Get in touch with SkyCast.", url: `${SITE_URL}/contact`, siteName: "SkyCast", type: "website" },
};

export default function ContactPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Contact", url: "/contact" }]),
    webPageLd({ path: "/contact", name: "Contact — SkyCast" }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <ContactView />
    </div>
  );
}
