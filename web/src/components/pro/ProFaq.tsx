"use client";

// Professional FAQ shown at the bottom of the /pro board. Renders the shared, JS-free
// FaqList (answers open, question as h3); the localized question/answer set comes from
// lib/pro-faq (native translations, English fallback). The heading reuses the existing
// ev.faqHeading key so no new coverage-gated string is introduced.
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { proFaq } from "@/lib/pro-faq";
import { FaqList } from "@/components/seo/FaqList";

// `lang` (optional): SSR-localizes for the /<lang>/pro route (see ProIntro).
export function ProFaq({ lang: propLang }: { lang?: string }) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  const items = proFaq(propLang ?? code);
  const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
  return (
    <div className="mt-10">
      <FaqList faqs={items} lang={propLang ?? code} heading={heading} />
    </div>
  );
}
