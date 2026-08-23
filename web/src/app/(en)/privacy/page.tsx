// Privacy Policy (GDPR). Single English route for crawlers; the visible body
// (PrivacyView) localizes to the app language. Required for ad-network approval.
import type { Metadata } from "next";
import { legalHubMetadata } from "@/lib/seo/legal-hub";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, webPageLd } from "@/lib/seo/jsonld";
import { LEGAL_UPDATED } from "@/lib/legal-i18n";
import { PrivacyView } from "@/components/legal/LegalViews";
import { LegalLinks } from "@/components/seo/LegalLinks";

export const metadata: Metadata = legalHubMetadata("privacy", "en");

export default function PrivacyPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Privacy Policy", url: "/privacy" }]),
    webPageLd({ path: "/privacy", name: "Privacy Policy — Weathervio", description: metadata.description ?? undefined, dateModified: LEGAL_UPDATED }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <PrivacyView />
      <LegalLinks current="privacy" />
    </div>
  );
}
