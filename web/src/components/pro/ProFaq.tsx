"use client";

// Professional FAQ shown at the bottom of the /pro board. Reuses the shared
// animated accordion; the localized question/answer set comes from lib/pro-faq
// (native translations, English fallback). The heading reuses the existing
// ev.faqHeading key so no new coverage-gated string is introduced.
import { useLocale } from "@/lib/i18n";
import { proFaq } from "@/lib/pro-faq";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

export function ProFaq() {
  const { t, code } = useLocale();
  const items = proFaq(code);
  return (
    <section className="mt-10" aria-label={t("ev.faqHeading")}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink">{t("ev.faqHeading")}</h2>
      <FaqAccordion items={items} />
    </section>
  );
}
