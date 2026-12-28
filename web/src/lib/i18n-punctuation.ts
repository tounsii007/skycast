// Satzzeichen, die der CODE setzt — nicht die Übersetzung.
//
// Einige Ansichten bauen ihren Satz erst beim Rendern zusammen: die übersetzte Vorlage trägt
// einen Platzhalter, und das Bauteil füllt ihn mit einer Liste, die es selbst verbunden hat.
// Die Fugenzeichen standen dabei fest im Bauteil und waren damit in allen 34 Sprachen dieselben
// — `", "`, `"; "`, `" ("`, `")"`. Für die lateinischen Sprachen ist das richtig; im Japanischen
// entsteht daraus ein Satz mit halbbreiter Zeichensetzung mitten im Fließtext:
//
//     本日東京の空気中の花粉は主にスギ, ヒノキ, イネ科です。
//     …負荷は猛暑日 (大幅に増加), 熱帯夜 (大幅に増加)です。
//
// `seo/cjk-punctuation.guard.test.ts` nennt genau das einen Defekt und nicht eine Variante
// („renders with Latin spacing metrics and reads as machine output"), prüft aber nur
// Stringliterale — diese Sätze gibt es als Literal nirgends, sie entstehen erst hier.
//
// Zwei japanische Muttersprachler haben die Stellen unabhängig gelesen (20.09.2026) und beide
// dieselben sechs als Defekt bestätigt; die Ortszeile unter dem Städtenamen und die
// aria-labels haben beide ausdrücklich freigegeben — dort steht kein Satz, und die Zeile ist
// breitenkritisch.
//
// ZH ist hier NICHT mitgeändert, obwohl die Konvention dieselbe wäre: für Chinesisch lag kein
// Muttersprachler-Urteil vor, und eine Sprache ohne Gegenleser anzufassen ist genau der Fehler,
// den das Haus sich abgewöhnt hat. Wer das nachholt, ändert nur die Tabellen unten.

/** Sprachen, die eine Aufzählung mit dem vollbreiten Ideographenkomma verbinden. */
const LIST_SEP: Record<string, string> = { ja: "、" };

/** Sprachen, die eine Aufzählung gleichrangiger Eigennamen mit dem Nakaguro verbinden. */
const NAME_SEP: Record<string, string> = { ja: "・" };

/** Klammerpaar, mit dem eine Einschaltung gesetzt wird. */
const PARENS: Record<string, readonly [string, string]> = { ja: ["（", "）"] };

/** Doppelpunkt innerhalb eines Satzes. */
const COLON: Record<string, string> = { ja: "：" };

/**
 * Eine Aufzählung in der Zeichensetzung der Seitensprache: „A、B、C" im Japanischen,
 * „A, B, C" überall sonst.
 *
 * Bewusst KEIN `Intl.ListFormat`: das setzt zusätzlich ein Bindewort („A, B und C"), was in
 * diesen Listen nicht gewollt ist, und seine Ausgabe weicht zwischen Node und Chromium ab —
 * in einem Client-Bauteil wäre das ein Hydrationsunterschied.
 */
export function listJoin(items: readonly string[], lang: string): string {
  return items.join(LIST_SEP[lang] ?? ", ");
}

/** Wie `listJoin`, aber für Reihen von Eigennamen und Etiketten (japanisch das Nakaguro). */
export function nameJoin(items: readonly string[], lang: string): string {
  return items.join(NAME_SEP[lang] ?? " · ");
}

/** Eine Einschaltung in Klammern, im Japanischen vollbreit und ohne Leerzeichen davor. */
export function paren(inner: string, lang: string): string {
  const p = PARENS[lang];
  return p ? `${p[0]}${inner}${p[1]}` : ` (${inner})`;
}

/** `Etikett: Wert` innerhalb eines Satzes, im Japanischen mit dem vollbreiten Doppelpunkt. */
export function labelColon(label: string, value: string, lang: string): string {
  const c = COLON[lang];
  return c ? `${label}${c}${value}` : `${label}: ${value}`;
}

/** Separator for compact labels, including the French protected space. */
export function labelSep(lang: string): string {
  return lang.split("-")[0] === "fr" ? "\u00a0: " : ": ";
}

// ── Zahlenbereiche ──────────────────────────────────────────────────────────
//
// Ein Bereich zwischen zwei Zahlen wird im Japanischen mit der Wellenlinie 〜 (U+301C)
// gezogen, nicht mit dem Halbgeviertstrich: die JMA schreibt ihre Normalperiode
// 「1991〜2020年」, und der Bestand dieses Hauses schreibt es genauso — gemessen am
// 20.09.2026 ueber alle 33'809 japanischen Werte: Skalen und Messbereiche 66 mit 〜 gegen
// 15 mit –, und `i18n-locales/ja.ts` traegt 「1991〜2020年平年比」 woertlich neben dem
// 「1991–2020年比」 aus `climate-change-locales/ja.ts`. Die – Formen standen in zh.ts, ko.ts,
// de.ts und fr.ts auf DENSELBEN Zeilennummern — Vorlagenrest, keine Wahl.
//
// Der Grund, warum das ein CODE-Problem ist und nicht nur ein Textproblem: 34 Stellen in 22
// Dateien bauen den Bereich erst beim Rendern zusammen (`${lo}–${hi}`), sprachunabhaengig.
// Auf demselben Schirm steht dann der geaenderte Satz neben einem Etikett in der alten Form.
//
// NUR ja. Fuer zh (波浪号 ～) und ko gilt vermutlich dasselbe, aber dafuer braucht es je
// einen Muttersprachler — eine Sprache ohne Gegenleser anzufassen ist genau der Fehler, den
// `listJoin` oben schon einmal vermieden hat. Wer das nachholt, ergaenzt nur die Tabelle.
//
// NICHT hierfuer: der Bereich zwischen zwei Quantil-ETIKETTEN (p10–p90), der Bindestrich in
// einem rein lateinischen Quellen-Token (「（ERA5 1991–2020）」) und der englische
// Nachschlage-SCHLUESSEL in dataset-var-loc-*.ts. Dort ist der Strich richtig.

/** Zeichen, mit dem eine Sprache zwei Zahlen zu einem Bereich zusammenzieht. */
const RANGE: Record<string, string> = { ja: "〜" };

/**
 * Das Bereichszeichen der Seitensprache. Nimmt `lang` ODER ein BCP-47-Tag ("ja-JP"):
 * die Diagramm-Bauteile reichen nur `bcp` durch, und ein Helfer, der daran vorbeigreift,
 * waere genau die stille Luecke, die er schliessen soll.
 */
export function rangeDash(lang: string): string {
  return RANGE[lang.split("-")[0]] ?? "–";
}

/** `von–bis` in der Schreibweise der Seitensprache: 「0〜100」 im Japanischen, „0–100“ sonst. */
export function numRange(from: string | number, to: string | number, lang: string): string {
  return `${from}${rangeDash(lang)}${to}`;
}

/**
 * Wie `numRange`, aber fuer einen Bereich zwischen zwei LANGEN Etiketten — zwei Datumsangaben
 * („5. Sep – 2. Okt"), zwei Monatsnamen, zwei Uhrzeiten. Lateinisch bekommt der Strich hier
 * Luft auf beiden Seiten; im Japanischen bleibt die Wellenlinie eng, weil ein halbbreites
 * Leerzeichen zwischen CJK-Glyphen dieselbe sichtbare Luecke reisst, die `paren` oben vermeidet.
 */
export function wideRange(from: string | number, to: string | number, lang: string): string {
  const d = rangeDash(lang);
  return d === "–" ? `${from} ${d} ${to}` : `${from}${d}${to}`;
}
