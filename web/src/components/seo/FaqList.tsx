const FAQ_HEADING: Record<string, string> = {
  en: "Frequently asked questions",
  de: "Häufige Fragen",
  es: "Preguntas frecuentes",
  fr: "Questions fréquentes",
  it: "Domande frequenti",
  pt: "Perguntas frequentes",
  nl: "Veelgestelde vragen",
  pl: "Często zadawane pytania",
  ru: "Часто задаваемые вопросы",
  uk: "Часті запитання",
  ro: "Întrebări frecvente",
  el: "Συχνές ερωτήσεις",
  sk: "Často kladené otázky",
  sv: "Vanliga frågor",
  fi: "Usein kysytyt kysymykset",
  nb: "Vanlige spørsmål",
  bg: "Често задавани въпроси",
  hr: "Česta pitanja",
  lv: "Biežāk uzdotie jautājumi",
  et: "Korduma kippuvad küsimused",
  ca: "Preguntes freqüents",
  is: "Algengar spurningar",
  tr: "Sık sorulan sorular",
  ar: "الأسئلة الشائعة",
  cs: "Často kladené otázky",
  hu: "Gyakori kérdések",
  da: "Ofte stillede spørgsmål",
  sl: "Pogosta vprašanja",
  lt: "Dažnai užduodami klausimai",
  fa: "پرسش‌های متداول",
  ja: "よくある質問", zh: "常见问题", ko: "자주 묻는 질문", vi: "Câu hỏi thường gặp",
};

/**
 * Server-rendered, crawlable FAQ — the visible counterpart to faqLd(). Native
 * <details>/<summary> so the Q&A is in the initial HTML (no JS, accessible) and the
 * FAQPage structured data always matches rendered content (Google policy). Render
 * this wherever faqLd(faqs) is emitted, with the SAME faqs array.
 */
export function FaqList({ faqs, lang = "en" }: { faqs: Array<{ q: string; a: string }>; lang?: string }) {
  if (!faqs.length) return null;
  const heading = FAQ_HEADING[lang] ?? FAQ_HEADING.en;
  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-2 divide-y divide-white/5">
        {faqs.map((f, i) => (
          <details key={i} className="faq-item group py-2.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <span className="shrink-0 text-ink-dim transition group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
