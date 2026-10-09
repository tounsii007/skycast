// WÄCHTER für die dänische Ortsschicht (Kampagne 09.10.2026: dänische Texte für dänische
// Orte, und nur dafür). Schwester von nl-city-copy.test.ts, gb-city-copy.test.ts und
// fr-city-copy.test.ts, und sie erbt deren Befunde, statt sie noch einmal zu bezahlen.
//
// DER UMFANG. Die Schicht darf ausschliesslich bei lang="da" UND einem Ort in Dänemark
// greifen. Die gefährlichsten Negativfälle sind hier die beiden anderen Teile des
// Reichsverbands: `lang-country.ts` führt unter `da` auch **GL** und **FO**. Grönland ist
// arktisch, die Färöer liegen mitten im Nordatlantik — kein Satz dieser Tabelle über
// Buchenwald, Nachtfrost im April, Den Jyske Højderyg oder die Ostsee trifft dort zu, und eine
// Region namens „Region Midtjylland" gibt es weder in Nuuk noch in Tórshavn. Dass es
// København auf Dänisch gibt, sieht man beim Lesen; dass es Tórshavn auf Dänisch NICHT geben
// darf, sieht man nur so.
//
// DIE SPRACHE. Das Dänische hat dieselbe Falle wie das Deutsche und das Niederländische: im
// NEBENSATZ steht die Personalform nach dem Subjekt, aber die Satzadverbialstellung kippt, und
// `{mekanik}` ist ein fertiger HAUPTSATZ. Stünde er hinter „fordi", „hvor", „saa at" oder
// „selvom", wäre die Wortstellung falsch, und beim Lesen der Schablone fällt das nicht auf.
// Die deutsche Kampagne ist genau hier hineingelaufen. Der Wächter prüft darum, dass
// {mekanik} IMMER satzinitial steht.
//
// DIE ORTSKLASSE. Dänemark hat hier dasselbe Problem wie Grossbritannien und die USA: die
// Tabelle führt neben Städten auch vier Kommunen, fünf Stadtteile, eine Vorstadt und eine
// Streusiedlung. „Byen" wäre über Lolland Kommune und über Klinteby Frihed schlicht falsch
// ([[vorlage-nannte-jede-kleinstadt-die-stadt]]). Das Wort darf deshalb in KEINER Schablone
// stehen; es kommt aus dem Feld `slags`.
//
// DIE TYPOGRAFIE. lib/seo/typography.guard erkennt diese Datei NICHT als dänisch — seine
// Spracherkennung geht auf einen `da: {`-Block oder auf einen Dateinamen, der auf `da.ts`
// endet. Das ist dieselbe Lücke, die die französische und die niederländische Kampagne
// gefunden haben, und darum prüft der Wächter hier von Hand: kurzer Gedankenstrich mit
// Leerzeichen, gerader Apostroph, kein geschütztes Leerzeichen.
//
// Die Prüfungen lesen die SCHABLONEN und nicht nur die Ausgabe: ein Fehler, der nur bei dem
// einen Ort auftritt, der gerade auf diese Schablone gehasht wird, wäre sonst eine Frage des
// Zufalls statt eine Frage des Wächters ([[waechter-ohne-verhaltensunterschied-muss-die-quelle-lesen]]).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DA_CC,
  DA_STEDER,
  DA_STEDER_KEYS,
  EGN_MEKANIK,
  EGN_MEKANIK_2,
  daStedFakta,
  erDaSide,
} from "./da-city-facts";
import {
  DA_CITY_SKABELONER,
  DA_CITY_VIEWS,
  DA_TITEL_STIGE,
  DA_VISNING_TITLER,
  daCityCopy,
  daCityFaq,
  daCityProfile,
  daCityTitle,
  daSkabelon,
  daVerticalLead,
  daViewTitle,
} from "./da-city-copy";
import { DA_REGION_SLUGS, DA_SITEMAP_SLUGS } from "./da-sitemap-slugs";
import { localizedRegion } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const FACTS_SRC = readFileSync(join(process.cwd(), "src/lib/seo/da-city-facts.ts"), "utf8");
const COPY_SRC = readFileSync(join(process.cwd(), "src/lib/seo/da-city-copy.ts"), "utf8");

const sted = (slug: string, name: string, cc = "DK") => ({ slug, name, countryCode: cc });
const ODENSE = sted("odense", "Odense");

const RAEKKER = Object.entries(DA_STEDER).map(([key, f]) => ({ key, slug: key.slice("dk/".length), f }));

/** Nur die Zeichenketten, die wirklich ausgeliefert werden. Kommentare trägt die Datei
 *  reichlich, und in einem Kommentar darf ein langer Gedankenstrich stehen. Blockkommentare
 *  zuerst, und der regulaere Ausdruck hoert am schliessenden Sternstrich auf, nicht an einem
 *  Pfad darin — genau diese Zeile hat sich selbst gefangen, als sie das Zeichenpaar woertlich
 *  schrieb ([[blockkommentar-schliesst-am-pfad]]). */
function strengeFra(src: string): string[] {
  const udenBlok = src.replace(/\/\*[\s\S]*?\*\//g, "");
  const udenLinje = udenBlok
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("//"))
    .join("\n");
  return [...udenLinje.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
}

/** Alle gerenderten Absätze: jede Ansicht für jeden Ort. Einmal gebaut, von mehreren
 *  Prüfungen gelesen. */
const RENDERET = RAEKKER.flatMap(({ slug, f }) =>
  DA_CITY_VIEWS.map((v) => ({ slug, view: v, text: daSkabelon(v, slug, f, `${slug}|${v}`) })).filter(
    (r): r is { slug: string; view: (typeof DA_CITY_VIEWS)[number]; text: string } => r.text !== null,
  ),
);

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-facts: porten", () => {
  it("griber ikke på noget andet sprog end dansk", () => {
    for (const lang of ["de", "en", "nl", "sv", "nb", "fi", "is", "fr", "es"]) {
      expect(erDaSide(lang, "DK"), lang).toBe(false);
      expect(daCityCopy("weather", lang, ODENSE), lang).toBeUndefined();
      expect(daCityTitle("Odense", lang, ODENSE), lang).toBeUndefined();
      expect(daCityFaq(lang, ODENSE), lang).toEqual([]);
    }
  });

  it("griber ikke uden for Danmark, heller ikke på dansk", () => {
    // Rigsfællesskabet er den farlige del: GL og FO løber under `da` i lang-country.
    for (const cc of ["GL", "FO", "SE", "NO", "DE", "IS"]) {
      expect(erDaSide("da", cc), cc).toBe(false);
      expect(daCityCopy("weather", "da", sted("odense", "Odense", cc)), cc).toBeUndefined();
      expect(daCityFaq("da", sted("odense", "Odense", cc)), cc).toEqual([]);
    }
    expect([...DA_CC]).toEqual(["DK"]);
  });

  it("betjener ingen skjult navnefælle", () => {
    expect(daStedFakta({ ...ODENSE, shadowed: true })).toBeUndefined();
    expect(daCityCopy("weather", "da", { ...ODENSE, shadowed: true })).toBeUndefined();
  });

  it("svarer slet ikke uden landekode", () => {
    expect(daStedFakta({ name: "Odense", slug: "odense" })).toBeUndefined();
    expect(erDaSide("da", undefined)).toBe(false);
  });

  it("griber på dansk i Danmark", () => {
    expect(erDaSide("da", "DK")).toBe(true);
    expect(erDaSide("da", "dk")).toBe(true);
    expect(daCityCopy("weather", "da", ODENSE)).toBeTypeOf("string");
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-facts: faktatabellen", () => {
  it("fører hver nøgle som dk/<slug> med små bogstaver", () => {
    for (const { key } of RAEKKER) {
      expect(key, key).toMatch(/^dk\/[a-z0-9-]+$/);
    }
  });

  it("har ingen nøgle, kildeteksten tæller anderledes end køretiden", () => {
    // U+00A0 foran et kolon gør en linje usynlig for VÆRKTØJERNE, mens tsc løber videre.
    const iKilden = [...FACTS_SRC.matchAll(/^ {2}"(dk\/[a-z0-9-]+)": \{/gm)].map((m) => m[1]);
    expect(iKilden.length).toBe(DA_STEDER_KEYS.length);
    expect([...iKilden].sort()).toEqual([...DA_STEDER_KEYS].sort());
  });

  it("bærer intet hårdt mellemrum og ingen blød bindestreg i nogen af de to kildefiler", () => {
    for (const [navn, src] of [["facts", FACTS_SRC], ["copy", COPY_SRC]] as const) {
      expect(src.includes(" "), navn + ": U+00A0").toBe(false);
      expect(src.includes("­"), navn + ": U+00AD").toBe(false);
      expect(src.includes("​"), navn + ": U+200B").toBe(false);
    }
  });

  it("dækker PRÆCIS de danske sitemap-slugs, bortset fra de fem regioner", () => {
    const vil = DA_SITEMAP_SLUGS.filter((s) => !DA_REGION_SLUGS.includes(s)).sort();
    const har = RAEKKER.map((r) => r.slug).sort();
    expect(har).toEqual(vil);
  });

  it("holder regionsnavene UDE af tabellen — de er ikke steder", () => {
    for (const r of DA_REGION_SLUGS) {
      expect(DA_STEDER[`dk/${r}`], r).toBeUndefined();
    }
  });

  it("giver hver række en egn, begge mekaniktabeller kender", () => {
    for (const { key, f } of RAEKKER) {
      expect(EGN_MEKANIK[f.egn], key).toBeTypeOf("string");
      expect(EGN_MEKANIK_2[f.egn], key).toBeTypeOf("string");
    }
  });

  it("giver hver række en region, der ligner en dansk region", () => {
    const gyldige = new Set([
      "Region Hovedstaden", "Region Sjælland", "Region Syddanmark",
      "Region Midtjylland", "Region Nordjylland",
    ]);
    for (const { key, f } of RAEKKER) expect(gyldige.has(f.region), `${key}: ${f.region}`).toBe(true);
  });

  it("skriver hver mekaniklinje som hovedsætning med stort begyndelsesbogstav og uden slutpunktum", () => {
    const alle = [
      ...Object.entries(EGN_MEKANIK),
      ...Object.entries(EGN_MEKANIK_2),
      ...RAEKKER.flatMap(({ key, f }) => [[`${key}.eget`, f.eget], [`${key}.eget2`, f.eget2]] as const),
    ];
    for (const [navn, s] of alle) {
      expect(s[0], `${navn}: stort begyndelsesbogstav`).toBe(s[0].toUpperCase());
      expect(s.endsWith("."), `${navn}: intet slutpunktum`).toBe(false);
      expect(s.trim(), navn).toBe(s);
    }
  });

  it("siger aldrig det samme i de to mekaniktabeller", () => {
    for (const egn of Object.keys(EGN_MEKANIK) as (keyof typeof EGN_MEKANIK)[]) {
      expect(EGN_MEKANIK[egn], egn).not.toBe(EGN_MEKANIK_2[egn]);
    }
  });

  it("giver ikke to steder den samme beliggenhed, og heller ikke den samme korte form", () => {
    for (const felt of ["beliggenhed", "naer"] as const) {
      const set = new Map<string, string>();
      for (const { key, f } of RAEKKER) {
        const v = f[felt];
        expect(set.get(v), `${felt}: ${key} = ${set.get(v)}`).toBeUndefined();
        set.set(v, key);
      }
    }
  });

  it("giver ikke to steder den samme egne sætning, heller ikke på kryds", () => {
    const set = new Map<string, string>();
    for (const { key, f } of RAEKKER) {
      for (const [n, v] of [["eget", f.eget], ["eget2", f.eget2]] as const) {
        expect(set.get(v), `${key}.${n} = ${set.get(v)}`).toBeUndefined();
        set.set(v, `${key}.${n}`);
      }
    }
  });

  it("giver hvert sted to egne sætninger med forskellig indgang", () => {
    // Samme indgang betyder: de første fire ord er de samme. Det er den fejl, den tyske
    // kampagne fandt, da fire Ems-byer laa i en og samme charge.
    for (const { key, f } of RAEKKER) {
      const a = f.eget.toLowerCase().split(/\s+/).slice(0, 4).join(" ");
      const b = f.eget2.toLowerCase().split(/\s+/).slice(0, 4).join(" ");
      expect(a, key).not.toBe(b);
    }
  });

  it("lader beliggenheden begynde med et forholdsord, så den passer efter ligger", () => {
    // Kontrakten: "{Slags} ligger {beliggenhed}". En ledsætning ("hvor Gudenåen …") eller et
    // forholdsord, der ikke kan bære et areal ("over den vestlige del af …"), bryder den.
    // Begge fejl stod i den første udgave og blev fundet ved at LÆSE den gengivne tekst.
    // Et positivt foregribende udtryk og IKKE en ordgraense: ordgraensen i JavaScript er
    // ASCII, saa det danske forholdsord slutter paa et tegn, der ikke hoerer til den, og
    // graensen findes derfor slet ikke efter det. Vogteren faldt selv i den faelde her og
    // meldte Charlottenlund som fejl ([[waechter-wortgrenze-ist-ascii]]).
    const forholdsord = /^(ved|på|i|for enden af|under|mellem|langs|ud til|ud mod|midt|inde|højt|nordvest|vest|omkring)(?=\s)/;
    for (const { key, f } of RAEKKER) {
      expect(forholdsord.test(f.beliggenhed), `${key}: ${f.beliggenhed}`).toBe(true);
      expect(forholdsord.test(f.naer), `${key} (naer): ${f.naer}`).toBe(true);
      expect(f.beliggenhed.endsWith("."), key).toBe(false);
      expect(f.naer.includes(","), `${key}: den korte form bærer intet komma`).toBe(false);
    }
  });

  it("nævner i beliggenheden aldrig stedets eget navn", () => {
    // En plads, der placeres med sit eget navn, siger ingenting. Undtagelsen er et VAND eller
    // en bugt, der er opkaldt EFTER stedet (Vejle Fjord, Aarhus Bugt) — der går navngivningen
    // den anden vej, og at nævne det er oplysende. Her prøves kun den korte form, hvor den
    // undtagelse ikke findes.
    const navne: Record<string, string> = {
      "dk/copenhagen": "København", "dk/arhus": "Århus", "dk/norresundby": "Nørresundby",
    };
    for (const { key, f } of RAEKKER) {
      const navn = navne[key] ?? key.slice(3).replace(/-/g, " ");
      const stam = navn.split(/[ -]/)[0].toLowerCase();
      if (stam.length < 5) continue; // for korte stammer rammer tilfældige ord
      if (f.vand && f.naer.toLowerCase().includes(stam)) continue; // navngivet EFTER stedet
      expect(f.naer.toLowerCase().includes(stam), `${key}: ${f.naer}`).toBe(false);
    }
  });

  it("giver hvert sted en slags, og bruger byen kun hvor det er en by", () => {
    const gyldige = new Set(["byen", "bydelen", "forstaden", "kommunen", "området"]);
    for (const { key, f } of RAEKKER) expect(gyldige.has(f.slags), `${key}: ${f.slags}`).toBe(true);
    // De fire kommunesider HEDDER kommune og må ikke kaldes en by.
    for (const { key, f } of RAEKKER) {
      if (/kommune/.test(key)) expect(f.slags, key).toBe("kommunen");
    }
  });

  it("siger i ingen egen sætning det samme som stedets egen egnsmekanik", () => {
    // Elleve af de halvtreds rækker gjorde præcis det i første udgave: Hillerød gentog
    // nordsjaellands mekanik ordret, Ringsted sjaellands, Silkeborg soehoejlandets anden
    // formulering, Herning vestjyllands, Hjørring vendsyssels BEGGE, Aalborg limfjordens.
    // Ingen vogter var rød — fejlen blev fundet ved at LÆSE de halvtreds kort
    // ([[waechter-ohne-verhaltensunterschied-muss-die-quelle-lesen]]). Det gør ondt netop i
    // FAQ'en, hvor de to står i det SAMME svar.
    const sh = (t: string) => {
      const w = t.toLowerCase().replace(/[^a-zæøå0-9 ]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 4 <= w.length; i++) out.add(w.slice(i, i + 4).join(" "));
      return out;
    };
    for (const { key, f } of RAEKKER) {
      for (const [n, egen] of [["eget", f.eget], ["eget2", f.eget2]] as const) {
        for (const [m, mek] of [["1", EGN_MEKANIK[f.egn]], ["2", EGN_MEKANIK_2[f.egn]]] as const) {
          const A = sh(egen), B = sh(mek);
          let inter = 0;
          for (const x of A) if (B.has(x)) inter++;
          const andel = inter / Math.min(A.size, B.size);
          expect(andel, `${key}.${n} mod mekanik ${m} (${f.egn}): ${(andel * 100).toFixed(0)} %`).toBeLessThan(0.3);
        }
      }
    }
  });

  it("lader ingen egen sætning begynde med den stedklasse, skabelonen allerede har sat", () => {
    // Odense bar "Byen ligger lige langt fra Lillebælt og Storebælt", og skabelonen satte
    // "Byen ligger midt på Fyn." lige foran — to gange samme indledning i ét afsnit.
    for (const { key, f } of RAEKKER) {
      for (const [n, egen] of [["eget", f.eget], ["eget2", f.eget2]] as const) {
        expect(/^(Byen|Bydelen|Kommunen|Forstaden|Området)\s+ligger\b/.test(egen), `${key}.${n}: ${egen.slice(0, 60)}`).toBe(false);
      }
    }
  });

  it("bærer intet tal i nogen stedsætning — mekanismer ældes ikke, millimeter gør", () => {
    // De to undtagelser er faste geografiske mål og én dateret begivenhed; begge er
    // uforanderlige og staar navngivet i filhovedet.
    const undtaget = /fire kilometer over til Helsingborg|2\. juli 2011|tredive kilometer inde fra Kattegat|ti kilometer inde fra Lillebælt/;
    for (const { key, f } of RAEKKER) {
      for (const [n, s] of [["eget", f.eget], ["eget2", f.eget2]] as const) {
        if (undtaget.test(s)) continue;
        expect(/\d/.test(s), `${key}.${n}: ${s}`).toBe(false);
      }
    }
  });

  it("bruger ordet blæst ingen steder — med et bynavn er det en koncertscene", () => {
    // Målt 09.10.2026: "blæst århus" / "blæst odense" giver koncerter, billetter og Odeon.
    for (const s of [...strengeFra(FACTS_SRC), ...strengeFra(COPY_SRC)]) {
      expect(/\bblæst\b/i.test(s), s.slice(0, 80)).toBe(false);
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-copy: skabelonerne", () => {
  const ALLE = Object.entries(DA_CITY_SKABELONER).flatMap(([v, p]) =>
    [...p.basis, ...(p.vand ?? [])].map((t, i) => ({ v, i, t })),
  );

  it("læser overhovedet skabeloner", () => {
    expect(DA_CITY_VIEWS.length).toBeGreaterThanOrEqual(25);
    expect(ALLE.length).toBeGreaterThanOrEqual(150);
  });

  it("giver hver visning mindst seks basisskabeloner", () => {
    for (const v of DA_CITY_VIEWS) {
      expect(DA_CITY_SKABELONER[v].basis.length, v).toBeGreaterThanOrEqual(6);
    }
  });

  it("bærer {beliggenhed} i HVER skabelon", () => {
    for (const { v, i, t } of ALLE) expect(t.includes("{beliggenhed}"), `${v}#${i}`).toBe(true);
  });

  it("sætter {mekanik} i hver skabelon præcis én gang og altid satsinitialt", () => {
    for (const { v, i, t } of ALLE) {
      expect(t.split("{mekanik}").length - 1, `${v}#${i}`).toBe(1);
      const foer = t.slice(0, t.indexOf("{mekanik}")).trimEnd();
      // Satsinitialt: lige efter et punktum, eller allerførst.
      expect(foer === "" || foer.endsWith("."), `${v}#${i}: {mekanik} står ikke satsinitialt`).toBe(true);
    }
  });

  it("sætter {mekanik} aldrig efter et underordnende bindeord", () => {
    const bindeord = /\b(fordi|hvor|saa at|så at|selvom|naar|når|hvis|at)\s*\{mekanik\}/i;
    for (const { v, i, t } of ALLE) expect(bindeord.test(t), `${v}#${i}`).toBe(false);
  });

  it("sætter {vand} kun i vand-puljen, aldrig i basis", () => {
    for (const v of DA_CITY_VIEWS) {
      for (const t of DA_CITY_SKABELONER[v].basis) {
        expect(t.includes("{vand}"), `${v} basis`).toBe(false);
      }
    }
  });

  it("nævner i ingen skabelon ordet byen — stedklassen kommer fra kortet", () => {
    for (const { v, i, t } of ALLE) {
      expect(/\bbyen\b/.test(t), `${v}#${i}: ${t.slice(0, 70)}`).toBe(false);
      expect(/\bbydelen\b|\bkommunen\b|\bforstaden\b/.test(t), `${v}#${i}`).toBe(false);
    }
  });

  it("bruger ingen plads, der ikke findes", () => {
    const kendte = new Set(["by", "slags", "Slags", "regionI", "mekanik", "beliggenhed", "vand"]);
    for (const { v, i, t } of ALLE) {
      for (const m of t.matchAll(/\{(\w+)\}/g)) {
        expect(kendte.has(m[1]), `${v}#${i}: ukendt plads {${m[1]}}`).toBe(true);
      }
    }
  });

  it("nævner stedet i hver skabelon", () => {
    for (const { v, i, t } of ALLE) {
      expect(t.includes("{by}") || t.includes("{Slags}") || t.includes("{slags}"), `${v}#${i}`).toBe(true);
    }
  });

  it("skriver dansk typografi: kort tankestreg med mellemrum, lige apostrof", () => {
    for (const { v, i, t } of ALLE) {
      expect(t.includes("—"), `${v}#${i}: lang tankestreg`).toBe(false);
      expect(t.includes("’"), `${v}#${i}: krøllet apostrof`).toBe(false);
      expect(/\S–|–\S/.test(t), `${v}#${i}: tankestreg uden mellemrum`).toBe(false);
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-copy: den gengivne sætning", () => {
  it("gengiver hver visning for hvert sted, undtagen bølger uden vand", () => {
    const udenVand = RAEKKER.filter((r) => !r.f.vand).length;
    expect(RENDERET.length).toBe(RAEKKER.length * DA_CITY_VIEWS.length - udenVand);
  });

  it("skriver bølger kun hvor stedet ligger ved vand", () => {
    for (const { slug, f } of RAEKKER) {
      const t = daSkabelon("surf", slug, f, `${slug}|surf`);
      expect(t === null, `${slug}: vand=${f.vand ?? "-"}`).toBe(!f.vand);
    }
  });

  it("lader ingen fuge stå og bliver ved med at være ét afsnit", () => {
    for (const { slug, view, text } of RENDERET) {
      expect(/\{\w+\}/.test(text), `${slug}/${view}: ${text.slice(0, 90)}`).toBe(false);
      expect(text.includes("\n"), `${slug}/${view}`).toBe(false);
      expect(text).toMatch(/\.$/);
      expect(/\s{2,}/.test(text), `${slug}/${view}: dobbelt mellemrum`).toBe(false);
      expect(/\s[,.]/.test(text), `${slug}/${view}: mellemrum foran tegn`).toBe(false);
      expect(/\.\./.test(text), `${slug}/${view}: dobbelt punktum`).toBe(false);
    }
  });

  it("giver ikke to steder den samme sætning i den samme visning", () => {
    const set = new Map<string, string>();
    for (const { slug, view, text } of RENDERET) {
      const n = `${view}|${text}`;
      expect(set.get(n), `${view}: ${slug} = ${set.get(n)}`).toBeUndefined();
      set.set(n, slug);
    }
  });

  it("giver aldrig det samme sted den samme sætning på to visninger", () => {
    // Det var en ægte fejl i første udgave: Greve fik ordret samme afsnit paa heat og
    // climateheat, fordi den samme linje stod i begge puljer.
    for (const { slug } of RAEKKER) {
      const set = new Map<string, string>();
      for (const r of RENDERET.filter((x) => x.slug === slug)) {
        expect(set.get(r.text), `${slug}: ${r.view} = ${set.get(r.text)}`).toBeUndefined();
        set.set(r.text, r.view);
      }
    }
  });

  it("bærer på HVER visning en af stedets to egne sætninger, og veksler mellem dem", () => {
    for (const { slug, f } of RAEKKER) {
      const r = RENDERET.filter((x) => x.slug === slug);
      const a = r.filter((x) => x.text.includes(f.eget)).length;
      const b = r.filter((x) => x.text.includes(f.eget2)).length;
      expect(a + b, slug).toBe(r.length);
      expect(a, `${slug}: eget bruges aldrig`).toBeGreaterThan(0);
      expect(b, `${slug}: eget2 bruges aldrig`).toBeGreaterThan(0);
    }
  });

  it("bærer på hver visning enten den fulde eller den korte beliggenhed, og den fulde på hovedsiden", () => {
    for (const { slug, f } of RAEKKER) {
      for (const r of RENDERET.filter((x) => x.slug === slug)) {
        const fuld = r.text.includes(f.beliggenhed);
        const kort = r.text.includes(f.naer);
        expect(fuld || kort, `${slug}/${r.view}`).toBe(true);
        if (r.view === "weather") expect(fuld, `${slug}: hovedsiden skal bære den fulde form`).toBe(true);
      }
    }
  });

  it("holder tvillingeandelen pr. bypar under grænsen, med afstand", () => {
    // Målestokken er delte seks-ords-rækker, delt af den mindste af de to mængder — den samme,
    // den tyske og den nederlandske kampagne brugte, med 33 % som grænse. Her tælles, hvor
    // MANGE visninger ét bypar deler over grænsen: er det få, læser ingen to sider ens.
    const sh = (t: string) => {
      const w = t.toLowerCase().replace(/[^a-zæøå0-9 ]/g, " ").split(/\s+/).filter(Boolean);
      const s = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(" "));
      return s;
    };
    const pr: Record<string, Map<string, Set<string>>> = {};
    for (const r of RENDERET) (pr[r.slug] ??= new Map()).set(r.view, sh(r.text));
    const slugs = Object.keys(pr);
    let vaerst = 0;
    let par = "";
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        let n = 0;
        for (const [v, A] of pr[slugs[i]]) {
          const B = pr[slugs[j]].get(v);
          if (!B || !A.size || !B.size) continue;
          let inter = 0;
          for (const x of A) if (B.has(x)) inter++;
          if (inter / Math.min(A.size, B.size) > 0.33) n++;
        }
        if (n > vaerst) { vaerst = n; par = `${slugs[i]} ~ ${slugs[j]}`; }
      }
    }
    // Målt 09.10.2026: 5 af 27. Den britiske skrev 11 af 19 ned som sit resultat, den
    // nederlandske havde 13 af 19 før sin rettelse. Grænsen er sat med luft over målingen,
    // men under husets niveau — hæves den, er det ikke til at skelne fra at svække den
    // ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]).
    expect(vaerst, `værste par: ${par}`).toBeLessThanOrEqual(8);
  });

  it("sætter aldrig et sted i en region, der hedder det samme som det selv", () => {
    for (const { slug, f } of RAEKKER) {
      const t = daSkabelon("weather", f.region, f, `${slug}|weather`);
      expect(t, slug).not.toContain(`, i ${f.region}, i ${f.region}`);
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-copy: portrættet på hovedsiden", () => {
  it("begynder med stedets navn, så snippet-snittet ikke taber det", () => {
    // composeMetaDesc skærer ved den første sætningsgrænse. Står stedet ikke i den første
    // ledsætning, går det tabt i søgeresultatet ([[meta-lead-schnitt-nicht-den-absatz-pruefen]]).
    for (const { slug, f } of RAEKKER) {
      const t = daSkabelon("weather", slug, f, `${slug}|weather`)!;
      const foerste = t.split(/(?<=\.)\s/)[0];
      expect(foerste.toLowerCase(), `${slug}: ${foerste}`).toContain(slug.split("-")[0].slice(0, 5));
    }
  });

  it("er den samme streng, som daCityProfile leverer", () => {
    expect(daCityProfile("da", ODENSE)).toBe(daCityCopy("weather", "da", ODENSE));
    expect(daCityProfile("de", ODENSE)).toBeUndefined();
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-copy: titlerne", () => {
  it("holder hovedtitlen inden for budgettet for hvert eneste stednavn", () => {
    for (const { slug, f } of RAEKKER) {
      void f;
      const t = daCityTitle(slug, "da", sted(slug, slug))!;
      expect(t, slug).toBeTypeOf("string");
      expect(titleWidth(t), `${slug}: ${t} (${titleWidth(t)})`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  it("siger 14 dage og aldrig 16 — Trends DK måler 16 dage til 0,00", () => {
    for (const trin of DA_TITEL_STIGE) {
      const t = trin("X");
      expect(/16/.test(t), t).toBe(false);
      expect(/10 dage|7 dage/.test(t), t).toBe(false);
    }
    for (const t of Object.values(DA_VISNING_TITLER)) {
      expect(/16 dag/.test(t), t).toBe(false);
    }
  });

  it("bærer stedet i hvert titeltrin, også det korteste", () => {
    for (const trin of DA_TITEL_STIGE) expect(trin("Esbjerg")).toContain("Esbjerg");
  });

  it("falder kun nedad i stigen — hvert trin er kortere end det forrige", () => {
    const b = DA_TITEL_STIGE.map((f) => titleWidth(f("Esbjerg")));
    for (let i = 1; i < b.length; i++) expect(b[i], `trin ${i}`).toBeLessThan(b[i - 1]);
  });

  it("holder hver visningstitel inden for budgettet for hvert stednavn", () => {
    for (const v of Object.keys(DA_VISNING_TITLER) as (keyof typeof DA_VISNING_TITLER)[]) {
      for (const { slug } of RAEKKER) {
        const t = daViewTitle(v, slug, "da", sted(slug, slug))!;
        expect(titleWidth(t), `${v}/${slug}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      }
    }
  });

  it("holder hver visningstitel inden for budgettet OGSÅ med regionen i etiketten", () => {
    // DEN RIGTIGE GRUNDMÆNGDE. Ruten giver ikke det bare navn, men cityLabelWithRegion(...),
    // og for de to danske steder, hvis navn kolliderer med et andet, er det navnet PLUS
    // regionen i parentes. Siden de fem danske regioner den 09.10.2026 fik deres danske navn,
    // er den etikette ni enheder længere end før ("Capital Region" -> "Region Hovedstaden").
    // En vogter, der kun prøver det bare navn, måler den forkerte mængde
    // ([[waechter-prueft-die-falsche-grundgesamtheit]]).
    //
    // TO TITLER KAN IKKE HOLDES, og det er en grænse i dækslet og ikke en forsømmelse: når
    // hovedet ALENE er for bredt, kan dækslet kun vælge mellem et for bredt hoved og et uden
    // stedet, og stedet vinder. `prognosesikkerhed` er ét dansk ord på sytten enheder, og
    // `bedste rejsetid` er vendingen selv. De står navngivet her, og listen må kun blive
    // kortere.
    const OVER = new Set(["confidence", "besttime"]);
    for (const etiket of ["Frederiksberg (Region Hovedstaden)", "Viby (Region Midtjylland)"]) {
      for (const v of Object.keys(DA_VISNING_TITLER) as (keyof typeof DA_VISNING_TITLER)[]) {
        const t = daViewTitle(v, etiket, "da", sted("frederiksberg", "Frederiksberg"))!;
        expect(t, `${v}: stedet skal overleve`).toContain(etiket.split(" (")[0]);
        if (OVER.has(v) && etiket.startsWith("Frederiksberg")) {
          expect(titleWidth(t), `${v}/${etiket}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET + 3);
        } else {
          expect(titleWidth(t), `${v}/${etiket}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        }
      }
    }
  });

  it("efterlader aldrig et hængende småord, når dækslet har skåret", () => {
    // MÅLT FEJL: "UV-indeks Frederiksberg (Region Hovedstaden) i". Står der ord MELLEM
    // ledeordet og skilletegnet, er hovedet selv for bredt, og dækslet falder tilbage på at
    // korte fra ENDEN — og så ender titlen midt i en forholdsordsforbindelse. Alt, hvad der
    // ikke er ledeordet og stedet, hører efter skilletegnet.
    for (const etiket of ["Frederiksberg (Region Hovedstaden)", "Bornholms Regionskommune", "Odense"]) {
      for (const v of Object.keys(DA_VISNING_TITLER) as (keyof typeof DA_VISNING_TITLER)[]) {
        const t = daViewTitle(v, etiket, "da", sted("x", "Odense"))!;
        expect(/\s(i|og|på|til|de|er|som|med)$/.test(t), `${v}/${etiket}: ${t}`).toBe(false);
        expect(/[–-]$/.test(t.trim()), `${v}/${etiket}: ${t}`).toBe(false);
      }
    }
  });

  it("bærer stedet i hver visningstitel, også efter dækslet", () => {
    const LANG = "Bornholms Regionskommune";
    for (const v of Object.keys(DA_VISNING_TITLER) as (keyof typeof DA_VISNING_TITLER)[]) {
      const t = daViewTitle(v, LANG, "da", sted("bornholms-regionskommune", "Bornholms Regionskommune"))!;
      expect(t, v).toContain("Bornholms");
    }
  });

  it("nævner regionen i INGEN titel — de danske markedsledere gør det ikke", () => {
    const titler = [...DA_TITEL_STIGE.map((f) => f("X")), ...Object.values(DA_VISNING_TITLER)];
    for (const t of titler) expect(/\bRegion\b/.test(t), t).toBe(false);
  });

  it("bruger de MÅLTE danske ledeord og ikke fagsprogets", () => {
    const T = DA_VISNING_TITLER;
    expect(T.pollen).toContain("Pollental");       // pollental 23,09 mod pollenvarsel 0,00
    expect(T.pollen).not.toContain("pollenvarsel");
    expect(T.uv).toContain("UV-indeks");
    expect(T.uv).toContain("i dag");           // med bindestreg, som markedet skriver det
    expect(T.uv).not.toContain("UV-index");
    expect(T.wind).toContain("vindstød");          // 9,72 mod vindstyrke 0,70
    expect(T.wind).not.toContain("vindstyrke");
    expect(T.solar).toContain("Solceller");        // 42,81 mod solenergi 0,87
    expect(T.solar).not.toContain("solenergi");
    expect(T.flood).toContain("Oversvømmelse");    // 6,53 mod stormflod 0,38
    expect(T.longrange).toContain("Langtidsvarsel"); // DMI's ord; 46 af 50 stedbundne lister
    expect(T.climate).not.toContain("klimatabel"); // tom i alle fire målte byer
    expect(T.surf).toContain("vandtemperatur");    // 8,98; nævner havnen/fjorden ved navn
    expect(T.nowcast).toContain("Vejrradar");      // 46 af 50 stedbundne mod regnradars 43
    expect(T.nowcast).not.toContain("Regnradar");  // Trends 0,72, og tom for Esbjerg
  });

  it("griber ikke uden for porten", () => {
    expect(daViewTitle("uv", "Odense", "de", ODENSE)).toBeUndefined();
    expect(daViewTitle("uv", "Nuuk", "da", sted("nuuk", "Nuuk", "GL"))).toBeUndefined();
    // Et dansk sted UDEN kort får heller ingen titel — porten har fire trin, ikke to.
    expect(daCityTitle("Skive", "da", sted("skive", "Skive"))).toBeUndefined();
  });

  it("skriver dansk typografi i hver titel", () => {
    for (const t of [...DA_TITEL_STIGE.map((f) => f("X")), ...Object.values(DA_VISNING_TITLER)]) {
      expect(t.includes("—"), t).toBe(false);
      expect(t.includes(" "), t).toBe(false);
      if (t.includes("–")) expect(/ – /.test(t), t).toBe(true);
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("da-city-copy: FAQ og forsætningen", () => {
  it("stiller to spørgsmål, begge med et stedbundet svar", () => {
    const f = daCityFaq("da", ODENSE);
    expect(f.length).toBe(2);
    for (const { q, a } of f) {
      expect(q).toContain("Odense");
      expect(q.endsWith("?"), q).toBe(true);
      expect(a.length).toBeGreaterThan(80);
      expect(a.endsWith("."), a).toBe(true);
    }
  });

  it("giver ikke to steder det samme svar", () => {
    const set = new Map<string, string>();
    for (const { slug } of RAEKKER) {
      for (const { a } of daCityFaq("da", sted(slug, slug))) {
        expect(set.get(a), `${slug} = ${set.get(a)}`).toBeUndefined();
        set.set(a, slug);
      }
    }
  });

  it("oversætter rain til nowcast, så radarsiden ikke er den eneste uden forsætning", () => {
    // Den vigtigste linje i tabellen: city-vertical-context kalder radarsiden `rain`, dette
    // lag kalder den `nowcast`. Uden oversættelsen stod netop visningen med den største
    // efterspørgsel uden tekst ([[waechter-sieht-nur-woertliche-aufrufe]]).
    expect(daVerticalLead("rain", "da", ODENSE)).toBe(daCityCopy("nowcast", "da", ODENSE));
    expect(daVerticalLead("air", "da", ODENSE)).toBe(daCityCopy("air", "da", ODENSE));
    expect(daVerticalLead("rain", "de", ODENSE)).toBeUndefined();
    expect(daVerticalLead("findesikke", "da", ODENSE)).toBeUndefined();
  });
});

// ══════════════════════════════════════════════════════════════════════════════════════════
describe("de fem danske regioner har et dansk navn", () => {
  // MÅLT PÅ DEN LEVENDE SIDE 09.10.2026: /da/weather/denmark/capital-region bar overskriften
  // "Vejr i Capital Region, Danmark", og brødkrummen på ALLE 50 danske bysider sagde
  // "Central Jutland" og "South Denmark". place-region-exonyms havde rækker for de fem
  // regioner i atten sprog — men ikke i dansk, og uden en `da`-nøgle falder opslaget tilbage
  // på det ENGELSKE navn. Fem ord lukkede det for 55 sider.
  //
  // Prøven står her og ikke i place-region-i18n.test.ts, fordi den hører til denne kampagne:
  // det er den danske side af danske steder, og ingen anden.
  const DANSKE_REGIONER: ReadonlyArray<readonly [string, string]> = [
    ["Capital Region", "Region Hovedstaden"],
    ["Central Jutland", "Region Midtjylland"],
    ["North Denmark", "Region Nordjylland"],
    ["South Denmark", "Region Syddanmark"],
    ["Zealand", "Region Sjælland"],
  ];

  it.each(DANSKE_REGIONER)("%s hedder på dansk %s", (en, da) => {
    expect(localizedRegion(en, "da", "DK")).toBe(da);
  });

  it("rører ikke andre sprog", () => {
    expect(localizedRegion("Capital Region", "de", "DK")).toBe("Hovedstaden");
    expect(localizedRegion("Zealand", "en", "DK")).toBe("Zealand");
    expect(localizedRegion("Bavaria", "da", "DE")).toBe("Bayern");
  });

  it("dækker hver region, en række i faktatabellen nævner", () => {
    const nævnte = new Set(RAEKKER.map((r) => r.f.region));
    const danske = new Set(DANSKE_REGIONER.map(([, da]) => da));
    for (const r of nævnte) expect(danske.has(r), r).toBe(true);
  });
});
