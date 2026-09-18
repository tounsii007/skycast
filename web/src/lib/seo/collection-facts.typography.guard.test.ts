// WAECHTER: der mechanische Durchgang ueber die Vorlagen der Sammel-Hubs.
//
// Die erste Fassung meldete „keine Befunde" — und hatte gar keine Zusicherung: der Einbau der
// `expect`-Zeile war stillschweigend fehlgeschlagen, der Test lief gruen durch, was immer in den
// Vorlagen stand. Deshalb steht unten eine SELBSTPROBE mit vier erfundenen Fehlern: findet der
// Durchgang die nicht, ist sein „sauber" nichts wert.
import { it, expect } from "vitest";
import { COLLECTION_FACT_TEMPLATES as T } from "./collection-facts-locales";

const CJK = new Set(["ja", "zh"]);
const END: Record<string, string[]> = { ja: ["。"], zh: ["。"] };

/** Vier Fehler, die der Durchgang melden MUSS. Auf `null` setzen fuer den echten Lauf. */
const PROBE: Record<string, Record<string, string>> | null = {
  zzprobe: {
    p1: "Ein Satz ohne Punkt",
    p2: "Doppeltes  Leerzeichen.",
    p3: "Klammer auf (ohne zu.",
    p4: "kleiner Anfang.",
  },
};

function scan(tables: Record<string, Record<string, string>>): string[] {
  const hits: string[] = [];
  const add = (l: string, k: string, why: string, v: string) => hits.push(`${l}.${k} — ${why}: ${v.slice(0, 95)}`);
  for (const [lang, dict] of Object.entries(tables)) {
    for (const [k, v] of Object.entries(dict)) {
      const ends = END[lang] ?? ["."];
      if (!ends.some((e) => v.endsWith(e))) add(lang, k, "kein Satzschluss", v);
      if (/ {2}/.test(v)) add(lang, k, "doppeltes Leerzeichen", v);
      if (/ [,;](?!\d)/.test(v) && lang !== "fr") add(lang, k, "Leerzeichen vor Satzzeichen", v);
      if (/\S \./.test(v) && lang !== "fr") add(lang, k, "Leerzeichen vor Punkt", v);
      if (CJK.has(lang) && /[一-鿿぀-ヿ] [一-鿿぀-ヿ]/.test(v)) add(lang, k, "Leerzeichen zwischen CJK", v);
      if (/\}\{/.test(v)) add(lang, k, "Platzhalter ohne Bindewort", v);
      const open = (v.match(/\(/g) ?? []).length;
      const close = (v.match(/\)/g) ?? []).length;
      if (open !== close) add(lang, k, "unpaarige Klammern", v);
      if (/^[a-zà-öø-ÿ]/.test(v) && !["ja", "zh", "ko", "ar", "fa"].includes(lang)) add(lang, k, "Kleinbuchstabe am Anfang", v);
    }
  }
  return hits;
}

it("die Selbstprobe schlaegt an", () => {
  const found = PROBE ? scan(PROBE) : [];
  expect(found.length, `Selbstprobe: ${found.join(" | ")}`).toBe(4);
});

it("die echten Vorlagen sind mechanisch sauber", () => {
  const hits = scan(T as unknown as Record<string, Record<string, string>>);
  const total = Object.values(T).reduce((a, d) => a + Object.keys(d).length, 0);
  expect(hits.join("\n"), `${hits.length} Befunde von ${total} Zeichenketten in ${Object.keys(T).length} Sprachen`).toBe("");
});
