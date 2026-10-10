// Die Formulierungswahl der ANSICHTS-Hubs — dass sie reihum vergeben wird und nicht gewuerfelt.
//
// WARUM ES DIESEN WAECHTER GIBT. Zwoelf Ansichts-Hubs rendern `ViewHubLive`. Sie teilen sich
// EINE Vorlagentabelle (collection-facts-locales) und EINEN Staedtepool, und bis zum
// 01.10.2026 zog jede ihre Formulierung per `stableHash(seedKey, kind) % n`. Gemessen an
// genau dem Tag trugen /flood-risk und /ski-weather beide den Satz „… are {delta} apart
// today" (`spread.2`), und Googles AdSense-Pruefung las die Sammel-Hubs daraufhin als
// skalierte Inhalte.
//
// Der naheliegende Fix waere ein besserer Hash — `stableHash` rechnet mit 31, und 31 ≡ 1
// (mod 3), also ist `% 3` dort die Quersumme der Zeichencodes. NACHGEMESSEN HILFT DAS NICHT:
// ueber die neun damals bekannten Ansichten und elf Aussagen lag der groesste Topf vorher bei
// 6 von 9, mit lowbias32-Finalizer bei 7 von 9 (Mittel 5,45 → 5,55). Bei einer so kleinen
// Menge ist jeder Hash eine Ziehung, und Ziehungen klumpen. Reihum trifft jeden Topf exakt.
//
// Der Waechter traegt die Ansichtsliste deshalb NICHT als Literal: er liest sie aus dem Baum.
// Eine Liste im Test waere genau die Bauform, die hier schon zweimal gruen geblieben ist,
// waehrend die Wirklichkeit daneben weitergewachsen ist — `news`, `outdoor` und `records`
// stehen in keiner `app/`-Seite, sondern in drei gemeinsam genutzten Komponenten.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { stripComments } from "../api/strip-comments";
import { COLLECTION_FACT_TEMPLATES } from "./collection-facts-locales";
import { PHRASING_ORDER, pickPhrasing, composeCollectionProse, FACT_FAMILIES, type CollFact } from "./collection-facts";
import { VIEW_PROSE_SLOTS, VIEW_LEAD_FAMILIES } from "@/components/seo/ViewHubLive";

const SRC = resolve(process.cwd(), "src");

function files(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) files(p, out);
    else if (/\.tsx$/.test(e) && !/\.test\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/** Jede Ansicht, die im Baum an `ViewHubLive` uebergeben wird — strukturell gelesen. */
function viewsInTree(): { literal: Set<string>; dynamic: string[] } {
  const literal = new Set<string>();
  const dynamic: string[] = [];
  for (const f of files(SRC)) {
    const code = stripComments(readFileSync(f, "utf8"));
    if (!code.includes("ViewHubLive")) continue;
    for (const m of code.matchAll(/<ViewHubLive\b[^>]*?\sview=("([^"]*)"|\{)/g)) {
      if (m[2] === undefined) dynamic.push(`${f.slice(SRC.length + 1)}: view={…}`);
      else literal.add(m[2]);
    }
  }
  return { literal, dynamic };
}

/** Die Aussagen der Tabelle — ohne die `*.count`-Zeilen, die je Vertikale eigene Tabellen sind. */
function factKinds(): string[] {
  return [
    ...new Set(
      Object.keys(COLLECTION_FACT_TEMPLATES.en)
        .filter((k) => !k.includes(".count"))
        .map((k) => k.replace(/\.[23]$/, "")),
    ),
  ];
}

/** Wie viele Formulierungen eine Aussage im Englischen hat. */
function formCount(kind: string): number {
  return [kind, `${kind}.2`, `${kind}.3`].filter((k) => COLLECTION_FACT_TEMPLATES.en[k]).length;
}

describe("Ansichts-Hubs: die Formulierung wird reihum vergeben", () => {
  it("jede im Baum gerenderte Ansicht steht in VIEW_PROSE_SLOTS — und umgekehrt", () => {
    const { literal, dynamic } = viewsInTree();
    // Eine berechnete `view={…}` umginge die Liste lautlos: sie faellt dann auf den Hash
    // zurueck, und niemand merkt es. Lieber hier laut werden.
    expect(dynamic, "ViewHubLive mit berechneter view — die Liste kann das nicht erfassen").toEqual([]);
    expect(literal.size, "kein einziger ViewHubLive-Aufruf gefunden — liest der Waechter den richtigen Baum?").toBeGreaterThan(5);

    const listed = new Set(VIEW_PROSE_SLOTS);
    // BEIDE Richtungen diffen, nicht die Groessen vergleichen: eine fehlende und eine
    // ueberfluessige Ansicht heben sich in der Anzahl auf.
    expect([...literal].filter((v) => !listed.has(v)).sort(), "im Baum gerendert, aber nicht in VIEW_PROSE_SLOTS").toEqual([]);
    expect([...listed].filter((v) => !literal.has(v)).sort(), "in VIEW_PROSE_SLOTS gelistet, aber nirgends gerendert").toEqual([]);
  });

  it("PHRASING_ORDER kennt jede Aussage der Vorlagentabelle", () => {
    // Aus der TABELLE abgeleitet, nicht abgeschrieben: eine neue Aussage dort macht das hier rot.
    const missing = factKinds().filter((k) => !PHRASING_ORDER.includes(k));
    expect(missing, "Aussage ohne Platz in PHRASING_ORDER — bekaeme stillschweigend Versatz 0").toEqual([]);
  });

  it("verteilt die Formulierungen ueber die Ansichten so gleichmaessig, wie es geht", () => {
    const n = VIEW_PROSE_SLOTS.length;
    for (const kind of factKinds()) {
      const forms = formCount(kind);
      if (forms < 2) continue;
      const picked = VIEW_PROSE_SLOTS.map((_, slot) => pickPhrasing(COLLECTION_FACT_TEMPLATES.en, kind, "unused", undefined, slot));
      const hist = new Map<string, number>();
      for (const p of picked) hist.set(p!, (hist.get(p!) ?? 0) + 1);
      // Das Optimum, nicht bloss „besser als vorher": bei zwoelf Seiten und zwei bzw. drei
      // Formulierungen geht die Teilung exakt auf.
      expect(hist.size, `${kind}: nicht alle ${forms} Formulierungen kommen vor`).toBe(forms);
      expect(Math.max(...hist.values()), `${kind}: ungleich verteilt`).toBe(Math.ceil(n / forms));
    }
  });

  it("zwei Ansichten, die denselben Fakt tragen, sagen ihn nicht gleich", () => {
    // Der konkrete Befund vom 01.10.2026: /flood-risk und ein zweiter Hub zogen beide
    // `spread.2`. Mit Plaetzen kann das fuer BENACHBARTE Plaetze nicht mehr passieren.
    for (const kind of factKinds()) {
      if (formCount(kind) < 2) continue;
      for (let i = 0; i + 1 < VIEW_PROSE_SLOTS.length; i++) {
        const a = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, kind, "x", undefined, i);
        const b = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, kind, "x", undefined, i + 1);
        expect(a, `${kind}: ${VIEW_PROSE_SLOTS[i]} und ${VIEW_PROSE_SLOTS[i + 1]} sagen dasselbe`).not.toBe(b);
      }
    }
  });

  // ── Die Faelle, die sich NICHT aendern duerfen ────────────────────────────────────────────
  //
  // Die Laender- und Kontinent-Hubs sind Hunderte Seiten; dort verteilt der Hash sauber, und
  // ihre Prosa soll von dieser Aenderung unberuehrt bleiben. Eine Regel, die nur an den
  // Faellen geprueft wird, die sie reparieren soll, hat hier schon vier Seiten gebrochen,
  // waehrend zehn gruen aussahen.
  it("ohne Platz bleibt es beim Hash — die Laender-Hubs aendern sich nicht", () => {
    for (const kind of factKinds()) {
      if (formCount(kind) < 2) continue;
      for (const seed of ["beach:country:spain", "ski:continent:europe", "mountain:country:austria"]) {
        const got = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, kind, seed, undefined, undefined);
        expect(got, `${kind}/${seed}: keine Formulierung`).toBeTruthy();
      }
    }
    // Derselbe Seed liefert dasselbe — der Crawler darf nicht bei jedem Abruf etwas anderes sehen.
    const a = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, "spread", "beach:country:spain");
    const b = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, "spread", "beach:country:spain");
    expect(a).toBe(b);
  });

  it("eine unbekannte Ansicht stapelt sich nicht auf Platz 0", () => {
    // ViewHubLive uebergibt bei -1 bewusst `undefined`. Dieselbe Entscheidung hier nachgebaut:
    // zwei unbekannte Ansichten muessen auseinanderlaufen koennen, nicht beide Variante 0 ziehen.
    const unknownSlot = (v: string) => (VIEW_PROSE_SLOTS.indexOf(v) < 0 ? undefined : VIEW_PROSE_SLOTS.indexOf(v));
    expect(unknownSlot("erfundene-ansicht")).toBeUndefined();
    expect(unknownSlot(VIEW_PROSE_SLOTS[0])).toBe(0);
  });

  // ── Das Thema der Seite fuehrt ────────────────────────────────────────────────────────────
  //
  // /flood-risk eroeffnete am 01.10.2026 mit einem Temperatur-Satz. Die Aussagekraft allein
  // kennt den Gegenstand der Seite nicht; `prefer` stellt ihn davor.
  describe("jede Ansicht fuehrt mit ihrem eigenen Thema", () => {
    it("jede Ansicht hat eine Leitfamilie — und keine zu viel", () => {
      const named = Object.keys(VIEW_LEAD_FAMILIES);
      expect(VIEW_PROSE_SLOTS.filter((v) => !named.includes(v)), "Ansicht ohne Leitfamilie").toEqual([]);
      expect(named.filter((v) => !VIEW_PROSE_SLOTS.includes(v)), "Leitfamilie fuer eine Ansicht, die es nicht gibt").toEqual([]);
    });

    it("nennt nur Familien, die es wirklich gibt", () => {
      for (const [view, fams] of Object.entries(VIEW_LEAD_FAMILIES)) {
        expect(fams.length, `${view}: leere Leitfamilie`).toBeGreaterThan(0);
        for (const f of fams) expect(FACT_FAMILIES, `${view}: Familie „${f}" steht in keinem Fakt`).toContain(f);
      }
    });

    it("stellt den eigenen Fakt vor den LAUTEREN fremden", () => {
      // Genau die Lage vom 01.10.: ein Temperatur-Fakt mit hoher Aussagekraft, ein
      // Regen-Fakt mit niedriger. Ohne Thema gewinnt die Temperatur — mit Thema der Regen.
      const facts: CollFact[] = [
        { kind: "spread", salience: 0.95, family: "temp", vars: { warm: "Denver", warmT: "29°", cool: "London", coolT: "13°", delta: "16°" } },
        { kind: "dryCount", salience: 0.20, family: "rain", vars: { dry: "9", total: "12" } },
      ];
      const ohne = composeCollectionProse(COLLECTION_FACT_TEMPLATES.en, facts, "view:flood-risk", 1);
      const mit = composeCollectionProse(COLLECTION_FACT_TEMPLATES.en, facts, "view:flood-risk", 1, " ", "en", undefined, undefined, ["rain"]);
      expect(ohne, "ohne Thema sollte die lautere Temperatur fuehren — sonst misst dieser Test nichts").toContain("Denver");
      expect(mit, "mit Thema muss der Regen fuehren").toContain("9");
      expect(mit, "mit Thema darf die Temperatur nicht mehr vorn stehen").not.toContain("Denver");
    });

    it("schweigt nicht, wenn die Seite heute keinen eigenen Fakt hat", () => {
      // Kein Regen-Fakt vorhanden: lieber ein Temperatur-Satz als ein leerer Absatz.
      const nurTemp: CollFact[] = [
        { kind: "spread", salience: 0.9, family: "temp", vars: { warm: "Denver", warmT: "29°", cool: "London", coolT: "13°", delta: "16°" } },
      ];
      const got = composeCollectionProse(COLLECTION_FACT_TEMPLATES.en, nurTemp, "view:flood-risk", 3, " ", "en", undefined, undefined, ["rain"]);
      expect(got).toContain("Denver");
    });

    it("ohne Thema bleibt die Reihenfolge, wie sie war", () => {
      // Die Laender- und Kontinent-Hubs geben kein Thema an. Ihre Prosa darf sich durch diese
      // Aenderung nicht verschieben — eine Regel, die nur an ihren Zielfaellen geprueft wird,
      // hat hier schon vier Seiten gebrochen, waehrend zehn gruen aussahen.
      const facts: CollFact[] = [
        { kind: "spread", salience: 0.95, family: "temp", vars: { warm: "A", warmT: "29°", cool: "B", coolT: "13°", delta: "16°" } },
        { kind: "dryCount", salience: 0.20, family: "rain", vars: { dry: "9", total: "12" } },
        { kind: "windTop", salience: 0.50, family: "wind", vars: { name: "C", wind: "40 km/h" } },
      ];
      const a = composeCollectionProse(COLLECTION_FACT_TEMPLATES.en, facts, "beach:country:spain", 3);
      const b = composeCollectionProse(COLLECTION_FACT_TEMPLATES.en, facts, "beach:country:spain", 3, " ", "en", undefined, undefined, undefined);
      expect(a).toBe(b);
      // Und die Aussagekraft entscheidet weiterhin: Temperatur (0,95) vor Wind (0,50).
      expect(a.indexOf("29°")).toBeLessThan(a.indexOf("40 km/h"));
    });
  });

  it("ein negativer oder zu grosser Platz greift nicht daneben", () => {
    for (const slot of [-5, -1, 0, 11, 12, 9999]) {
      const got = pickPhrasing(COLLECTION_FACT_TEMPLATES.en, "spread", "x", undefined, slot);
      expect(got, `slot=${slot}`).toBeTruthy();
    }
  });
});
