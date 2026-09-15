import { describe, it, expect } from "vitest";
import { beachHubLd } from "./beach-hub";
import { skiHubLd } from "./ski-hub";

// The beach and ski hubs name every curated place twice: visibly (BeachHubView / SkiHubView, through
// the per-vertical name tables) and in the ItemList JSON-LD — which asked localizedCity alone and so
// carried 2,302 beaches and 535 resorts in Latin on the Arabic hub while the list above it was Arabic.
type Block = { "@type"?: string; itemListElement?: Array<{ name?: string; item?: { name?: string } }> };
const itemNames = (ld: string): string[] => {
  const list = (JSON.parse(ld) as Block[]).find((b) => b["@type"] === "ItemList");
  return (list?.itemListElement ?? []).map((e) => e.name ?? e.item?.name ?? "");
};

describe("hub ItemList JSON-LD names", () => {
  it.each([["beach", beachHubLd], ["ski", skiHubLd]] as const)("the %s hub names every item in Arabic and Persian script", (_, ld) => {
    for (const lang of ["ar", "fa"]) {
      const names = itemNames(ld(lang));
      // itemListLd caps the list (100 today); what matters is that it is not empty.
      expect(names.length).toBeGreaterThanOrEqual(50);
      const latin = names.filter((n) => /[A-Za-z]/.test(n));
      expect(latin.slice(0, 5), `${lang}: ${latin.length} Latin names`).toEqual([]);
    }
  });
});
