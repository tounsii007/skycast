// Die letzten zwei Familien der Vollpruefung vom 04.10.2026: der Copilot und die 432
// Bundesland- bzw. Landes-Themen.
//
// COPILOT. `CopilotL10n.g()` ist `t[lang]?.[k] ?? t.en[k] ?? k` — also genau die Form, die die
// drei Lecks dieser Runde erzeugt hat: das Sprachtor (`SUPPORTED`) gilt per SPRACHE, der
// Rueckfall per SCHLUESSEL. Eine spaeter ergaenzte Phrase ist damit in 34 Sprachen englisch,
// ohne dass irgendein Tor zugeht. copilot-i18n.coverage.test.ts zaehlt Schluessel; hier wird
// gefragt, ob der Wert UEBERSETZT ist.
//
// BUNDESLAND. Geprueft wird `t.copy[lang]`, nicht WHOLE_COUNTRY_EXTRA. Die Tabelle ist
// slug -> lang -> Vorlage (meine erste Sonde las sie als lang -> slug und meldete 322
// "Sprachen"), und die inline geschriebene Fassung gewinnt ohnehin gegen sie. Ein Thema OHNE
// Eintrag ist kein Leck: es kanonisiert auf Englisch — das sind die 110 von 432, die als
// Inhaltslauf offen stehen. Das Leck waere: Eintrag vorhanden, also nativer /<lang>-Zwilling
// mit hreflang und Sitemap-Zeile, und der Text ist trotzdem englisch.
//
// Das Kriterium (gleich dem englischen UND in >= 3 nicht lateinisch schreibenden Sprachen) ist
// in locale-family-leak.guard.test.ts gegen zwei erfundene Familien belegt.
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { CopilotL10n, COVERAGE } from "@/lib/copilot-i18n";
import { BUNDESLAND_TOPICS } from "./bundesland-news";

const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;
const SURE_AT = 3;

const relevant = (s: unknown): s is string =>
  typeof s === "string" && s.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;

const L = (l: string) => new CopilotL10n(l);

const GROUPS: Array<{ name: string; get: (c: CopilotL10n, k: string) => string; table: Record<string, Record<string, string>>; min: number }> = [
  { name: "phrases", get: (c, k) => c.p(k), table: COVERAGE.PHRASES as never, min: 115 },
  { name: "condition", get: (c, k) => c.condition(k), table: COVERAGE.COND as never, min: 7 },
  { name: "uv", get: (c, k) => c.uv(k), table: COVERAGE.UVB as never, min: 4 },
  { name: "aqi", get: (c, k) => c.aqi(k), table: COVERAGE.AQIB as never, min: 6 },
  { name: "pollen", get: (c, k) => c.pollenLevel(k), table: COVERAGE.POLLEN as never, min: 4 },
];

describe.each(GROUPS)("copilot $name", (g) => {
  const keys = Object.keys(g.table.en ?? {});

  it("findet den englischen Quellvorrat ueberhaupt", () => {
    const rel = keys.filter((k) => relevant(g.get(L("en"), k))).length;
    expect(rel, `copilot/${g.name}: nur ${rel} relevante von ${keys.length}`).toBeGreaterThanOrEqual(g.min);
    expect(COVERAGE.SUPPORTED.size, "unterstuetzte Sprachen").toBeGreaterThanOrEqual(30);
  });

  it("kein Wert ist in >= 3 nicht-lateinischen Sprachen englisch", () => {
    const en = L("en");
    const lecks: string[] = [];
    for (const k of keys) {
      const v = g.get(en, k);
      if (!relevant(v)) continue;
      const nl = NON_LATIN.filter((l) => g.get(L(l), k) === v);
      if (nl.length >= SURE_AT) lecks.push(`${k} (${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 56)}`);
    }
    expect(lecks, `copilot/${g.name}:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

describe("bundesland-Themen", () => {
  const FIELDS = ["title", "label", "metaTitle", "metaDesc"] as const;
  const copyOf = (t: (typeof BUNDESLAND_TOPICS)[number]) => t.copy as unknown as Record<string, Record<string, unknown>>;

  it("es gibt genug vorhandene Eintraege, um etwas zu messen", () => {
    let present = 0;
    for (const t of BUNDESLAND_TOPICS) {
      const c = copyOf(t);
      for (const l of NON_LATIN) if (c[l]) present++;
    }
    expect(BUNDESLAND_TOPICS.length, "Themen").toBeGreaterThanOrEqual(400);
    expect(present, "Thema/Sprache-Paare mit eigener Fassung in nicht-lateinischer Schrift").toBeGreaterThanOrEqual(2500);
    expect(SEO_LANGS.length).toBeGreaterThanOrEqual(30);
  });

  it("ein vorhandener Eintrag ist nicht englisch geblieben", () => {
    const lecks: string[] = [];
    for (const t of BUNDESLAND_TOPICS) {
      const c = copyOf(t);
      if (!c.en) continue;
      for (const f of FIELDS) {
        const v = c.en[f];
        if (!relevant(v)) continue;
        // Fehlender Eintrag = kanonisiert auf Englisch, kein Leck.
        const nl = NON_LATIN.filter((l) => c[l] && c[l][f] === v);
        if (nl.length >= SURE_AT) lecks.push(`${t.slug}.${f} (${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 48)}`);
      }
    }
    expect(lecks, `bundesland:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
