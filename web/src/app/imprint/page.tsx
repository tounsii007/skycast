// Imprint / legal notice (§ 5 TMG). Single English route for crawlers; the visible body
// (ImprintView) localizes to the app language. Required for ad-network / provider approval.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, webPageLd } from "@/lib/seo/jsonld";
import { ImprintView } from "@/components/legal/LegalViews";

export const metadata: Metadata = {
  title: "Imprint — SkyCast",
  description: "Provider identification and legal notice for SkyCast (§ 5 TMG): operator, contact and liability information.",
  alternates: { canonical: `${SITE_URL}/imprint`, languages: selfHreflang(`${SITE_URL}/imprint`, SITE_URL) },
  openGraph: { title: "Imprint — SkyCast", description: "Provider identification and legal notice for SkyCast.", url: `${SITE_URL}/imprint`, siteName: "SkyCast", type: "website" },
};

export default function ImprintPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Imprint", url: "/imprint" }]),
    webPageLd({ path: "/imprint", name: "Imprint — SkyCast" }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <ImprintView />
    </div>
  );
}
