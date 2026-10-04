import type { ReactNode } from "react";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";
import { PROSE_CAP } from "@/components/seo/ViewProse";
import { stableHash } from "@/lib/seo/stable-hash";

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
  tr: "Sıkça sorulan sorular",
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
  headingId,
}: {
  /** `badge` ist das einzige Zugestaendnis an die zugeklappte Form: ein kurzes Zeichen in der
   *  Zeile, das die Antwort ANDEUTET, ohne sie zu wiederholen (auf der Vergleichsseite die
   *  Flagge und der Name der Stadt, die diese Frage gewinnt). Fuenf Fragen ohne jede Auskunft
   *  sind fuenf Klicks; fuenf Fragen mit Sieger sind eine Liste, die man ueberfliegt — und der
   *  ganze Satz steht beim Klick weiterhin darunter, unveraendert und im FAQPage-Markup. */
  faqs: Array<{ q: string; a: string; badge?: ReactNode }>;
  lang?: string;
  /** Override the section heading (e.g. a view-specific "Event weather — FAQ"). */
  heading?: string;
  /** Override the `<h2>` id that names the section. Only needed if a page ever renders two FAQ
   *  blocks whose heading AND questions are identical — see the note on `headingDomId` below. */
  headingId?: string;
}) {
  if (!faqs.length) return null;
  const title = heading ?? FAQ_HEADING[lang] ?? FAQ_HEADING[lang.split("-")[0]] ?? FAQ_HEADING.en;

  /** DER NAME DES ABSCHNITTS IST DIE UEBERSCHRIFT — nicht eine zweite Ausfertigung davon.
   *
   *  Hier stand `aria-label={title}`, waehrend das `<h2>` darunter dasselbe `title` rendert. Zwei
   *  Quellen fuer einen Namen, und auf den Gipfelseiten ist aus genau dieser Bauform ein Etikett
   *  geworden, das woertlich „{days}-day outlook" vorlas: das `<section>` rief die Vorlage ohne
   *  ihre Variable, die Ueberschrift mit (v1.36.93). `aria-labelledby` kann das nicht — es ZEIGT
   *  auf die Ueberschrift, es kopiert sie nicht, und damit gibt es nichts, was auseinanderlaufen
   *  koennte.
   *
   *  Die Kennung kommt aus dem INHALT, weil die Vergleichsseite zwei FAQ-Bloecke in EINEM
   *  Seitenbaum hat (die „Kernfragen" aus den Messwerten und die allgemeine Liste, CompareView
   *  631 und 911). Eine feste Kennung waere dort eine doppelte id — ungueltiges HTML, und
   *  `aria-labelledby` loest auf das erste Vorkommen auf, also traegt der zweite Block den Namen
   *  des ersten. `stableHash` ist dafuer schon da: billig, synchron und auf Server und Client
   *  identisch, was hier zaehlt, weil ViewFaq diese Liste in einer Client-Komponente rendert
   *  (`useId` ist in einer Server-Komponente nicht zu haben, und CityWeather ist eine).
   *
   *  Die Fragen gehen mit in den Hash, nicht nur die Ueberschrift: auf der Wetterseite tragen
   *  beide Bloecke die DEFAULT-Ueberschrift, unterschieden sind sie nur an ihren Fragen. */
  const headingDomId = headingId ?? `faq-h-${stableHash(title, ...faqs.map((f) => f.q)).toString(36)}`;

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby={headingDomId}>
      <h2 id={headingDomId} className="text-sm font-semibold text-ink">{title}</h2>
      {/* `divide-border` statt `divide-white/5`: die weisse Trennlinie war im hellen Thema
          unsichtbar — dieselbe Falle wie bei den Kacheln des Kopfbereichs (v1.25.22). */}
      <div className="mt-2 divide-y divide-border">
        {faqs.map((f, i) => (
          <details key={i} className="faq-item group py-1">
            <summary className={SUMMARY_ROW}>
              <h3 className="min-w-0 text-sm font-medium text-ink">{f.q}</h3>
              {f.badge ? <span className="ms-auto shrink-0">{f.badge}</span> : null}
              <SummaryChevron />
            </summary>
            {/* DER 75-ZEICHEN-DECKEL GILT FUER JEDE ANTWORT — auch fuer die langen.
 
                Hier stand: lange Antworten (ab PROSE_COLUMN_CHARS) zweispaltig, kurze
                gedeckelt. Die Absicht war richtig, die Bedingung nur nie erfuellt. Zwei
                Spalten a 34 rem brauchen mit `gap-8` zusammen 1.120 px; dieser Absatz traegt
                aber selbst `px-2`, also bleiben von den 1.126 px der Karte 1.110 uebrig — zehn
                zu wenig. Der Browser macht daraus EINE Spalte ueber die volle Breite, und die
                ist ungedeckelt.
 
                Gemessen am 27.09.2026 auf /de/weather/germany/berlin bei 1.440 px, ueber die
                echten Zeilenkaesten (getClientRects, nicht die Elementbreite — im
                Mehrspaltensatz sind das zwei verschiedene Dinge):
 
                    Antwort mit 269 Zeichen   2 Zeilen a 134 Zeichen
                    Antwort mit  98 Zeichen   1 Zeile  a  78 Zeichen   (gedeckelt)
 
                Und bei 1.280 px waere auch mit anderem Spaltenmass nur eine Spalte moeglich,
                dann 117 Zeichen. Die Zweispaltigkeit existiert hier also praktisch nur in
                einem schmalen Band ueber 1.430 px Fensterbreite — fuer fast jeden Leser ist
                die Antwort eine ungedeckelte Zeile. Der Deckel ist die Regel, die wirklich
                greift; dass die Antwort dann bei 696 px endet, waehrend die Frage bis zum Rand
                laeuft, ist derselbe Satzspiegel wie bei den Absaetzen weiter unten auf
                derselben Seite. */}
            <p className={`px-2 pb-2.5 text-sm leading-relaxed text-ink-soft ${PROSE_CAP}`}>
              {f.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
