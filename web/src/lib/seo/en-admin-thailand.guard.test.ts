// DIE THAILAENDISCHE VERWALTUNGSZEILE — der Waechter dazu.
//
// Messung an `TH_PROVINZEN` in en-admin-copy: 12 Kacheln (97-106° Ost, 5-21° Nord), 881
// Ortszeilen, 77 admin1-Slugs — genau Thailands 76 Provinzen plus Bangkok.
//
// Die 77 Slugs stehen EINZELN, nicht als Schleife ueber die Tabelle
// ([[waechter-traegt-die-laenderliste-als-literal]]). Die Liste ist lang; sie ist der Preis
// dafuer, dass eine fehlende Provinz nicht still durchgeht.
import { describe, expect, it } from "vitest";
import { enAdminPhrase, hasEnAdmin, TH_ADMIN_COUNT } from "./en-admin-copy";

const PROVINZEN = [
  "amnat-charoen", "ang-thong", "bueng-kan", "buriram", "chachoengsao", "chai-nat", "chaiyaphum",
  "chanthaburi", "chiang-mai", "chiang-rai", "chon-buri", "chumphon", "kalasin", "kamphaeng-phet",
  "kanchanaburi", "khon-kaen", "krabi", "lampang", "lamphun", "loei", "lopburi", "mae-hong-son",
  "maha-sarakham", "mukdahan", "nakhon-nayok", "nakhon-pathom", "nakhon-phanom",
  "nakhon-ratchasima", "nakhon-sawan", "nakhon-si-thammarat", "nan", "narathiwat",
  "nong-bua-lamphu", "nong-khai", "nonthaburi", "pathum-thani", "pattani", "phang-nga",
  "phatthalung", "phayao", "phetchabun", "phetchaburi", "phichit", "phitsanulok",
  "phra-nakhon-si-ayutthaya", "phrae", "phuket", "prachin-buri", "prachuap-khiri-khan",
  "ranong-province", "ratchaburi", "rayong", "roi-et", "sa-kaeo", "sakon-nakhon", "samut-prakan",
  "samut-sakhon", "samut-songkhram", "saraburi", "satun", "si-sa-ket", "sing-buri", "songkhla",
  "sukhothai", "suphan-buri", "surat-thani", "surin", "tak", "trang", "trat", "ubon-ratchathani",
  "udon-thani", "uthai-thani", "uttaradit", "yala", "yasothon",
] as const;

const th = (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: "TH" });

describe("die thailaendische Verwaltungszeile", () => {
  it("deckt alle 76 Provinzen und Bangkok ab", () => {
    expect(PROVINZEN.length).toBe(76);
    expect(TH_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(77);
    const stumm = [...PROVINZEN, "bangkok"].filter((r) => !hasEnAdmin(th("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("wirft das einzige `-province`-Suffix ab", () => {
    // Genau ein Slug traegt es. Durchgereicht ergaebe das „the Thai province of Ranong Province".
    const s = enAdminPhrase("en", th("Kapoe", "ranong-province"))!;
    expect(s).toContain("the Thai province of Ranong.");
    expect(s).not.toContain("Ranong Province");
  });

  it("nennt Bangkok nicht „province“", () => {
    // Bangkok ist ein Sonderverwaltungsgebiet. Ein Ebenenwort waere eine Behauptung ueber eine
    // Verwaltungsform, die der Leser nicht braucht.
    const s = enAdminPhrase("en", th("Lat Krabang", "bangkok"))!;
    expect(s).toContain("Bangkok");
    expect(s.toLowerCase()).not.toContain("province");
    // Und die Stadt selbst schweigt.
    expect(enAdminPhrase("en", th("Bangkok", "bangkok"))).toBeUndefined();
  });

  it("nennt bei allen 76 das Land mit", () => {
    // „the province of Trang" waere fuer einen englischen Leser nicht einzuordnen; es gibt
    // Provinzen dieses Namens nicht nur hier, und die Reihe nennt das Land ueberall
    // (indischer Staat, chinesische Provinz, pakistanische Provinz).
    for (const r of PROVINZEN) {
      const s = enAdminPhrase("en", th("Testort", r))!;
      expect(s, r).toContain("the Thai province of");
    }
  });

  it("schweigt, wo die Provinz nach ihrer Hauptstadt heisst", () => {
    // Sehr viele thailaendische Provinzen tun das — fuer diese Orte ist die Zeile keine Auskunft.
    for (const [name, region] of [
      ["Chiang Mai", "chiang-mai"], ["Phuket", "phuket"], ["Krabi", "krabi"], ["Trat", "trat"],
      ["Rayong", "rayong"], ["Lampang", "lampang"], ["Nan", "nan"], ["Phrae", "phrae"],
      ["Tak", "tak"], ["Trang", "trang"], ["Surin", "surin"], ["Yala", "yala"],
      ["Satun", "satun"], ["Songkhla", "songkhla"],
    ] as const) {
      expect(enAdminPhrase("en", th(name, region)), `${name}/${region}`).toBeUndefined();
    }
    // Ein anderer Ort in derselben Provinz bekommt die Zeile.
    expect(enAdminPhrase("en", th("Hang Dong", "chiang-mai"))).toContain("the Thai province of Chiang Mai");
  });

  it("schweigt bei unbekanntem Slug", () => {
    expect(enAdminPhrase("en", th("Testort", "ranong"))).toBeUndefined();
    expect(enAdminPhrase("en", th("Testort", "chonburi"))).toBeUndefined();
    expect(enAdminPhrase("en", th("Testort", ""))).toBeUndefined();
  });
});
