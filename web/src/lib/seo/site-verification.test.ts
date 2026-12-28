import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { siteVerification } from "./site-verification";

const G = "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION";
const B = "NEXT_PUBLIC_BING_SITE_VERIFICATION";
const S = "SEZNAM_SITE_VERIFICATION";
// Seznam laeuft ueber eine LAUFZEIT-Variable (kein NEXT_PUBLIC_-Praefix), damit ein Tokenwechsel
// keinen Frontend-Build braucht. Jeder Test unten setzt sie ausdruecklich — der letzte prueft den
// Fall, dass sie fehlt.
const SEZNAM_TOKEN = "seznam-token-xyz";
const SEZNAM = { "seznam-wmt": SEZNAM_TOKEN };

afterEach(() => vi.unstubAllEnvs());
beforeEach(() => {
  vi.stubEnv("GOOGLE_SITE_VERIFICATION", "");
  vi.stubEnv("BING_SITE_VERIFICATION", "");
});

describe("siteVerification", () => {
  it("prefers trimmed runtime tokens without requiring public build-time variables", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", " runtime-google\n");
    vi.stubEnv("BING_SITE_VERIFICATION", " runtime-bing ");
    vi.stubEnv(G, "old-google");
    vi.stubEnv(B, "old-bing");
    vi.stubEnv(S, "");
    expect(siteVerification()).toEqual({ google: "runtime-google", other: { "msvalidate.01": "runtime-bing" } });
  });
  it("is empty when nothing is configured", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ other: SEZNAM });
  });

  it("emits the Google token when set", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "google-abc123");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ google: "google-abc123", other: SEZNAM });
  });

  it("emits the Bing token under msvalidate.01", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "");
    vi.stubEnv(B, "BING-XYZ");
    expect(siteVerification()).toEqual({ other: { "msvalidate.01": "BING-XYZ", ...SEZNAM } });
  });

  it("emits both when both are set", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "g-token");
    vi.stubEnv(B, "b-token");
    expect(siteVerification()).toEqual({ google: "g-token", other: { "msvalidate.01": "b-token", ...SEZNAM } });
  });

  it("trims a token pasted with surrounding whitespace/newline", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "  google-token\n");
    expect(siteVerification().google).toBe("google-token");
  });

  it("treats a whitespace-only value as unset", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "   ");
    vi.stubEnv(B, "\n\t");
    expect(siteVerification()).toEqual({ other: SEZNAM });
  });
  // DIE REGRESSION, DIE DIESE DATEI JETZT FESTNAGELT. Vorher stand hier eine ZUWEISUNG
  // (`out.other = { "msvalidate.01": bing }`), kein Zusammenfuehren. Mit einem zweiten Anbieter
  // haette die letzte Zeile die erste ueberschrieben — still, bei gruenem Build, und sichtbar
  // erst daran, dass die Verifizierung des ueberschriebenen Anbieters fehlschlaegt.
  it("Bing und Seznam stehen NEBENEINANDER in other, nicht uebereinander", () => {
    vi.stubEnv(S, SEZNAM_TOKEN);
    vi.stubEnv(G, "");
    vi.stubEnv(B, "BING-XYZ");
    const other = siteVerification().other as Record<string, string>;
    expect(other["msvalidate.01"], "Bing verdraengt").toBe("BING-XYZ");
    expect(other["seznam-wmt"], "Seznam verdraengt").toBe(SEZNAM_TOKEN);
  });
  // Die Zusicherung, die den Betrieb betrifft: fehlt die Variable, verschwindet der Tag KOMPLETT.
  // Kein leeres content="", kein Platzhalter — ein halber Verifizierungs-Tag sieht aus wie eine
  // erledigte Konfiguration und ist genau deshalb teurer als gar keiner.
  it("ohne SEZNAM_SITE_VERIFICATION faellt der Tag ersatzlos weg", () => {
    vi.stubEnv(S, "");
    vi.stubEnv(G, "");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({});
  });

  it("ein mit Zeilenumbruch eingefuegter Seznam-Token wird getrimmt", () => {
    vi.stubEnv(S, "  seznam-token-xyz\n");
    vi.stubEnv(G, "");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ other: SEZNAM });
  });
});
