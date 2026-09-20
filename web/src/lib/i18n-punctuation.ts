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
