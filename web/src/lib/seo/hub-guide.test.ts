import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { HUB_GUIDE_EN, type GuideContent, type HubView } from "@/components/seo/hub-guide-content";
import { HUB_GUIDE_DE } from "@/lib/seo/hub-guide-de";
import { HUB_GUIDE_LANGS, hasHubGuide } from "@/components/seo/HubGuide";

// Waechter zum Befund vom 02.10.2026: der Lesehilfe-Block stand nur auf den drei `(en)`-Routen und
// war hartes Englisch. Die lokalisierten Zwillinge verloren dadurch rund die Haelfte ihres
// Inhalts (/de/air-quality 412 gegen 747 Woerter, /de/pollen 354 gegen 668, /de/climate 344 gegen
// 661) — auf Ansichten, die in 34 Sprachen stehen.
//
// Zwei Dinge koennen hier lautlos zurueckfallen: eine Sprachfassung, die in Wahrheit die englische
// ist (Kopie statt Uebersetzung), und eine Route, die den Block wieder verliert.

const VIEWS: HubView[] = ["air-quality", "pollen", "climate", "flood-risk", "river-weather"];
const TABLES: Array<[string, Record<HubView, GuideContent>]> = [
  ["en", HUB_GUIDE_EN],
  ["de", HUB_GUIDE_DE],
];

/** Jedes Textfeld eines Eintrags, flach — damit keine Pruefung ein Feld uebersieht. */
function fields(c: GuideContent): Array<[string, string]> {
  return [
    ["heading", c.heading],
    ...c.lead.map((p, i) => [`lead[${i}]`, p] as [string, string]),
    ...(c.scaleTitle ? ([["scaleTitle", c.scaleTitle]] as Array<[string, string]>) : []),
    ...(c.bands ?? []).flatMap((b, i) => [
      [`bands[${i}].label`, b.label],
      [`bands[${i}].range`, b.range],
      [`bands[${i}].note`, b.note],
    ] as Array<[string, string]>),
    ["termsTitle", c.termsTitle],
    ...c.terms.flatMap((t, i) => [
      [`terms[${i}].term`, t.term],
      [`terms[${i}].def`, t.def],
    ] as Array<[string, string]>),
    ["sourceTitle", c.sourceTitle],
    ["source", c.source],
  ];
}

describe("HubGuide — Sprachtabellen", () => {
  it("fuehrt jede Sprache alle fuenf Ansichten, und keine davon leer", () => {
    for (const [lang, table] of TABLES) {
      for (const view of VIEWS) {
        const c = table[view];
        expect(c, `${lang}/${view} fehlt`).toBeTruthy();
        for (const [name, value] of fields(c)) {
          expect(typeof value, `${lang}/${view}.${name}`).toBe("string");
          expect(value.trim().length, `${lang}/${view}.${name} ist leer`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("hat in jeder Sprache dieselbe STRUKTUR wie die englische Vorlage", () => {
    // Sonst faellt eine Sprache still auf weniger Stufen oder weniger Begriffe zurueck, und der
    // Zwilling ist wieder kuerzer als das Original — nur diesmal unauffaellig.
    for (const [lang, table] of TABLES) {
      for (const view of VIEWS) {
        const en = HUB_GUIDE_EN[view];
        const c = table[view];
        expect(c.lead.length, `${lang}/${view}: Absaetze`).toBe(en.lead.length);
        expect(c.bands?.length ?? 0, `${lang}/${view}: Stufen`).toBe(en.bands?.length ?? 0);
        expect(c.terms.length, `${lang}/${view}: Begriffe`).toBe(en.terms.length);
      }
    }
  });

  it("ist in einer Fremdsprache KEINE Kopie des Englischen", () => {
    // Die Falle, gegen die das hier steht: eine „Uebersetzung", die in Wahrheit die Vorlage ist.
    // Der Zeitraum („Jan–Apr") und chemische Formeln („O₃") duerfen uebereinstimmen, Fliesstext
    // nicht. Geprueft werden deshalb nur die Felder, die Saetze tragen.
    const prose = new Set(["heading", "termsTitle", "sourceTitle", "source"]);
    for (const [lang, table] of TABLES) {
      if (lang === "en") continue;
      for (const view of VIEWS) {
        const en = new Map(fields(HUB_GUIDE_EN[view]));
        for (const [name, value] of fields(table[view])) {
          const isProse = prose.has(name) || name.startsWith("lead") || name.endsWith(".note") || name.endsWith(".def");
          if (!isProse) continue;
          expect(value, `${lang}/${view}.${name} ist unuebersetzt`).not.toBe(en.get(name));
        }
      }
    }
  });

  it("meldet ueber hasHubGuide genau die Sprachen, fuer die eine Tabelle vorliegt", () => {
    expect(new Set(HUB_GUIDE_LANGS)).toEqual(new Set(TABLES.map(([l]) => l)));
    for (const [lang] of TABLES) expect(hasHubGuide(lang)).toBe(true);
    // Eine Sprache OHNE Fassung bekommt den Block nicht — lieber kein Block als ein englischer
    // unter fremdem hreflang.
    for (const other of ["fr", "es", "ja", "ar", ""]) expect(hasHubGuide(other)).toBe(false);
  });
});

describe("HubGuide — Verdrahtung", () => {
  const ROUTES = VIEWS.flatMap((v) => [
    [`src/app/(en)/${v}/page.tsx`, 'lang="en"'],
    [`src/app/(intl)/[lang]/${v}/page.tsx`, "lang={lang}"],
  ]);

  it("steht auf BEIDEN Routen aller fuenf Ansichten, mit Sprache", () => {
    let checked = 0;
    for (const [route, langAttr] of ROUTES) {
      expect(existsSync(route), `${route} fehlt`).toBe(true);
      const src = readFileSync(route, "utf8");
      expect(src, `${route}: <HubGuide> fehlt`).toContain("<HubGuide");
      expect(src, `${route}: HubGuide ohne ${langAttr}`).toContain(`<HubGuide view=`);
      expect(src.includes(`${langAttr} />`), `${route}: HubGuide ohne ${langAttr}`).toBe(true);
      checked++;
    }
    expect(checked).toBe(10);
  });
});
