// About / methodology — the E-E-A-T anchor for the SEO footprint: who runs Weathervio, the
// forecasting approach, update cadence and how the scores are computed. The visible prose is
// the client AboutView (localized to all UI languages); the <head> + JSON-LD stay English
// for crawlers (this is a single English route).
import type { Metadata } from "next";
import Link from "next/link";
import { legalHubMetadata } from "@/lib/seo/legal-hub";
import { SITE_URL } from "@/lib/site";
import { selfHreflang, LANGUAGE_CLAIM } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { AboutView } from "@/components/seo/AboutView";
import { AboutExtra } from "@/components/seo/AboutExtra";
import { LegalLinks } from "@/components/seo/LegalLinks";

// Page-specific branded OG card (was the generic site card) via the /og/view generator.
const ABOUT_OG = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("About")}&title=${encodeURIComponent("How Weathervio works")}&subtitle=${encodeURIComponent("Forecasting approach · sources · scoring methodology")}&k=brand`;

export const metadata: Metadata = legalHubMetadata("about", "en");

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
      {/* SSR und in der Sprache der URL — siehe AboutExtra. */}
      <AboutExtra lang="en" />
      {/* English-only route, so linked from the English page only (a /<lang>/ prefix would 404). */}
      <p className="text-sm text-ink-soft">
        Run a website? Show Weathervio forecasts on it with the{" "}
        <Link href="/weather-widget" className="text-sky-300 underline-offset-2 hover:underline">
          free weather widget
        </Link>
        .
      </p>
      <LegalLinks current="about" />
    </div>
  );
}
