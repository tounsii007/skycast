"use client";

// Compact FAQ for an interactive app-view, shown at the bottom of the page. Reuses the
// shared animated accordion; the localized question/answer set comes from lib/seo/
// view-seo (native prose, English fallback). Heading reuses the existing ev.faqHeading
// key so no new coverage-gated string is introduced. Rendered outside any load gate so
// it is always present in the SSR HTML (indexable + FAQ rich result via ViewJsonLd).
import { useLocale } from "@/lib/i18n";
import { viewFaqItems } from "@/lib/seo/view-seo";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

export function ViewFaq({ view }: { view: string }) {
  const { t, code } = useLocale();
  const items = viewFaqItems(view, code);
  if (!items.length) return null;
  return (
    <section className="mt-10" aria-label={t("ev.faqHeading")}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink">{t("ev.faqHeading")}</h2>
      <FaqAccordion items={items} />
    </section>
  );
}
