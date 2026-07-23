// Privacy Policy (GDPR). Single English route for crawlers; the visible body
// (PrivacyView) localizes to the app language. Required for ad-network approval.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, webPageLd } from "@/lib/seo/jsonld";
import { LEGAL_UPDATED } from "@/lib/legal-i18n";
import { PrivacyView } from "@/components/legal/LegalViews";
import { LegalLinks } from "@/components/seo/LegalLinks";

export const metadata: Metadata = {
  title: "Privacy Policy — Your Data and GDPR Rights",
  description: "How Weathervio processes personal data: minimal data, no accounts, server logs, cookies, advertising (Google AdSense) and your GDPR rights.",
  alternates: { canonical: `${SITE_URL}/privacy`, languages: selfHreflang(`${SITE_URL}/privacy`, SITE_URL) },
  openGraph: { title: "Privacy Policy — Weathervio", description: "How Weathervio processes personal data and your GDPR rights.", url: `${SITE_URL}/privacy`, siteName: "Weathervio", type: "website" },
};

export default function PrivacyPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Privacy Policy", url: "/privacy" }]),
    webPageLd({ path: "/privacy", name: "Privacy Policy — Weathervio", dateModified: LEGAL_UPDATED }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <PrivacyView />
      <LegalLinks current="privacy" />
    </div>
  );
}
