import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * DEUTSCH BEUGT — DIE VORLAGE DARF DAS NICHT VERLANGEN.
 *
 * `{topic}` wird durch das `label` aus wc-locales ersetzt ("Stürme in Deutschland", "Hitze in
 * Frankreich", "Bangladesch"). Dasselbe Label steht auch als OG-Eyebrow und als Chip, es kann
 * also nicht je Satzstelle gebeugt werden. Am 27.09.2026 stand deshalb auf allen 444
 * News-Seiten:
 *
 *   "Was misst die Rangliste zu Stürme in Deutschland?"   — Dativ verlangt "zu Stürmen"
 *   "Wie oft ändert sich Stürme in Deutschland?"          — Plural verlangt "ändern sich"
 *   "Woher stammt die Windgeschwindigkeit hinter Stürme…" — Dativ verlangt "hinter Stürmen"
 *
 * Und zwar nicht nur sichtbar, sondern im **FAQPage-JSON-LD**: die Saetze gehen so an Google.
 *
 * Der Ausweg ist nicht, das Label zu beugen (es steht an drei Stellen), sondern die Vorlage so
 * zu bauen, dass sie keine Beugung verlangt: `{topic}` als Titel voran, der Satz dahinter steht
 * fuer sich. Dieser Test haelt genau das fest — er prueft die deutsche Vorlagenform, nicht die
 * anderer Sprachen: im Englischen ("the {topic} ranking") ist dieselbe Stellung tadellos.
 */
const QUELLE = join(__dirname, "news-faq-locales.ts");

function deutscherBlock(): string {
  // Git can check this source out with CRLF on Windows; the prose is unchanged.
  const s = readFileSync(QUELLE, "utf8").replace(/\r\n/g, "\n");
  // `[\s\S]` statt des s-Flags (dotAll): tsconfig zielt unter es2018, wo es das noch nicht gibt.
  const m = /\n {2}de: \{([\s\S]*?)\n {2}\},\n {2}[a-z]{2}: \{/.exec(s);
  expect(m, "deutscher Sprachblock nicht gefunden").not.toBeNull();
  return m![1];
}

/** Praepositionen, die im Deutschen einen obliquen Kasus regieren. */
const PRAEPOSITIONEN = ["zu", "hinter", "für", "von", "mit", "in", "an", "auf", "über", "bei", "nach", "aus"];

describe("deutsche News-FAQ · die Vorlage darf keine Beugung von {topic} verlangen", () => {
  const de = deutscherBlock();
  const vorlagen = [...de.matchAll(/q[123]: `([^`]+)`/g)].map((m) => m[1]);

  it("es gibt ueberhaupt Vorlagen zu pruefen", () => {
    expect(vorlagen.length).toBeGreaterThanOrEqual(19 * 3);
  });

  it("kein {topic} steht hinter einer Praeposition", () => {
    const treffer = vorlagen.filter((v) =>
      PRAEPOSITIONEN.some((p) => new RegExp(`(^|\\s)${p}\\s+\\{topic\\}`).test(v)),
    );
    expect(treffer, `diese Vorlagen verlangen einen obliquen Kasus:\n${treffer.join("\n")}`).toEqual([]);
  });

  it("kein {topic} ist Subjekt eines Verbs im Singular", () => {
    // "Wie oft ändert sich {topic}?" — bricht, sobald das Label ein Plural ist. Ein Verb
    // unmittelbar VOR dem Token (mit oder ohne Reflexivpronomen) ist das Muster.
    const treffer = vorlagen.filter((v) => /\b\w+t\s+(sich\s+)?\{topic\}\s*\?/.test(v));
    expect(treffer, `diese Vorlagen kongruieren nicht mit einem Plural-Label:\n${treffer.join("\n")}`).toEqual([]);
  });

  it("jede Vorlage traegt das Token genau einmal", () => {
    for (const v of vorlagen) {
      expect(v.match(/\{topic\}/g)?.length, v).toBe(1);
    }
  });

  it("die Titelstellung liest sich mit einem Plural- UND einem Singular-Label", () => {
    // Die Gegenprobe zur Behebung: beide Faelle, die vorher auseinanderliefen.
    for (const label of ["Stürme in Deutschland", "Hitze in Frankreich", "Bangladesch"]) {
      for (const v of vorlagen) {
        const satz = v.replace("{topic}", label);
        expect(satz.startsWith(`${label}: `), `nicht in Titelstellung: ${satz}`).toBe(true);
        // Nach dem Doppelpunkt steht ein vollstaendiger Satz, der das Label nicht mehr braucht.
        expect(satz.slice(label.length + 2)).not.toContain(label);
      }
    }
  });
});
