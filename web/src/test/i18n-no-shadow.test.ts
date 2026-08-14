// Guard: STRINGS (i18n.tsx) and EXTRA (i18n-extra.ts, including the folded-in
// EXTRA2) must hold DISJOINT keys per language. t() resolves
//   STRINGS[code]?.[key] ?? EXTRA[code]?.[key] ?? STRINGS.en[key] ?? EXTRA.en[key]
// so a key present in BOTH tables for the same language makes the EXTRA value
// dead code — a silent "I edited the string but nothing changed" trap. This test
// keeps the two tables shadow-free (the 457 historical duplicates were removed).
import { describe, expect, it } from "vitest";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";

describe("i18n tables are shadow-free", () => {
  it("no key appears in both STRINGS and EXTRA for the same language", () => {
    const S = STRINGS as Record<string, Record<string, string>>;
    const E = EXTRA as Record<string, Record<string, string>>;
    const shadowed: Record<string, string[]> = {};
    for (const lang of Object.keys(S)) {
      const sKeys = new Set(Object.keys(S[lang] ?? {}));
      const both = Object.keys(E[lang] ?? {}).filter((k) => sKeys.has(k));
      if (both.length) shadowed[lang] = both;
    }
    expect(
      shadowed,
      `keys defined in both STRINGS and EXTRA (STRINGS wins → EXTRA value is dead):\n${JSON.stringify(shadowed, null, 2)}`,
    ).toEqual({});
  });
});
