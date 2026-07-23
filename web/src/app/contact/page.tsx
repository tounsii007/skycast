// Contact page. Single English route for crawlers; the visible body (ContactView)
// localizes to the app language. Required for ad-network approval.
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, SITE_CONTACT_EMAIL } from "@/lib/site";
import { selfHreflang, SEO_LANGS } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { ContactView } from "@/components/legal/LegalViews";
import { LegalLinks } from "@/components/seo/LegalLinks";

const CONTACT_OG = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Contact")}&title=${encodeURIComponent("Get in touch")}&subtitle=${encodeURIComponent("Questions · feedback · data-protection requests")}`;

export const metadata: Metadata = {
  title: "Contact & Support — Questions and Feedback",
  description: "Get in touch with Weathervio: questions, feedback, data-protection requests or corrections to a place.",
  alternates: { canonical: `${SITE_URL}/contact`, languages: selfHreflang(`${SITE_URL}/contact`, SITE_URL) },
  openGraph: { title: "Contact — Weathervio", description: "Get in touch with Weathervio.", url: `${SITE_URL}/contact`, siteName: "Weathervio", type: "website", images: [{ url: CONTACT_OG, width: 1200, height: 630, alt: "Contact Weathervio" }] },
  twitter: { card: "summary_large_image", images: [CONTACT_OG] },
};

export default function ContactPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Contact", url: "/contact" }]),
    // ContactPage (not a generic WebPage) with an Organization contactPoint — the
    // structured signal Google reads for "how to reach this entity".
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "@id": `${SITE_URL}/contact#webpage`,
      url: `${SITE_URL}/contact`,
      name: "Contact — Weathervio",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#org` },
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
      about: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        email: SITE_CONTACT_EMAIL,
        contactPoint: {
          "@type": "ContactPoint",
          email: SITE_CONTACT_EMAIL,
          contactType: "customer support",
          // Matches the site-wide availableLanguage (all served languages), not just en/de.
          availableLanguage: ["en", ...SEO_LANGS],
        },
      },
    },
  ]);
  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <ContactView />
      <LegalLinks current="contact" />
    </div>
  );
}
