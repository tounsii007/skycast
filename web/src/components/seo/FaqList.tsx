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
 * The site's ONE FAQ surface — server-rendered, crawlable, JS-free, and the visible
 * counterpart to faqLd(). Render this wherever faqLd(faqs) is emitted, with the SAME
 * faqs array; nothing else should hand-roll <details> markup.
 *
 * Three decisions worth keeping:
 *  - `open` by default. Google retired the FAQ rich result in May 2026, so the block's
 *    entire value is now the text itself: ranking for question queries and being quotable
 *    by answer engines. Collapsed content is indexed the same, but visible content is
 *    never worse — and the blocks are short enough (3–6 Q&A) that nothing is gained by
 *    hiding them. The <details> toggle stays, so a reader can still collapse an answer.
 *  - Native <details>, no JS. The AI crawlers the site invites in robots.ts (GPTBot,
 *    ClaudeBot, PerplexityBot) do not execute JavaScript and never come back for a second
 *    pass — the answer has to be readable straight out of the SSR payload, with no
 *    hydration step and no opacity/height trick standing in front of it.
 *  - The question is an <h3>, so 3–6 keyword-bearing headings per page enter the document
 *    outline instead of sitting in a semantically empty <summary>.
 */
export function FaqList({
  faqs,
  lang = "en",
  heading,
}: {
  faqs: Array<{ q: string; a: string }>;
  lang?: string;
  /** Override the section heading (e.g. a view-specific "Event weather — FAQ"). */
  heading?: string;
}) {
  if (!faqs.length) return null;
  const title = heading ?? FAQ_HEADING[lang] ?? FAQ_HEADING[lang.split("-")[0]] ?? FAQ_HEADING.en;
  return (
    <section className="rounded-3xl glass p-5" aria-label={title}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-2 divide-y divide-white/5">
        {faqs.map((f, i) => (
          <details key={i} open className="faq-item group py-2.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm font-medium text-ink">{f.q}</h3>
              <span className="shrink-0 text-ink-dim transition group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
