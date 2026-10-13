// DIE IRANISCHE UND DIE PAKISTANISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messungen an `IR_PROVINZEN` und `PK_PROVINZEN` in en-admin-copy: Iran 2.559 Ortszeilen mit 31
// admin1-Slugs (plus sechs ohne Region), Pakistan 1.767 Zeilen mit 7 Slugs. Beide treffen die
// amtliche Zahl: 31 Provinzen, und 4 Provinzen + 3 Territorien.
//
// Die Slugs stehen EINZELN, nicht als Schleife ueber die Tabelle
// ([[waechter-traegt-die-laenderliste-als-literal]]).
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, IR_ADMIN_COUNT, PK_ADMIN_COUNT } from "./en-admin-copy";

/** Die zwoelf Slugs MIT `-province`-Suffix — der Teil, der leicht falsch gedruckt wird. */
const IR_MIT_SUFFIX = [
  "alborz-province", "ardabil-province", "gilan-province", "hamadan-province", "ilam-province",
  "kermanshah-province", "kurdistan-province", "lorestan-province", "qazvin-province",
  "qom-province", "south-khorasan-province", "yazd-province",
] as const;
/** Die uebrigen, ohne Suffix. */
const IR_OHNE_SUFFIX = [
  "bushehr", "chaharmahal-and-bakhtiari", "east-azerbaijan", "fars", "golestan", "hormozgan",
  "isfahan", "kerman", "khuzestan", "kohgiluyeh-and-boyer-ahmad", "markazi", "mazandaran",
  "north-khorasan", "razavi-khorasan", "semnan", "sistan-and-baluchestan", "tehran",
  "west-azerbaijan", "zanjan",
] as const;

const PK_PROV = ["balochistan", "khyber-pakhtunkhwa", "punjab", "sindh"] as const;
const PK_TERR = ["azad-kashmir", "gilgit-baltistan", "islamabad"] as const;

const ort = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const ir = ort("IR");
const pk = ort("PK");

describe("die iranische Verwaltungszeile", () => {
  it("deckt alle 31 gemessenen Provinzen ab", () => {
    expect(IR_MIT_SUFFIX.length + IR_OHNE_SUFFIX.length).toBe(31);
    expect(IR_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(31);
    const stumm = [...IR_MIT_SUFFIX, ...IR_OHNE_SUFFIX].filter((r) => !hasEnAdmin(ir("Testort", r)));
    expect(stumm, "Provinzen ohne Zeile").toEqual([]);
  });

  it("druckt NIE das Wort „Province“ aus dem Slug mit", () => {
    // Zwoelf Slugs tragen `-province`. Ein Durchreichen ergaebe „the Iranian province of Gilan
    // Province“ — das ist der Fehler, auf den dieser Schnitt zielt.
    for (const r of IR_MIT_SUFFIX) {
      const s = enAdminPhrase("en", ir("Testort", r))!;
      expect(s, r).toBeTruthy();
      expect(s.toLowerCase().split("the iranian province of ")[1], r).not.toContain("province");
    }
    expect(enAdminPhrase("en", ir("Rasht", "gilan-province"))).toContain("the Iranian province of Gilan.");
    expect(enAdminPhrase("en", ir("Bīrjand", "south-khorasan-province")))
      .toContain("the Iranian province of South Khorasan.");
  });

  it("schweigt, wo die Provinz nach ihrer Hauptstadt heisst — auch mit Diakritika", () => {
    // Zehn iranische Provinzen heissen wie ihre Hauptstadt. Die Pruefung normalisiert dabei die
    // Diakritika, sonst griffe sie bei „Hamadān“ nicht.
    for (const [name, region] of [
      ["Tehran", "tehran"], ["Bushehr", "bushehr"], ["Yazd", "yazd-province"],
      ["Qazvin", "qazvin-province"], ["Zanjan", "zanjan"], ["Qom", "qom-province"],
      ["Kermanshah", "kermanshah-province"], ["Hamadān", "hamadan-province"],
      ["Ardabīl", "ardabil-province"], ["Īlām", "ilam-province"],
    ] as const) {
      expect(enAdminPhrase("en", ir(name, region)), `${name}/${region}`).toBeUndefined();
    }
    // Ein anderer Ort in derselben Provinz bekommt die Zeile.
    expect(enAdminPhrase("en", ir("Shahr-e Rey", "tehran"))).toBeTruthy();
  });

  it("schweigt bei unbekanntem oder fehlendem Slug", () => {
    expect(enAdminPhrase("en", ir("Tunb-e Bozorg", ""))).toBeUndefined();
    expect(enAdminPhrase("en", ir("Testort", "khorasan"))).toBeUndefined();
    expect(enAdminPhrase("en", ir("Testort", "tehran-province"))).toBeUndefined();
  });
});

describe("die pakistanische Verwaltungszeile", () => {
  it("deckt alle 7 gemessenen Einheiten ab", () => {
    expect(PK_PROV.length).toBe(4);
    expect(PK_TERR.length).toBe(3);
    expect(PK_ADMIN_COUNT).toBe(7);
    const stumm = [...PK_PROV, ...PK_TERR].filter((r) => !hasEnAdmin(pk("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("nennt bei Punjab das LAND, weil Indien eines gleichen Namens hat", () => {
    // Beide stehen im Sitemap (IN 82 Orte, PK 303). Ohne das Land ist der Satz nicht
    // entscheidbar — und die beiden Zeilen muessen sich unterscheiden.
    const p = enAdminPhrase("en", pk("Lahore", "punjab"))!;
    expect(p).toContain("the Pakistani province of Punjab");
    const i = enAdminPhrase("en", { name: "Ludhiana", slug: "ludhiana", region: "punjab", countryCode: "IN" })!;
    expect(i).toContain("the Indian state of Punjab");
    expect(p).not.toBe(i);
  });

  it("nennt die drei Territorien NICHT „province“", () => {
    expect(enAdminPhrase("en", pk("Skardu", "gilgit-baltistan"))).toContain("the territory of Gilgit-Baltistan");
    expect(enAdminPhrase("en", pk("Muzaffarābād", "azad-kashmir"))).toContain("the territory of Azad Kashmir");
    expect(enAdminPhrase("en", pk("Nilore", "islamabad"))).toContain("the Islamabad Capital Territory");
    for (const r of PK_TERR) {
      expect(enAdminPhrase("en", pk("Testort", r))!, r).not.toContain("province");
    }
  });

  it("schweigt bei Islamabad selbst", () => {
    expect(enAdminPhrase("en", pk("Islamabad", "islamabad"))).toBeUndefined();
  });
});
