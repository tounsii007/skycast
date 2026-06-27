import { describe, it, expect } from "vitest";
import { LOCALES } from "@/lib/i18n";
import { LEGAL, LEGAL_KEYS } from "@/lib/legal-i18n";

// Locks the legal pages (imprint/privacy/contact/cookie) as fully translated for every
// UI language — the same guarantee the main EXTRA tables have. legalT still falls back to
// English, so a gap would degrade gracefully rather than break, but this keeps the legal
// copy from silently drifting out of full coverage.
const LANGS = LOCALES.map((l) => l.code);

describe("legal pages are translated for every language", () => {
  it("every UI locale has a legal dictionary", () => {
    for (const lang of LANGS) {
      expect(LEGAL[lang], `legal dictionary missing for ${lang}`).toBeTruthy();
    }
  });

  it("every locale provides every legal key (no English fallback needed)", () => {
    for (const lang of LANGS) {
      const dict = LEGAL[lang] ?? {};
      const missing = LEGAL_KEYS.filter((k) => !(k in dict));
      expect(missing, `${lang} missing legal keys: ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("no legal value is blank", () => {
    for (const lang of LANGS) {
      for (const [k, v] of Object.entries(LEGAL[lang] ?? {})) {
        expect(v.trim(), `${lang}.${k} is blank`).not.toBe("");
      }
    }
  });
});
