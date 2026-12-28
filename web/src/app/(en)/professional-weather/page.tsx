import { ProBoard } from "@/components/pro/ProBoard";
import { ProFaq } from "@/components/pro/ProFaq";
import { ProIntro } from "@/components/pro/ProIntro";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { proFaq } from "@/lib/pro-faq";
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { AdMobileBanner } from "@/components/ads";

export default function ProPage() {
  // The ProBoard itself is client + geolocation-gated (no crawlable data in SSR),
  // so the FAQ + its structured data are rendered HERE, server-side and OUTSIDE the
  // board's loading gate — giving crawlers real, indexable content (a FAQ rich
  // result + a WebApplication tool node) even though the live board only hydrates
  // client-side.
  const faqLdScript = jsonLdScript([
    softwareAppLd({
      name: "Pro Weather Board",
      description:
        "Professional-grade weather board with live charts for 16 metrics: solar radiation, wind energy, aviation flight categories, agriculture (soil) and marine.",
      path: "/professional-weather",
      features: [
        "Solar radiation & PV yield",
        "Wind energy (gusts, 80 m wind)",
        "Aviation flight categories (VFR/MVFR/IFR)",
        "Agriculture: soil moisture & temperature",
        "Marine: waves & swell",
        "Comfort, pressure & visibility",
      ],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    trailLd([{ name: "Home", url: "/" }, { name: "Pro Weather Board", url: "/professional-weather" }]),
    faqLd(proFaq("en")),
  ]);
  return (
    <div className="pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLdScript }} />
      <ViewBreadcrumb titleKey="page.proTitle" className="mb-2" />
      <PageHeading titleKey="page.proTitle" descKey="page.proDesc" withPlace />
      {/* Crawlable lead + metric-group cards (SSR): real content above the
          client/geolocation-gated board, which only renders skeletons server-side. */}
      {/* Data first, intro after it (same order as the other secondary views). */}
      <ProBoard />
      <ProIntro />
      {/* Crawlable FAQ (SSR EN for indexing; re-localizes to the app language on the
          client). Moved out of ProBoard so it is never hidden behind the load gate. */}
      {/* Phones only. The board's two rectangles already show on every width, so desktop stays at
          2 units; this third one appears solely on mobile, after the FAQ. The pro board is a very
          long scroll on a phone — 16 specialist values across five themes — so a reader who gets
          this far has passed a lot of content with a single ad behind them. */}
      <AdMobileBanner />
      {/* Internal-link backbone (popular-city deep links + sibling views) — /professional-weather was the
          only gated view without one, leaving its live board sitemap-only for crawlers. */}
      <ViewExplore view="pro" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ProFaq />
    </div>
  );
}
