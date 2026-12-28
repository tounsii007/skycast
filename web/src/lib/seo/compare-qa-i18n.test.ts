import { describe, it, expect } from "vitest";
import { compareQA, compareQaItems, type CompareQaSide } from "./compare-qa-i18n";
import { TRANSLATION_LANGS, BCP47 } from "./i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { fmtPercent } from "@/lib/units";

// The strings live in i18n-extra now, so a test reads them the way a server component does.
const dict = (lang: string) => (key: string) => tstr(lang, key);

const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const NBSP = "\u00a0";
const KEYS = [
  "heading", "qWarm", "aWarm", "qDry", "aDry", "qWind", "aWind",
  "qUv", "aUv", "qHumid", "aHumid", "aTie", "recommend", "recommendTie",
] as const;

const side = (label: string, o: Partial<CompareQaSide> = {}): CompareQaSide => ({
  label, temp: 20, precip: 10, wind: 8, uv: 4, humidity: 50, score: 70, ...o,
});
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");

describe("compare key questions", () => {
  it("ships every string in every SEO language", () => {
    const gaps: string[] = [];
    for (const lang of LANGS) {
      const t = compareQA(dict(lang));
      // compareQA falls back to English, so a missing language is caught by comparing objects.
      if (lang !== "en" && t === compareQA(dict("en"))) gaps.push(`${lang} falls back to en`);
      for (const k of KEYS) if (!t[k]?.trim()) gaps.push(`${lang}.${k}`);
    }
    expect(gaps).toEqual([]);
  });

  it("keeps the placeholders of every answer identical to English", () => {
    const drift: string[] = [];
    for (const lang of LANGS) {
      const t = compareQA(dict(lang));
      const en = compareQA(dict("en"));
      for (const k of KEYS) {
        if (k === "heading") continue;
        if (tokens(t[k]) !== tokens(en[k])) drift.push(`${lang}.${k}: ${tokens(t[k])} vs ${tokens(en[k])}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("no longer restates the comfort score in the recommendation", () => {
    // The verdict under the H1 and the first FAQ answer both give the 0–100 score. Measured live
    // on 26.08.2026 the key-questions block gave it twice more, so 98 of 123 sampled pages
    // carried the same winner-and-score claim in four separate prose blocks.
    const offenders: string[] = [];
    for (const lang of LANGS) {
      const t = compareQA(dict(lang));
      for (const k of ["recommend", "recommendTie"] as const) {
        if (/\{s[wlab]\}/.test(t[k])) offenders.push(`${lang}.${k}: score placeholder`);
        if (t[k].includes("/100")) offenders.push(`${lang}.${k}: literal /100`);
      }
      if (!/\{nw\}/.test(t.recommend) || !/\{nl\}/.test(t.recommend)) offenders.push(`${lang}.recommend: no split`);
      if (!/\{na\}/.test(t.recommendTie) || !/\{nb\}/.test(t.recommendTie)) offenders.push(`${lang}.recommendTie: no split`);
    }
    expect(offenders).toEqual([]);
  });

  it("asks about humidity, a measure the prose never used to mention", () => {
    for (const lang of LANGS) {
      const t = compareQA(dict(lang));
      expect(t.qHumid, lang).toBeTruthy();
      expect(tokens(t.qHumid), lang).toBe("{a},{b}");
      expect(tokens(t.aHumid), lang).toBe("{vl},{vw},{w}");
    }
  });

  it("counts the split so it always adds up", () => {
    const r = compareQaItems(dict("en"), "en", "metric",
      side("A", { temp: 25, precip: 5, wind: 4, uv: 3, humidity: 40 }),
      side("B", { temp: 18, precip: 60, wind: 20, uv: 8, humidity: 80 }));
    expect(r.items).toHaveLength(5);
    expect(r.aWins).toBe(5);
    expect(r.bWins).toBe(0);

    // Identical sides: every measure ties, so neither takes anything.
    const t = compareQaItems(dict("en"), "en", "metric", side("A"), side("B"));
    expect(t.aWins + t.bWins).toBe(0);
    expect(t.items.every((i) => i.a === compareQA(dict("en")).aTie.replace("{a}", "A").replace("{b}", "B"))).toBe(true);

    // A mixed pair: the counts never exceed the five measures.
    const m = compareQaItems(dict("en"), "en", "metric",
      side("A", { temp: 25, precip: 60, wind: 4, uv: 8, humidity: 80 }),
      side("B", { temp: 18, precip: 5, wind: 20, uv: 3, humidity: 40 }));
    expect(m.aWins + m.bWins).toBeLessThanOrEqual(5);
    expect(m.aWins).toBe(2);
    expect(m.bWins).toBe(3);
  });

  it("writes the percent sign the way each language does", () => {
    // 28 of the 34 take a NO-BREAK space, six set it tight. The sign is glued on in code here,
    // which is why the house rule's own gate could not see it: the German page read
    // "92% statt 100%" where its prose rule says "92 %".
    const tight = new Set(["en", "ja", "ko", "zh", "ar", "fa"]);
    for (const lang of LANGS) {
      const tag = BCP47[lang] ?? lang;
      const { items } = compareQaItems(dict(lang), tag, "metric",
        side("A", { precip: 92 }), side("B", { precip: 100 }));
      const dry = items[1].a;
      if (tight.has(lang)) {
        expect(dry, lang).toMatch(/92%/);
        expect(dry, lang).not.toContain(`92${NBSP}%`);
      } else {
        expect(dry, lang).toContain(`92${NBSP}%`);
      }
    }
  });

  it("formats a percentage per language", () => {
    expect(fmtPercent(45, "en")).toBe("45%");
    expect(fmtPercent(45, "de")).toBe(`45${NBSP}%`);
    expect(fmtPercent(45, "de-DE")).toBe(`45${NBSP}%`);
    expect(fmtPercent(45, "ja")).toBe("45%");
    expect(fmtPercent(45, "ar")).toBe("45%");
  });

  it("leaves no placeholder unfilled in any language", () => {
    const leaks: string[] = [];
    for (const lang of LANGS) {
      const { items } = compareQaItems(dict(lang), BCP47[lang] ?? lang, "metric",
        side("Aplace", { temp: 25 }), side("Bplace", { temp: 18 }));
      for (const i of items) {
        if (/\{\w+\}/.test(i.q)) leaks.push(`${lang} q: ${i.q}`);
        if (/\{\w+\}/.test(i.a)) leaks.push(`${lang} a: ${i.a}`);
      }
    }
    expect(leaks.slice(0, 5)).toEqual([]);
  });
});

describe("compare-qa — der Sieger je Frage ist der, den die Antwort nennt", () => {
  // Das Siegerzeichen in der zugeklappten Zeile (CompareView) zeigt `winner`; der Satz darunter
  // nennt einen Ort beim Namen. Zeigen die beiden auf verschiedene Staedte, widerspricht die
  // Seite sich selbst — und zwar sichtbar, weil beides nebeneinander steht.
  it("in jeder Sprache und fuer jede der fuenf Fragen", () => {
    let checked = 0;
    for (const lang of LANGS) {
      const { items } = compareQaItems(dict(lang), BCP47[lang] ?? lang, "metric",
        // Fuenf Groessen, fuenf klare Abstaende, kein Gleichstand: waermer A, trockener B,
        // windstiller B, niedrigeres UV A, trockenere Luft B.
        side("Aplace", { temp: 28, precip: 70, wind: 30, uv: 2, humidity: 85 }),
        side("Bplace", { temp: 14, precip: 10, wind: 6, uv: 9, humidity: 40 }));
      const expected = ["a", "b", "b", "a", "b"];
      items.forEach((it, i) => {
        expect(it.winner, `${lang} #${i}`).toBe(expected[i]);
        const named = it.winner === "a" ? "Aplace" : "Bplace";
        const other = it.winner === "a" ? "Bplace" : "Aplace";
        expect(it.a, `${lang} #${i} nennt ${named}`).toContain(named);
        // Und der Verlierer steht NICHT im Satz — sonst sagt die Zeile nichts aus.
        expect(it.a, `${lang} #${i} nennt ${other} nicht`).not.toContain(other);
        checked++;
      });
    }
    expect(checked).toBe(LANGS.length * 5);
  });

  it("ein Gleichstand kuert niemanden", () => {
    const { items, aWins, bWins } = compareQaItems(dict("en"), "en", "metric",
      side("Aplace", { temp: 20, precip: 30, wind: 12, uv: 4, humidity: 60 }),
      side("Bplace", { temp: 20.2, precip: 30.5, wind: 12.4, uv: 4.2, humidity: 61 }));
    expect(items.map((i) => i.winner)).toEqual(["none", "none", "none", "none", "none"]);
    expect([aWins, bWins]).toEqual([0, 0]);
  });
});
