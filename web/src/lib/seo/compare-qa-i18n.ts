// Local i18n table for the compare-page "key questions" enrichment block — ONE page answers many
// related search intents (wärmer? weniger Regen? windstiller? niedrigerer UV? angenehmeres Klima?)
// with data-backed one-liners + an overall recommendation, instead of a thin page per question.
// Same local-table pattern as compare-suggest-i18n / CompareView.SUGGEST_LABELS (no app-i18n
// coverage-gate key). Interpolation placeholders: {w} winner, {vw}/{vl} winner/loser value,
// {sw}/{sl} winner/loser score, {sa}/{sb} raw scores. Missing languages fall back to English.
export interface CompareQAStrings {
  heading: string;
  qWarm: string; aWarm: string;
  qDry: string; aDry: string;
  qWind: string; aWind: string;
  qUv: string; aUv: string;
  qComfort: string; aComfort: string;
  aTie: string;
  recommend: string; recommendTie: string;
}

const L: Record<string, CompareQAStrings> = {
  en: {
    heading: "Which destination wins? The key questions",
    qWarm: "Where is it warmer?", aWarm: "{w} is warmer — {vw} vs {vl}.",
    qDry: "Where does it rain less?", aDry: "{w} has the lower rain chance — {vw} vs {vl}.",
    qWind: "Where is it calmer?", aWind: "{w} is less windy — {vw} vs {vl}.",
    qUv: "Where is the UV lower?", aUv: "{w} has the lower UV index — {vw} vs {vl}.",
    qComfort: "Which has the nicer climate overall?", aComfort: "{w} scores higher for overall comfort — {vw} vs {vl}.",
    aTie: "Both are nearly identical here.",
    recommend: "Our pick: {w} — {sw}/100 vs {sl}/100 overall.",
    recommendTie: "It's a tie overall ({sa} vs {sb}) — it comes down to your priorities.",
  },
  de: {
    heading: "Welches Ziel gewinnt? Die wichtigsten Fragen",
    qWarm: "Wo ist es wärmer?", aWarm: "{w} ist wärmer — {vw} statt {vl}.",
    qDry: "Wo regnet es weniger?", aDry: "{w} hat die geringere Regenwahrscheinlichkeit — {vw} statt {vl}.",
    qWind: "Wo ist es windstiller?", aWind: "{w} ist windstiller — {vw} statt {vl}.",
    qUv: "Wo ist der UV-Index niedriger?", aUv: "{w} hat den niedrigeren UV-Index — {vw} statt {vl}.",
    qComfort: "Welches hat insgesamt das angenehmere Klima?", aComfort: "{w} erreicht den höheren Komfort-Wert — {vw} statt {vl}.",
    aTie: "Beide sind hier praktisch gleich.",
    recommend: "Unsere Empfehlung: {w} — {sw}/100 gegenüber {sl}/100 insgesamt.",
    recommendTie: "Insgesamt Gleichstand ({sa} vs {sb}) — es kommt auf deine Prioritäten an.",
  },
};

/** Compare-QA strings for a language, falling back to English. */
export function compareQA(lang?: string): CompareQAStrings {
  return (lang && L[lang]) || L.en;
}
