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
 *  - ZUGEKLAPPT. Bis v1.25.28 stand hier `open` mit der Begruendung, sichtbarer Text sei nie
 *    schlechter als versteckter. Das Argument stimmt fuer sich genommen und wiegt trotzdem
 *    leichter als der Preis: fuenf offene Antworten sind auf einer Stadtseite ein Block von
 *    ueber 300 px, in dem ein Leser nach SEINER Frage sucht, statt sie zu finden. Zugeklappt
 *    stehen fuenf Fragen untereinander — eine Liste, die man ueberfliegt.
 *
 *    Was daran NICHT verloren geht, ist der Grund, warum der Block ueberhaupt existiert: ein
 *    geschlossenes <details> traegt seinen Text im HTML. Er steht in der SSR-Nutzlast, im
 *    gerenderten DOM und im FAQ-JSON-LD daneben — Suchmaschinen und Antwortmaschinen lesen
 *    ihn unveraendert. Verborgen ist er nur vor dem AUGE, und nur bis zum Klick.
 *  - Der Umschalter ist die ganze ZEILE, nicht das Zeichen rechts. Dort stand ein „⌄" aus
 *    dem Fliesstext — im Schriftschnitt der Seite ein duenner Haken auf falscher Grundlinie,
 *    ohne Flaeche, ohne Zustand, ohne erkennbares Ziel. Jetzt: ein Chevron in einer runden
 *    Flaeche, die sich beim Oeffnen dreht, und eine Zeile, die beim Ueberfahren aufleuchtet
 *    und einen sichtbaren Fokusring bekommt. Getroffen werden muss weiterhin nur die Zeile —
 *    ein <button> im <summary> waere ein Bedienelement im Bedienelement.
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
      {/* `divide-border` statt `divide-white/5`: die weisse Trennlinie war im hellen Thema
          unsichtbar — dieselbe Falle wie bei den Kacheln des Kopfbereichs (v1.25.22). */}
      <div className="mt-2 divide-y divide-border">
        {faqs.map((f, i) => (
          <details key={i} className="faq-item group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition hover:bg-veil focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm font-medium text-ink">{f.q}</h3>
              <span
                className="grid size-7 shrink-0 place-items-center rounded-full bg-veil text-ink-dim transition duration-300 group-hover:text-ink group-open:rotate-180"
                aria-hidden="true"
              >
                {/* Dasselbe Chevron wie ueberall, aber von Hand: FaqList laeuft auf sehr
                    vielen SEO-Seiten und soll ausser React nichts brauchen. Der Import aus
                    lucide-react hat prompt zwei Tests umgeworfen, die das Paket teilweise
                    nachbilden — das Symbol ist ein Polygonzug aus drei Punkten, und den kann
                    diese Datei selbst zeichnen. */}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </summary>
            <p className="px-2 pb-2.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
