// About / methodology — the E-E-A-T anchor for the SEO footprint: who runs Weathervio, the
// forecasting approach, update cadence and how the scores are computed. The visible prose is
// the client AboutView (localized to all UI languages); the <head> + JSON-LD stay English
// for crawlers (this is a single English route).
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { selfHreflang, LANGUAGE_CLAIM } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { AboutView } from "@/components/seo/AboutView";
import { LegalLinks } from "@/components/seo/LegalLinks";

// Page-specific branded OG card (was the generic site card) via the /og/view generator.
const ABOUT_OG = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("About")}&title=${encodeURIComponent("How Weathervio works")}&subtitle=${encodeURIComponent("Forecasting approach · sources · scoring methodology")}`;

export const metadata: Metadata = {
  // The brand already leads this title, so the layout template would repeat it.
  title: { absolute: "About Weathervio — Data Sources, Models & Methodology" },
  description:
    `How Weathervio works: the forecasting approach behind it, how often the data updates, the coverage of 1.15M+ places in ${LANGUAGE_CLAIM}, and how the activity and comfort scores are calculated.`,
  alternates: { canonical: `${SITE_URL}/about`, languages: selfHreflang(`${SITE_URL}/about`, SITE_URL) },
  openGraph: {
    title: "About Weathervio — How It Works & Methodology",
    description: "The forecasting approach, update cadence, coverage and scoring methodology behind Weathervio.",
    url: `${SITE_URL}/about`,
    siteName: "Weathervio",
    type: "website",
    images: [{ url: ABOUT_OG, width: 1200, height: 630, alt: "About Weathervio — how it works" }],
  },
  twitter: { card: "summary_large_image", images: [ABOUT_OG] },
};

export default function AboutPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "About", url: "/about" }]),
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "@id": `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      name: "About Weathervio — How It Works & Methodology",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#org` },
      // Honest editorial-change date so the methodology page carries a freshness signal.
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    },
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <AboutView />
      <LegalLinks current="about" />
    </div>
  );
}
