import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { labelSep, labelColon } from "./i18n-punctuation";

/**
 * DIE FUGE ZWISCHEN ETIKETT UND WERT GEHOERT DER SPRACHE, NICHT DEM BAUTEIL.
 *
 * Gefunden am 04.10.2026: 164 Stellen in 40 Bauteilen setzten „Etikett: Wert" erst beim
 * Rendern zusammen und trugen das Fugenzeichen als ASCII `": "` fest im Quelltext —
 *
 *     {cur.cloudBaseM != null && <div ...>{p("cloudBase")}: {m(cur.cloudBaseM)}</div>}
 *
 * — womit auf den franzoesischen Seiten „Base des nuages: 1 750 m" stand. Das
 * Franzoesische verlangt dort ein GESCHUETZTES Leerzeichen vor dem Doppelpunkt
 * („Base des nuages : 1 750 m"), damit kein Zeilenumbruch ihn an den Zeilenanfang stellt.
 *
 * WARUM DAS JAHRELANG UNENTDECKT BLIEB — und warum es diesen zweiten Waechter braucht:
 * `seo/typography.guard.test.ts` prueft dieselbe Regel und haelt sie bei 100 %, liest aber
 * nur seine FILES-Liste, also die Sprachtabellen. Die franzoesische Tabelle schreibt
 * „Données\u00a0: Open-Meteo" ueberall korrekt; den Doppelpunkt, den ein .tsx erst beim
 * Rendern anfuegt, gibt es als Literal nirgends. Er lag damit ausserhalb jedes Bereichs,
 * den irgendein Waechter gelesen hat. Dieser hier liest den CODE statt des Korpus.
 *
 * ER PRUEFT NUR src/components. Unter src/lib traegt dieselbe Zeichenfolge auch die
 * SPRACHTABELLEN selbst (`faqTodayA: (c, cond) => \`Hoy en ${c}: ${cond}…\``), und dort ist
 * der blanke Doppelpunkt fuer 33 der 34 Sprachen richtig — eine Formregel kann die beiden
 * Faelle nicht unterscheiden. Fuer die Tabellen ist typography.guard.test.ts zustaendig;
 * die zwei Code-Fugen, die es unter src/lib wirklich gibt (legend.ts, copilot-engine.ts),
 * nennt das zweite Tor unten namentlich und haelt sie auf `labelSep` fest.
 */

const COMPONENTS = "src/components";
/** Die beiden Fugen unter src/lib, die der CODE setzt — nicht die Sprachtabellen. */
const LIB_SITES = ["src/lib/legend.ts", "src/lib/copilot-engine.ts"];

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(p);
  }
  return out;
}

/** Entfernt Kommentare, ERHAELT aber die Zeilenzaehlung: eine Fundstelle, die man an der
 *  gemeldeten Zeile nicht findet, ist keine Fundstelle. Jeder entfernte Block wird darum
 *  durch Leerraum gleicher Zeilenzahl ersetzt, eine `//`-Zeile wird geleert statt gestrichen.
 *
 *  FALLE: die Prosa in diesen Bauteilen ZITIERT den Defekt, um ihn zu begruenden — der
 *  Kommentar in i18n-punctuation.ts zeigt `{p("cloudBase")}: {m(...)}` woertlich. Ohne das
 *  Entfernen meldet der Waechter die Begruendung als offenen Fehler. */
function stripComments(src: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  return src
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank) // JSX-Kommentar
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .split(/\r?\n/)
    .map((l) => (l.trim().startsWith("//") ? "" : l))
    .join("\n");
}

/**
 * Die Fundstellen einer Quelle. Zwei Formen, weil derselbe Defekt zwei Schreibweisen hat:
 *
 *  • TEMPLATE  `` `${p("x")}: ${wert}` `` — im Bauteil immer eine Etikett-Wert-Fuge.
 *    Gemessen am 04.10.2026 ueber alle 320 .tsx: 111 Treffer, kein einziger Fehlalarm.
 *  • JSX       `{p("x")}: {wert}` — hier MUSS gefiltert werden, denn dieselben vier Zeichen
 *    stehen auch in jeder TypeScript-Typannotation (`function F({ dense }: { dense: boolean })`).
 *    Ein Typ nennt hinter der Klammer einen Eigenschaftsnamen mit `:` oder `?:`, oder die
 *    Annotation laeuft mehrzeilig weiter und die Zeile endet. Beides wird uebergangen; was
 *    bleibt, ist sichtbarer JSX-Text. Dieselbe Messung: 20 Treffer, kein Fehlalarm.
 */
export function findHardColons(src: string, file: string): string[] {
  const code = stripComments(src);
  const hits: string[] = [];
  code.split(/\r?\n/).forEach((line, i) => {
    const at = `${file}:${i + 1}`;
    for (const m of line.matchAll(/\}: \$\{/g)) {
      hits.push(`${at}  …${line.slice(Math.max(0, m.index - 36), m.index + 8).trim()}…`);
    }
    for (const m of line.matchAll(/\}: \{/g)) {
      const after = line.slice(m.index + 4);
      if (/^\s*[A-Za-z_$][\w$]*\s*\??:/.test(after)) continue; // Typannotation
      if (/^\s*$/.test(after)) continue; // mehrzeilige Typannotation
      hits.push(`${at}  …${line.slice(Math.max(0, m.index - 36), m.index + 8).trim()}…`);
    }
  });
  return hits;
}

// ── Selbstbefund ────────────────────────────────────────────────────────────
// Eine runde Null ist von einem Waechter, der nichts liest, nicht zu unterscheiden. Die
// Sonde traegt beide Formen des Defekts UND beide Formen des Fehlalarms, den er nicht
// melden darf.
describe("der Waechter selbst", () => {
  const PROBE = [
    'function Clouds({ dense }: { dense: boolean }) {',          // Typannotation, kein Fund
    'export function Card({',
    '  label,',
    '}: {',                                                       // mehrzeilig, kein Fund
    '  label: string;',
    '}) {',
    '  const sub = `${p("et0Short")}: ${mm(x)}`;',                // Template, Fund
    '  return <div>{p("airTemp")}: {deg(c.tempC, 0)}</div>;',     // JSX, Fund
    '}',
  ].join("\n");

  it("sieht beide Formen des Defekts", () => {
    const hits = findHardColons(PROBE, "probe.tsx");
    expect(hits).toHaveLength(2);
    expect(hits[0]).toContain("probe.tsx:7");
    expect(hits[1]).toContain("probe.tsx:8");
  });

  it("haelt die Typannotationen fuer unverdaechtig", () => {
    const only = ['function C({ dense }: { dense: boolean }) {}', '}: {', '  a?: string;'].join("\n");
    expect(findHardColons(only, "probe.tsx")).toEqual([]);
  });

  it("liest den Quelltext, nicht die Prosa darueber", () => {
    const quoted = ['// Falsch war: `${p("x")}: ${v}`', '/* und {p("y")}: {w} */', 'const ok = 1;'].join("\n");
    expect(findHardColons(quoted, "probe.tsx")).toEqual([]);
  });

  it("greift wirklich ins Verzeichnis", () => {
    expect(walk(COMPONENTS).length).toBeGreaterThan(250); // sind zurzeit 320
  });
});

describe("die Fuge zwischen Etikett und Wert", () => {
  it("setzt im Franzoesischen das geschuetzte Leerzeichen, sonst den blanken Doppelpunkt", () => {
    expect(labelSep("fr")).toBe("\u00a0: ");
    expect(labelSep("fr-FR")).toBe("\u00a0: "); // die Diagramm-Bauteile reichen nur das BCP-47-Tag durch
    expect(labelSep("fr-CA")).toBe("\u00a0: ");
    // Die Hausform ist U+00A0, nicht das schmale U+202F.
    expect(labelSep("fr")).not.toContain("\u202f");
    for (const l of ["en", "de", "es", "it", "pt", "nl", "ca", "ja", "zh", "ar", "tr", "xx"]) {
      expect(labelSep(l), l).toBe(": ");
    }
  });

  it("traegt die Regel auch in die Satz-Fuge", () => {
    expect(labelColon("Base des nuages", "1 750 m", "fr")).toBe("Base des nuages\u00a0: 1 750 m");
    expect(labelColon("Cloud base", "1,750 m", "en")).toBe("Cloud base: 1,750 m");
    // Japanisch bleibt beim vollbreiten Doppelpunkt — dort ist es ein Satz.
    expect(labelColon("月", "低い", "ja")).toBe("月：低い");
  });

  it("baut keine Zeile mit zwei Leerzeichen vor dem Doppelpunkt", () => {
    // Die naechstliegende Regression: ein Bauteil, das die Fuge nimmt UND das alte
    // Leerzeichen stehen laesst. Der Wert kommt dann mit „Etikett  : Wert" heraus.
    expect(`Base${labelSep("fr")}1 750 m`).not.toMatch(/\s\u00a0|\u00a0 :/);
  });

  it("laesst in src/components keinen festverdrahteten Doppelpunkt stehen", () => {
    const bad: string[] = [];
    for (const f of walk(COMPONENTS)) {
      bad.push(...findHardColons(readFileSync(f, "utf8"), f.replace(/\\/g, "/")));
    }
    expect(bad.slice(0, 15).join("\n")).toBe("");
  });

  it("laesst auch die zwei Code-Fugen unter src/lib nicht zurueckfallen", () => {
    for (const f of LIB_SITES) {
      const src = stripComments(readFileSync(f, "utf8"));
      expect(src, `${f} fuegt ohne labelSep`).toContain("labelSep(");
      expect(src.match(/\}: \$\{/g) ?? [], `${f} traegt noch eine ASCII-Fuge`).toEqual([]);
    }
  });
});
