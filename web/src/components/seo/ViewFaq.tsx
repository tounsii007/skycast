"use client";

// Compact FAQ for an interactive app-view, shown at the bottom of the page. Renders the
// shared, JS-free FaqList (answers open, question as h3); the localized question/answer set
// comes from lib/seo/view-seo (native prose, English fallback). Heading reuses the existing
// ev.faqHeading key so no new coverage-gated string is introduced. Rendered outside any load
// gate so it is always present in the SSR HTML, which is all a non-rendering AI crawler gets.
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { viewFaqItems } from "@/lib/seo/view-seo";
import { FaqList } from "@/components/seo/FaqList";

// `lang` (optional): SSR-localizes the FAQ for the /<lang>/<view> routes (see ViewIntro).
export function ViewFaq({ view, lang: propLang }: { view: string; lang?: string }) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  const items = viewFaqItems(view, propLang ?? code);
  if (!items.length) return null;
  const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
  return (
    // mt-4 = der Kartenabstand der Wetterseite (space-y-4). Hier standen 40 px, die FAQ wirkte
    // wie ein neuer Seitenteil statt wie die naechste Karte (22.09.2026).
    <div className="mt-4">
      <FaqList faqs={items} lang={propLang ?? code} heading={heading} />
    </div>
  );
}
