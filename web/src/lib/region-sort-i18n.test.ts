import { describe, it, expect } from "vitest";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { EXTRA } from "@/lib/i18n-extra";
import { mergedDict } from "@/lib/i18n-dict";

/**
 * Die Bedienleiste des Region-Hubs muss in JEDER Sprache beschriftet sein.
 *
 * Der Anlass: `sort.by` und `sort.warm` lagen in TRAVELSORT_EXTRA, das nur 30 der 34 Sprachen
 * fuehrt — auf /ja, /zh, /ko und /vi waere die Leiste halb englisch geblieben. Ein fehlender
 * Schluessel faellt zur Laufzeit nicht auf (der Fallback liefert stillschweigend Englisch),
 * darum wird die Vollstaendigkeit hier gepr(ue)ft statt im Betrieb bemerkt.
 */
const KEYS = ["sort.az", "sort.biggest", "sort.smallest", "sort.cold", "region.filter", "region.noMatch"] as const;
const LANGS = Object.keys(BCP47) as PageLang[];

describe("Region-Hub: Beschriftungen in allen Sprachen", () => {
  it("kennt 34 Sprachen", () => {
    expect(LANGS.length).toBe(34);
  });

  for (const key of KEYS) {
    it(`${key} ist in allen 34 Sprachen gesetzt`, () => {
      const missing = LANGS.filter((l) => !EXTRA[l]?.[key]);
      expect(missing, `fehlt in: ${missing.join(", ")}`).toEqual([]);
    });
  }

  it("uebersetzt tatsaechlich — nicht ueberall derselbe englische Text", () => {
    // "A–Z" darf sich wiederholen (viele Lateinschrift-Sprachen teilen es), die WORT-Labels nicht:
    // stuenden dort ueberall "Largest", waere der Block nur formal vollstaendig.
    for (const key of ["sort.biggest", "sort.smallest", "sort.cold", "region.filter"] as const) {
      const en = EXTRA.en?.[key];
      const sameAsEn = LANGS.filter((l) => l !== "en" && EXTRA[l]?.[key] === en);
      expect(sameAsEn, `${key} ist unuebersetzt in: ${sameAsEn.join(", ")}`).toEqual([]);
    }
  });

  it("setzt die alphabetische Ordnung in der jeweiligen SCHRIFT", () => {
    // A–Z ergibt in kyrillischer, griechischer oder arabischer Schrift keinen Sinn.
    expect(EXTRA.ru?.["sort.az"]).toBe("А–Я");
    expect(EXTRA.el?.["sort.az"]).toBe("Α–Ω");
    expect(EXTRA.ar?.["sort.az"]).toBe("أ–ي");
    expect(EXTRA.ja?.["sort.az"]).toBe("五十音順");
    expect(EXTRA.ko?.["sort.az"]).toBe("가나다순");
  });

  it("benutzt den Halbgeviertstrich, nicht den Bindestrich", () => {
    // Hausregel der Typografie-Pruefung: Spannen tragen –, keinen -.
    for (const l of LANGS) {
      const v = EXTRA[l]?.["sort.az"] ?? "";
      expect(v.includes("-"), `${l}: "${v}" nutzt einen Bindestrich`).toBe(false);
    }
  });

  it("haelt 'am waermsten' und 'am kaeltesten' im gleichen Muster", () => {
    // Die beiden Knoepfe stehen nebeneinander; brechen sie in Genus, Numerus oder Schreibung
    // auseinander ("Més càlid" / "Més fredes", "En Sıcak" / "En soğuk"), liest sich die Leiste
    // wie aus zwei Uebersetzungen zusammengesetzt — was sie vorher auch war: `sort.warm` liegt
    // fuer ja/ko/vi/zh in STRINGS, `sort.cold` fuer alle 34 in EXTRA.
    //
    // Geprueft wird ueber den GEMISCHTEN Dictionary, nicht ueber EXTRA allein — sonst entgeht dem
    // Test genau die Haelfte, die aus der anderen Tabelle kommt.
    const brueche: string[] = [];
    for (const l of LANGS) {
      const d = mergedDict(l);
      const warm = d["sort.warm"];
      const cold = d["sort.cold"];
      expect(warm, `sort.warm fehlt in ${l}`).toBeTruthy();
      expect(cold, `sort.cold fehlt in ${l}`).toBeTruthy();
      const w = warm.split(/\s+/);
      const c = cold.split(/\s+/);
      // Mehrwortige Superlative tragen ein Hilfswort, das VORNE stehen kann ("Cele mai calde",
      // "En Sicak") oder HINTEN ("Теплее всего", "Ấm nhất"). Verlangt wird deshalb: gleiche Wortzahl und
      // ein gemeinsames Hilfswort an derselben Seite — nicht zwingend vorne.
      if (w.length > 1 || c.length > 1) {
        const gleicheZahl = w.length === c.length;
        const teiltHilfswort = w[0] === c[0] || w[w.length - 1] === c[c.length - 1];
        if (!gleicheZahl || !teiltHilfswort) brueche.push(`${l}: "${warm}" / "${cold}"`);
      }
      // Und das letzte Wort muss dieselbe Gross-/Kleinschreibung tragen.
      const caseOf = (s: string) => (s[0] === s[0].toLocaleUpperCase(l) && s[0] !== s[0].toLocaleLowerCase(l) ? "U" : "l");
      if (caseOf(w[w.length - 1]) !== caseOf(c[c.length - 1])) brueche.push(`${l}: Schreibung "${warm}" / "${cold}"`);
    }
    expect(brueche, "warm/cold passen nicht zueinander: " + brueche.join(" | ")).toEqual([]);
  });
});
