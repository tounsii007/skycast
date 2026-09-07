import { describe, it, expect, afterEach, vi } from "vitest";
import { siteVerification } from "./site-verification";

const G = "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION";
const B = "NEXT_PUBLIC_BING_SITE_VERIFICATION";
// Seznam ist fest verdrahtet, nicht env-gesteuert (siehe die Begruendung an SEZNAM_WMT), steht
// also in JEDER Erwartung unten. Das ist der Preis der Verdrahtung und zugleich die Zusicherung:
// der Tag darf nicht davon abhaengen, ob auf dem Server eine Variable gesetzt wurde.
const SEZNAM = { "seznam-wmt": "WWBBHwszCJcpCg6h69zDu8IHy6YhV2Mq" };

afterEach(() => vi.unstubAllEnvs());

describe("siteVerification", () => {
  it("is empty when nothing is configured", () => {
    vi.stubEnv(G, "");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ other: SEZNAM });
  });

  it("emits the Google token when set", () => {
    vi.stubEnv(G, "google-abc123");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ google: "google-abc123", other: SEZNAM });
  });

  it("emits the Bing token under msvalidate.01", () => {
    vi.stubEnv(G, "");
    vi.stubEnv(B, "BING-XYZ");
    expect(siteVerification()).toEqual({ other: { "msvalidate.01": "BING-XYZ", ...SEZNAM } });
  });

  it("emits both when both are set", () => {
    vi.stubEnv(G, "g-token");
    vi.stubEnv(B, "b-token");
    expect(siteVerification()).toEqual({ google: "g-token", other: { "msvalidate.01": "b-token", ...SEZNAM } });
  });

  it("trims a token pasted with surrounding whitespace/newline", () => {
    vi.stubEnv(G, "  google-token\n");
    expect(siteVerification().google).toBe("google-token");
  });

  it("treats a whitespace-only value as unset", () => {
    vi.stubEnv(G, "   ");
    vi.stubEnv(B, "\n\t");
    expect(siteVerification()).toEqual({ other: SEZNAM });
  });
  // DIE REGRESSION, DIE DIESE DATEI JETZT FESTNAGELT. Vorher stand hier eine ZUWEISUNG
  // (`out.other = { "msvalidate.01": bing }`), kein Zusammenfuehren. Mit einem zweiten Anbieter
  // haette die letzte Zeile die erste ueberschrieben — still, bei gruenem Build, und sichtbar
  // erst daran, dass die Verifizierung des ueberschriebenen Anbieters fehlschlaegt.
  it("Bing und Seznam stehen NEBENEINANDER in other, nicht uebereinander", () => {
    vi.stubEnv(G, "");
    vi.stubEnv(B, "BING-XYZ");
    const other = siteVerification().other as Record<string, string>;
    expect(other["msvalidate.01"], "Bing verdraengt").toBe("BING-XYZ");
    expect(other["seznam-wmt"], "Seznam verdraengt").toBe("WWBBHwszCJcpCg6h69zDu8IHy6YhV2Mq");
  });
});
