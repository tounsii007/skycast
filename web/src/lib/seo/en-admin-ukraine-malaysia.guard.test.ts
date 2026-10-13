// DIE UKRAINISCHE UND DIE MALAYSISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messungen an `UA_OBLASTE` und `MY_STAATEN` in en-admin-copy: Ukraine 1.267 Ortszeilen mit 27
// admin1-Slugs (24 Oblaste + Krim + zwei Staedte mit Sonderstatus), Malaysia 953 Zeilen mit 16
// (13 Staaten + 3 Bundesterritorien). Beide treffen die amtliche Zahl.
//
// Die Slugs stehen EINZELN ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, MY_ADMIN_COUNT, UA_ADMIN_COUNT } from "./en-admin-copy";

/** Die vier Slugs MIT `-oblast`-Suffix — der Teil, der leicht falsch gedruckt wird. */
const UA_MIT_SUFFIX = ["chernihiv-oblast", "kyiv-oblast", "rivne-oblast", "zhytomyr-oblast"] as const;
const UA_OHNE_SUFFIX = [
  "cherkasy", "chernivtsi", "dnipropetrovsk", "donetsk", "ivano-frankivsk", "kharkiv", "kherson",
  "khmelnytskyi", "kirovohrad", "luhansk", "lviv", "mykolaiv", "odesa", "poltava", "sumy",
  "ternopil", "vinnytsia", "volyn", "zakarpattia", "zaporizhzhia",
] as const;
const UA_SONDER_SLUGS = ["crimea", "kyiv-city", "sevastopol-city"] as const;

const MY_ST = [
  "johor", "kedah", "kelantan", "melaka", "negeri-sembilan", "pahang", "penang", "perak",
  "perlis", "sabah", "sarawak", "selangor", "terengganu",
] as const;
const MY_FT = ["kuala-lumpur", "labuan", "putrajaya"] as const;

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const ua = bau("UA");
const my = bau("MY");

describe("die ukrainische Verwaltungszeile", () => {
  it("deckt alle 27 gemessenen Einheiten ab", () => {
    expect(UA_MIT_SUFFIX.length + UA_OHNE_SUFFIX.length).toBe(24);
    expect(UA_SONDER_SLUGS.length).toBe(3);
    expect(UA_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(27);
    const stumm = [...UA_MIT_SUFFIX, ...UA_OHNE_SUFFIX, ...UA_SONDER_SLUGS]
      .filter((r) => !hasEnAdmin(ua("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("druckt NIE das Wort „oblast“ doppelt", () => {
    // Vier Slugs tragen `-oblast`. Ein Durchreichen ergaebe „the Chernihiv Oblast oblast“.
    for (const r of UA_MIT_SUFFIX) {
      const s = enAdminPhrase("en", ua("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s.toLowerCase().match(/oblast/g)?.length ?? 0, r).toBe(1);
    }
    expect(enAdminPhrase("en", ua("Nizhyn", "chernihiv-oblast"))).toContain("the Chernihiv oblast.");
  });

  it("haelt die Stadt Kyjiw und das Oblast Kyjiw auseinander", () => {
    // Die Stadt ist KEIN Teil des gleichnamigen Oblasts — das ist der Grund fuer zwei Slugs.
    expect(enAdminPhrase("en", ua("Kyiv", "kyiv-city"))).toBeUndefined();
    const b = enAdminPhrase("en", ua("Bila Tserkva", "kyiv-oblast"))!;
    expect(b).toContain("the Kyiv oblast");
    // Und ein Ort in der Stadt selbst bekommt die Stadt genannt, nicht das Oblast.
    expect(enAdminPhrase("en", ua("Troieshchyna", "kyiv-city"))).toContain("the city of Kyiv");
  });

  it("nennt Krim und Sewastopol nicht „oblast“", () => {
    expect(enAdminPhrase("en", ua("Yalta", "crimea"))).toContain("the Autonomous Republic of Crimea");
    expect(enAdminPhrase("en", ua("Inkerman", "sevastopol-city"))).toContain("the city of Sevastopol");
    expect(enAdminPhrase("en", ua("Sevastopol", "sevastopol-city"))).toBeUndefined();
    for (const r of UA_SONDER_SLUGS) {
      expect(enAdminPhrase("en", ua("Testort", r))!.toLowerCase(), r).not.toContain("oblast");
    }
  });
});

describe("die malaysische Verwaltungszeile", () => {
  it("deckt alle 16 gemessenen Einheiten ab", () => {
    expect(MY_ST.length).toBe(13);
    expect(MY_FT.length).toBe(3);
    expect(MY_ADMIN_COUNT).toBe(16);
    const stumm = [...MY_ST, ...MY_FT].filter((r) => !hasEnAdmin(my("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("nennt die drei Bundesterritorien nicht „state“", () => {
    expect(enAdminPhrase("en", my("Cheras", "kuala-lumpur"))).toContain("the federal territory of Kuala Lumpur");
    for (const r of MY_FT) {
      const s = enAdminPhrase("en", my("Testort", r))!;
      expect(s, r).toContain("the federal territory of");
      expect(s, r).not.toContain("state of");
    }
    for (const r of MY_ST) {
      expect(enAdminPhrase("en", my("Testort", r))!, r).toContain("the Malaysian state of");
    }
  });

  it("schweigt bei den drei Territorien, die auch Stadt sind", () => {
    for (const r of MY_FT) {
      const name = r.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
      expect(enAdminPhrase("en", my(name, r)), r).toBeUndefined();
    }
  });

  it("schweigt bei unbekanntem Slug", () => {
    expect(enAdminPhrase("en", my("Testort", "malacca"))).toBeUndefined();
    expect(enAdminPhrase("en", my("Testort", ""))).toBeUndefined();
  });
});
