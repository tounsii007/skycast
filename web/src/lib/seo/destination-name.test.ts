import { describe, it, expect } from "vitest";
import { localizedDestinationName } from "./destination-name";
import { BEACH_NAMES } from "./beach-names-l10n";
import { SKI_RESORT_NAMES } from "./ski-names-l10n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";

// Probe of 15.09.2026 (dev server, 390 px, ar-SA): wherever a destination list asked localizedCity
// alone, islands, resorts and regions came out in Latin inside Arabic copy — the city table has
// none of them, the per-vertical slug tables do. This is the chain their own pages use.
describe("localizedDestinationName", () => {
  it("names a curated beach the way its own beach page does", () => {
    const cases = [
      ["Koh Samui", "TH", "koh-samui"],
      ["Punta Cana", "DO", "punta-cana"],
      ["Amalfi", "IT", "amalfi"],
      ["Maui", "US", "maui"],
      ["Waikiki", "US", "waikiki"],
    ] as const;
    for (const [en, cc, slug] of cases) {
      for (const lang of ["ar", "fa"] as const) {
        expect(localizedDestinationName(en, cc, lang, slug), `${slug} [${lang}]`).toBe(BEACH_NAMES[slug]?.[lang]);
      }
    }
  });

  it("names a curated ski resort from the ski table", () => {
    expect(localizedDestinationName("Mavrovo", "MK", "ar")).toBe(SKI_RESORT_NAMES.mavrovo?.ar);
  });

  it("gives a destination that is its own country the country's name", () => {
    expect(localizedDestinationName("Jamaica", "JM", "ar")).toBe(localizedCountry("JM", "ar"));
    expect(localizedDestinationName("Malta", "MT", "fr")).toBe("Malte");
  });

  it("asks a slug table only about the entry in the SAME country", () => {
    // The curated beach "samara" is Sámara in Costa Rica; the Russian city keeps its own name, which
    // differs from the beach's in Japanese.
    expect(localizedDestinationName("Samara", "RU", "ja")).toBe(localizedCity("Samara", "ja", "RU"));
    expect(localizedDestinationName("Samara", "RU", "ja")).not.toBe(BEACH_NAMES.samara?.ja);
  });

  it("leaves settlements to the city table, and Latin-script languages where they were", () => {
    expect(localizedDestinationName("Paris", "FR", "ar")).toBe(localizedCity("Paris", "ar", "FR"));
    expect(localizedDestinationName("Koh Samui", "TH", "de", "koh-samui")).toBe("Koh Samui");
  });
});
