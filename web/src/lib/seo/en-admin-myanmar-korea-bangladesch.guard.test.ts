// MYANMAR, SUEDKOREA, BANGLADESCH — der Waechter dazu.
//
// Messungen in en-admin-copy: MM 1.230 Ortszeilen / 15 Slugs, KR 708 / 17, BD 357 / 8 — alle
// treffen die amtliche Zahl. Die 40 Namen sind am gezeichneten Text gelesen.
//
// Jedes der drei Laender bricht das Schema auf eigene Weise, und genau das prueft dieser Test:
// Myanmars Ebene steht nur zur HAELFTE im Slug, Suedkoreas Ebenenwort steht KOREANISCH im Namen,
// und Bangladeschs „Dhaka Division" traegt es schon.
import { describe, expect, it } from "vitest";
import { BD_ADMIN_COUNT, enAdminPhrase, hasEnAdmin, KR_ADMIN_COUNT, MM_ADMIN_COUNT } from "./en-admin-copy";

const bau = (cc: string) => (name: string, region: string, slug = name.toLowerCase().replace(/\s+/g, "-")) =>
  ({ name, slug, region, countryCode: cc });
const mm = bau("MM");
const kr = bau("KR");
const bd = bau("BD");

/** Die sieben REGIONEN — zwei davon ohne `-region` im Slug. */
const MM_REGIONEN = ["ayeyarwady", "bago-region", "magway", "mandalay-region", "sagaing-region",
  "tanintharyi-region", "yangon"] as const;
/** Die sieben STAATEN — zwei davon ohne `-state` im Slug. */
const MM_STAATEN = ["chin-state", "kachin-state", "kayah-state", "kayin-state", "mon", "rakhine",
  "shan-state"] as const;

/** Die neun Provinzen — acht koreanisch mit `-do`, eine englisch ohne. */
const KR_PROVINZEN = ["chungcheongnam-do", "gangwon-do", "gyeonggi-do", "gyeongsangbuk-do",
  "gyeongsangnam-do", "jeju-do", "jeollabuk-do", "jeollanam-do", "north-chungcheong"] as const;
const KR_METROPOLEN = ["busan", "daegu", "daejeon", "gwangju", "incheon", "ulsan"] as const;

const BD_ALLE = ["barisal-division", "chittagong", "dhaka-division", "khulna-division",
  "mymensingh-division", "rajshahi-division", "rangpur-division", "sylhet-division"] as const;

describe("Myanmar: die Ebene steht nur zur Haelfte im Slug", () => {
  it("deckt alle 15 gemessenen Einheiten ab", () => {
    expect(MM_REGIONEN.length).toBe(7);
    expect(MM_STAATEN.length).toBe(7);
    expect(MM_ADMIN_COUNT, "Tabelle und gemessene Menge stimmen nicht").toBe(15);
    const stumm = [...MM_REGIONEN, ...MM_STAATEN, "nay-pyi-taw"].filter((r) => !hasEnAdmin(mm("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("macht aus keiner Einheit die falsche Art", () => {
    // Das ist der Kern: `ayeyarwady` und `yangon` sind REGIONEN ohne `-region` im Slug,
    // `rakhine` und `mon` STAATEN ohne `-state`. Wer sich auf das Suffix verlaesst, irrt bei vier.
    for (const r of MM_REGIONEN) {
      const s = enAdminPhrase("en", mm("Testort", r))!;
      expect(s, r).toMatch(/ Region\.$/);
      expect(s, r).not.toContain("State");
    }
    for (const r of MM_STAATEN) {
      const s = enAdminPhrase("en", mm("Testort", r))!;
      expect(s, r).toMatch(/ State\.$/);
      expect(s, r).not.toContain("Region");
    }
    expect(enAdminPhrase("en", mm("Pathein", "ayeyarwady"))).toContain("the Ayeyarwady Region");
    expect(enAdminPhrase("en", mm("Sittwe", "rakhine"))).toContain("the Rakhine State");
    expect(enAdminPhrase("en", mm("Mawlamyine", "mon"))).toContain("the Mon State");
    expect(enAdminPhrase("en", mm("Pyinmana", "nay-pyi-taw")))
      .toContain("the Nay Pyi Taw Union Territory");
  });

  it("sagt das Ebenenwort nie doppelt", () => {
    for (const r of [...MM_REGIONEN, ...MM_STAATEN]) {
      const s = enAdminPhrase("en", mm("Testort", r))!;
      expect((s.match(/Region|State/g) ?? []).length, `${r}: „${s}"`).toBe(1);
    }
  });
});

describe("Suedkorea: das Ebenenwort steht koreanisch im Namen", () => {
  it("deckt alle 17 gemessenen Einheiten ab", () => {
    expect(KR_PROVINZEN.length).toBe(9);
    expect(KR_METROPOLEN.length).toBe(6);
    expect(KR_ADMIN_COUNT).toBe(17);
    const stumm = [...KR_PROVINZEN, ...KR_METROPOLEN, "seoul", "sejong-si"]
      .filter((r) => !hasEnAdmin(kr("Testort", r)));
    expect(stumm, "Einheiten ohne Zeile").toEqual([]);
  });

  it("wirft „-do“ und „-si“ ab, statt sie zu verdoppeln", () => {
    // „-do" IST das koreanische Wort fuer Provinz: „the province of Jeju-do" hiesse „die Provinz
    // Jeju-Provinz". Dieselbe Entscheidung wie bei Belarus' „Homyel' Voblasc'".
    expect(enAdminPhrase("en", kr("Seogwipo", "jeju-do"))).toContain("the province of Jeju");
    expect(enAdminPhrase("en", kr("Chuncheon", "gangwon-do"))).toContain("the province of Gangwon");
    expect(enAdminPhrase("en", kr("Jochiwon", "sejong-si")))
      .toContain("the special self-governing city of Sejong");
    for (const r of [...KR_PROVINZEN, ...KR_METROPOLEN, "sejong-si"]) {
      const s = enAdminPhrase("en", kr("Testort", r))!;
      expect(s, r).not.toMatch(/-do\b|-si\b/);
    }
  });

  it("nennt die sechs Metropolen Staedte und Seoul ohne Ebenenwort", () => {
    for (const r of KR_METROPOLEN) {
      expect(enAdminPhrase("en", kr("Testort", r))!, r).toContain("the metropolitan city of");
    }
    const s = enAdminPhrase("en", kr("Gangnam", "seoul"))!;
    expect(s).toContain("Seoul");
    expect(s).not.toContain("city of");
    // Die Staedte selbst schweigen.
    expect(enAdminPhrase("en", kr("Seoul", "seoul"))).toBeUndefined();
    expect(enAdminPhrase("en", kr("Busan", "busan"))).toBeUndefined();
  });

  it("gibt auch der englisch benannten Provinz ihr Ebenenwort", () => {
    // `north-chungcheong` bricht das Muster ihrer Schwester `chungcheongnam-do`.
    expect(enAdminPhrase("en", kr("Cheongju", "north-chungcheong")))
      .toContain("the province of North Chungcheong");
    expect(enAdminPhrase("en", kr("Cheonan", "chungcheongnam-do")))
      .toContain("the province of Chungcheongnam");
  });
});

describe("Bangladesch: eine Division traegt ihr Ebenenwort schon", () => {
  it("deckt alle 8 gemessenen Divisionen ab", () => {
    expect(BD_ALLE.length).toBe(8);
    expect(BD_ADMIN_COUNT).toBe(8);
    const stumm = BD_ALLE.filter((r) => !hasEnAdmin(bd("Testort", r)));
    expect(stumm, "Divisionen ohne Zeile").toEqual([]);
  });

  it("sagt „Division“ genau einmal", () => {
    // `dhaka-division` druckt im Speicher „Dhaka Division". Eine Vorlage ergaebe „the Dhaka
    // Division Division".
    for (const r of BD_ALLE) {
      const s = enAdminPhrase("en", bd("Testort", r))!;
      expect((s.match(/Division/g) ?? []).length, `${r}: „${s}"`).toBe(1);
    }
    expect(enAdminPhrase("en", bd("Narayanganj", "dhaka-division"))).toContain("the Dhaka Division");
    expect(enAdminPhrase("en", bd("Bogra", "rajshahi-division"))).toContain("the Rajshahi Division");
  });

  it("schweigt bei der Stadt, die wie ihre Division heisst", () => {
    // Dafuer traegt `bare` den Namen OHNE das Ebenenwort.
    expect(enAdminPhrase("en", bd("Dhaka", "dhaka-division"))).toBeUndefined();
    expect(enAdminPhrase("en", bd("Chittagong", "chittagong"))).toBeUndefined();
    expect(enAdminPhrase("en", bd("Sylhet", "sylhet-division"))).toBeUndefined();
  });
});
