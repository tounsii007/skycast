import { describe, expect, it } from "vitest";
import { seaSpanLabel } from "./SeaTideChart";
import { rangeDash } from "@/lib/i18n-punctuation";

/**
 * Die Spanne ueber dem Wassertemperatur-Diagramm.
 *
 * Befund vom 04.10.2026: das Etikett wurde in JSX zusammengesetzt und schrieb den Bereich fest
 * mit dem Halbgeviertstrich. Auf derselben japanischen Seite steht im Bestand
 * 「海面水温：24〜28 °C前後なら…」 — die Wellenlinie, wie die JMA sie schreibt. 27 andere
 * Bausteine holen sich das Zeichen laengst bei `rangeDash`; dieses Etikett nicht.
 *
 * Warum es live schwer zu sehen war: das Wasser bewegt sich ueber 24 Stunden meist um weniger
 * als ein halbes Grad, also greift fast immer der einwertige Zweig. Auf Tulum und Scheveningen
 * am 04.10. beide Male. Der Strich erscheint erst dort, wo die Spanne wirklich zwei Grad hat —
 * und dann in 34 Sprachen auf einmal.
 */
describe("seaSpanLabel", () => {
  it("nennt die Zahl EINMAL, wenn beide Enden auf dasselbe Grad fallen", () => {
    expect(seaSpanLabel(29.6, 30.2, "de")).toBe("30 °C");
    expect(seaSpanLabel(30, 30, "ja")).toBe("30 °C");
    // Gerundet wird einzeln, nicht ueber die Differenz: 29,5 und 30,4 sind beide 30.
    expect(seaSpanLabel(29.5, 30.4, "en")).toBe("30 °C");
  });

  it("zieht die Spanne mit dem Strich der Sprache", () => {
    expect(seaSpanLabel(16, 18, "de")).toBe("16°–18 °C");
    expect(seaSpanLabel(16, 18, "en")).toBe("16°–18 °C");
    expect(seaSpanLabel(16, 18, "ja")).toBe("16°〜18 °C");
  });

  it("nimmt auch ein BCP-47-Tag, denn die Diagramme reichen nur das durch", () => {
    expect(seaSpanLabel(16, 18, "ja-JP")).toBe("16°〜18 °C");
    expect(seaSpanLabel(16, 18, "pt-BR")).toBe("16°–18 °C");
  });

  it("schreibt in keiner Sprache ein anderes Zeichen als rangeDash", () => {
    const langs = "en,de,ar,bg,ca,cs,da,el,es,et,fa,fi,fr,hr,hu,is,it,ja,ko,lt,lv,nb,nl,pl,pt,ro,ru,sk,sl,sv,tr,uk,vi,zh".split(",");
    for (const l of langs) expect(seaSpanLabel(10, 20, l)).toBe(`10°${rangeDash(l)}20 °C`);
    // Nicht leerlaufen: mindestens eine Sprache muss sich von den anderen unterscheiden,
    // sonst bestaetigt die Schleife nur sich selbst.
    expect(seaSpanLabel(10, 20, "ja")).not.toBe(seaSpanLabel(10, 20, "de"));
  });

  it("vertraegt Minusgrade und eine verkehrt herum uebergebene Spanne", () => {
    expect(seaSpanLabel(-2, 3, "de")).toBe("-2°–3 °C");
    // Die Reihenfolge kommt vom Aufrufer; das Etikett erfindet sie nicht um.
    expect(seaSpanLabel(18, 16, "de")).toBe("18°–16 °C");
  });
});
