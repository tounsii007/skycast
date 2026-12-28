import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// CompareView is a "use client" component, so everything it imports lands in the browser bundle.
//
// It used to import four 34-language string tables — the FAQ copy, the key questions, the month
// block and the continent headings — and index them by language AT RUNTIME (`L[lang]`), which no
// bundler can shake out. Measured on 26.08.2026 that was ~63 KB gzipped of locale table shipped to
// every reader so that one language could be rendered. The strings now live in i18n-extra and
// travel the way every other UI string does: the route language is seeded by the layout, any
// other is fetched from /api/i18n/<locale>. The 1.6 MB app table has been kept out of the client
// bundle this way since v1.22; these four were simply missed.
//
// This gate walks CompareView's own imports (one hop — enough, because a table big enough to
// matter is declared in the module the view names) and fails on any module that declares an
// object keyed by twenty or more two-letter language codes.
//
// SEIT 03.10.2026 LIEST ES AUCH DIE ANSICHT SELBST. Das war die Luecke: der Waechter prueft die
// importierten Module, und CompareView trug zwei eigene 34-Sprachen-Tabellen im Datei-Rumpf
// (`SUGGEST_LABELS` fuer die Ueberschrift "Weitere Staedte in {Land}", `SHARE_I18N` fuer die
// zwei Woerter am Teilen-Knopf). Beide liefen genau in die Falle, die dieser Test beschreibt —
// nur eine Dateiebene naeher, als er geschaut hat. Sie liegen jetzt in i18n-extra.
const HERE = resolve(__dirname);
const SRC = resolve(HERE, "..", "..");
const view = readFileSync(resolve(HERE, "CompareView.tsx"), "utf8");

/** Every relative/aliased import path CompareView pulls in, resolved to a file on disk. */
function importedFiles(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/^import\s+(?:type\s+)?[^"']*from\s+"([^"]+)"/gm)) {
    const spec = m[1];
    if (!spec.startsWith("@/") && !spec.startsWith(".")) continue; // node_modules: not ours to police
    const base = spec.startsWith("@/") ? resolve(SRC, spec.slice(2)) : resolve(HERE, spec);
    for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      if (existsSync(base + ext)) { out.push(base + ext); break; }
    }
  }
  return out;
}

/** How many DISTINCT two-letter language keys an object literal in this source declares. */
function languageKeys(src: string): number {
  const langs = new Set(
    [...src.matchAll(/^\s{2,4}("?)([a-z]{2})\1\s*:\s*\{/gm)].map((m) => m[2]),
  );
  return langs.size;
}

describe("CompareView's client bundle carries no language tables", () => {
  const files = importedFiles(view);

  it("finds the imports it is supposed to police", () => {
    // A silent zero here would make every assertion below vacuous.
    expect(files.length).toBeGreaterThan(10);
    expect(files.some((f) => f.endsWith("compare-faq-i18n.ts"))).toBe(true);
    expect(files.some((f) => f.endsWith("compare-qa-i18n.ts"))).toBe(true);
  });

  // seo/i18n-seo is 128 KB and does hold a 30-language table — but as its OWN export, which
  // CompareView never names: it takes `BCP47`, a small code→tag map. A separately exported const
  // that nobody imports is tree-shakeable, unlike a `const L` read from inside an exported
  // function — which is exactly what made the four compare tables unshakeable. The exemption
  // holds only while that stays true, so the test below asserts it rather than trusting it.
  const EXEMPT = new Set(["i18n-seo.ts"]);

  it("imports no module that declares 20+ language blocks", () => {
    const offenders: string[] = [];
    // Die Ansicht selbst zuerst: eine Tabelle IN der Datei kostet dasselbe wie eine importierte.
    const own = languageKeys(view);
    if (own >= 20) offenders.push(`CompareView.tsx: ${own} languages declared in the view itself`);
    for (const f of files) {
      const name = f.split(/[\\/]/).pop()!;
      if (EXEMPT.has(name)) continue;
      const n = languageKeys(readFileSync(f, "utf8"));
      if (n >= 20) offenders.push(`${f.split(/[\\/]/).slice(-2).join("/")}: ${n} languages`);
    }
    expect(offenders).toEqual([]);
  });

  it("takes only the small map from the one exempted module", () => {
    const m = /import\s*\{([^}]*)\}\s*from\s*"@\/lib\/seo\/i18n-seo"/.exec(view);
    expect(m, "CompareView no longer imports i18n-seo — drop the exemption").toBeTruthy();
    const named = m![1].split(",").map((x) => x.trim().replace(/^type\s+/, "")).filter(Boolean);
    expect(named, "a new binding from i18n-seo may drag its 30-language table in").toEqual(["BCP47"]);
  });

  it("keeps the compare copy in the app dictionary, where one language travels", () => {
    // The prefixes the four builders read. If someone re-inlines a table, these disappear.
    const faq = readFileSync(resolve(SRC, "lib/seo/compare-faq-i18n.ts"), "utf8");
    const qa = readFileSync(resolve(SRC, "lib/seo/compare-qa-i18n.ts"), "utf8");
    expect(faq).toContain('t("cfaq.');
    expect(qa).toContain('t("cqa.');
    expect(faq).not.toMatch(/^const L: Record/m);
    expect(qa).not.toMatch(/^const L: Record/m);
  });
});
