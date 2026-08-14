"use client";

// Compact FAQ for an interactive app-view, shown at the bottom of the page. Reuses the
// shared animated accordion; the localized question/answer set comes from lib/seo/
// view-seo (native prose, English fallback). Heading reuses the existing ev.faqHeading
// key so no new coverage-gated string is introduced. Rendered outside any load gate so
// it is always present in the SSR HTML (indexable + FAQ rich result via ViewJsonLd).
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { viewFaqItems } from "@/lib/seo/view-seo";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

// `lang` (optional): SSR-localizes the FAQ for the /<lang>/<view> routes (see ViewIntro).
export function ViewFaq({ view, lang: propLang }: { view: string; lang?: string }) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  const items = viewFaqItems(view, propLang ?? code);
  if (!items.length) return null;
  const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
  return (
    <section className="mt-10" aria-label={heading}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink">{heading}</h2>
      <FaqAccordion items={items} />
    </section>
  );
}
