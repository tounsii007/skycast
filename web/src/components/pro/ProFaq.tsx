"use client";

// Professional FAQ shown at the bottom of the /pro board. Reuses the shared
// animated accordion; the localized question/answer set comes from lib/pro-faq
// (native translations, English fallback). The heading reuses the existing
// ev.faqHeading key so no new coverage-gated string is introduced.
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { proFaq } from "@/lib/pro-faq";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

// `lang` (optional): SSR-localizes for the /<lang>/pro route (see ProIntro).
export function ProFaq({ lang: propLang }: { lang?: string }) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  const items = proFaq(propLang ?? code);
  const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
  return (
    <section className="mt-10" aria-label={heading}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink">{heading}</h2>
      <FaqAccordion items={items} />
    </section>
  );
}
