import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// French word choices that came out of a generator rather than out of French, and that a
// linter can hold because the right form is not a matter of taste.
//
// They are kept OUT of typography.guard.test.ts on purpose: that file gates 34 languages and
// is edited by every language campaign at once. A rule that belongs to one language belongs in
// that language's own file.

/** The value half of `"English key": "French value",` — the key is English and stays English. */
function frValues(path: string): Array<{ key: string; value: string; line: number }> {
  const out: Array<{ key: string; value: string; line: number }> = [];
  const lines = readFileSync(path, "utf8").split("\n");
  lines.forEach((l, i) => {
    const m = /^\s*"((?:[^"\\]|\\.)*)":\s*"((?:[^"\\]|\\.)*)",?\s*$/.exec(l);
    if (m) out.push({ key: m[1], value: m[2], line: i + 1 });
  });
  return out;
}

const TABLES = [
  resolve(__dirname, "blurb-locales", "fr.ts"),       // beach / ski / surf detail pages
  resolve(__dirname, "..", "travel-blurbs-data-fr.ts"), // travel explorer cards
];

describe("French lexicon", () => {
  it("reads the tables it claims to guard", () => {
    for (const t of TABLES) expect(frValues(t).length).toBeGreaterThan(3000);
  });

  it("does not compound a French noun with the English 'resort'", () => {
    // "Baie-resort", "Sables-resort", "Bande-resort", "Rivage-resort" are "resort bay / sands /
    // strip / shore" with a hyphen where the translation should have been. French says
    // *balnéaire* for the adjective and *station* when the resort itself is the subject — which
    // the beach-page table already did, while the travel cards carried 53 of these.
    //
    // The word is not banned as such ("un resort" exists in travel writing); what is banned is
    // the compound, and the bare noun standing in for *station*.
    const bad: string[] = [];
    for (const t of TABLES) {
      for (const { key, value, line } of frValues(t)) {
        if (!/(?<![\p{L}])[Rr]esorts?(?![\p{L}])/u.test(value)) continue;
        bad.push(`${t.split(/[\\/]/).pop()}:${line}  "${key}" → "${value}"`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("names the sport kitesurf, not the toy on a string", () => {
    // "kite" in a surf tagline is kitesurf. One table had rendered it "cerf-volant" — the kite
    // a child flies — on a Swedish coast known for kitesurfing.
    const bad: string[] = [];
    for (const t of TABLES) {
      for (const { key, value, line } of frValues(t)) {
        if (!/\bkite\b/i.test(key)) continue;
        if (!/cerf-volant/.test(value)) continue;
        // "kite buggy" really is a *char à cerf-volant* — that one is the toy's own compound.
        if (/char à cerf-volant/.test(value)) continue;
        bad.push(`${t.split(/[\\/]/).pop()}:${line}  "${key}" → "${value}"`);
      }
    }
    expect(bad.join("\n")).toBe("");
  });
});
