// WÄCHTER für die englische Nordafrika-Schicht (Kampagne 09.10.2026: englische Texte für
// Ägypten, Libyen, Mauretanien und die Westsahara). Schwester von maghreb-city-copy.test.ts.
//
// Die Schicht hat vier Eigenschaften, die sie ohne Wächter still verlieren kann.
//
// DER UMFANG. Sie darf ausschliesslich bei lang="en" UND einem Ort in EG, LY, MR oder EH
// greifen. Zwei Nachbarschaften sind heikel, und beide prüft dieser Wächter als NEGATIVfall:
//   • Die MAGHREB-Schicht. Sie bedient MA, DZ und TN auf Französisch. Ein Wilayasatz über Kairo
//     wäre so falsch wie ein Gouvernoratssatz über Oran, und beide Tabellen dürfen sich nicht
//     überschneiden.
//   • Die HAUPTSTADT-Schicht. Sie führt Kairo, Tripolis, Nouakchott und Laâyoune bereits auf
//     denselben zwanzig Ansichten, und zwar ebenfalls auf Englisch. Zwei englische Absätze
//     untereinander auf derselben Seite sind kein Zugewinn, sondern eine Dublette. Geprüft wird
//     über BEIDE Tabellen vollständig, nicht an einer Stichprobe.
//
// DAS GEMESSENE MERKMAL. `draw: "season"` steht an acht von neunzig Zeilen, weil die
// Autovervollständigung an genau diesen Orten Monate zeigte und an den Nachbarorten nicht
// (Port Said, Damiette, Tanta, Suez, Tobruk: null von fünf). Würde es je aus dem Land oder dem
// Klimatyp abgeleitet, stünde die Monats- und Badefrage auf einer Spinnereistadt im Delta.
//
// DIE WESTSAHARA. Ihre zwei Zeilen tragen bewusst KEINE Verwaltungsangabe — die Verwaltung des
// Gebiets ist umstritten, und eine Wetterseite hat darüber nicht zu befinden. Der Wächter
// verlangt deshalb zweierlei: dass dort nichts steht, und dass die Orte trotzdem auf JEDER
// Ansicht einen Absatz bekommen. Sonst wäre die Zurückhaltung still zu einer Lücke geworden.
//
// DIE EINZIGARTIGKEIT. Achtundzwanzig Delta-Städte teilen Klimatyp und teils Gouvernorat; nur
// ihre Lageangabe trennt sie. {setting} ist deshalb in JEDEM Gabarit Pflicht, und der Test
// rendert alle Orte auf allen Ansichten und verlangt null wörtliche Dubletten.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMATE_NA_MECH,
  CLIMATE_NA_MECH_2,
  CLIMATE_NA_NAME,
  NAFRICA_EN_CC,
  NAFRICA_EN_CITIES,
  isEnglishNorthAfricaPage,
  naCityFacts,
} from "./nafrica-en-city-facts";
import {
  NA_CITY_TEMPLATES,
  NA_CITY_VIEWS,
  naCityCopy,
  naCityFaq,
  naTemplate,
} from "./nafrica-en-city-copy";
import { CAPITAL_CITY_KEYS } from "./capital-city-facts";
import { MAGHREB_CC, MAGHREB_VILLES } from "./maghreb-city-facts";
import { maghrebCityCopy } from "./maghreb-city-copy";

const KEYS = Object.keys(NAFRICA_EN_CITIES);

/** Der Ort, wie ihn die Ansichten durchreichen — Name und Slug aus dem Schlüssel. */
function placeOf(key: string) {
  const [cc, slug] = key.split("/");
  return { name: slug, slug, countryCode: cc.toUpperCase() };
}

function templatesOf(view: (typeof NA_CITY_VIEWS)[number]): string[] {
  const t = NA_CITY_TEMPLATES[view];
  return [...t.base, ...(t.wind ?? []), ...(t.season ?? [])];
}

const ALL_TEMPLATES = NA_CITY_VIEWS.flatMap(templatesOf);

describe("nafrica-en: der Umfang", () => {
  it("greift für einen ägyptischen Ort auf Englisch", () => {
    const text = naCityCopy("weather", "en", placeOf("eg/luxor"));
    expect(text).toBeTruthy();
    expect(text).toContain("Luxor");
  });

  it("greift in KEINER anderen Sprache — auch nicht in der Landessprache", () => {
    for (const lang of ["ar", "fr", "de", "es", "it", "pt", "nl", "ja"]) {
      expect(naCityCopy("weather", lang, placeOf("eg/luxor"))).toBeUndefined();
      expect(naCityFaq(lang, placeOf("eg/hurghada"))).toEqual([]);
    }
  });

  it("greift für KEIN anderes Land", () => {
    for (const cc of ["MA", "DZ", "TN", "SA", "SD", "TD", "US", "GB", "FR"]) {
      expect(naCityCopy("weather", "en", { name: "luxor", slug: "luxor", countryCode: cc })).toBeUndefined();
    }
  });

  it("greift nicht ohne Ländercode und nicht für einen verdeckten Zwilling", () => {
    expect(naCityCopy("weather", "en", { name: "luxor", slug: "luxor" })).toBeUndefined();
    expect(isEnglishNorthAfricaPage("en", undefined)).toBe(false);
    expect(naCityCopy("weather", "en", { ...placeOf("eg/luxor"), shadowed: true })).toBeUndefined();
    expect(naCityFacts({ ...placeOf("ly/benghazi"), shadowed: true })).toBeUndefined();
  });

  it("ist von der HAUPTSTADT-Schicht disjunkt — über beide Tabellen vollständig", () => {
    // Beide schreiben Englisch auf denselben Ansichten. Eine Überschneidung hiesse zwei Absätze
    // untereinander, die dasselbe sagen.
    const capitals = new Set(CAPITAL_CITY_KEYS);
    for (const k of KEYS) expect(capitals.has(k), `${k} steht auch in capital-city-facts`).toBe(false);
  });

  it("ist von der MAGHREB-Schicht disjunkt — in beide Richtungen", () => {
    for (const k of KEYS) {
      expect(maghrebCityCopy("weather", "fr", placeOf(k)), k).toBeUndefined();
      expect(MAGHREB_VILLES[k], k).toBeUndefined();
    }
    for (const cc of NAFRICA_EN_CC) expect(MAGHREB_CC.has(cc)).toBe(false);
    for (const cc of MAGHREB_CC) expect(NAFRICA_EN_CC.has(cc)).toBe(false);
  });

  it("liefert für jeden Schlüssel auf JEDER Ansicht einen Absatz", () => {
    for (const k of KEYS) {
      for (const view of NA_CITY_VIEWS) {
        expect(naCityCopy(view, "en", placeOf(k)), `${k} / ${view}`).toBeTruthy();
      }
    }
  });

  it("liefert auch für die Westsahara überall einen Absatz, ohne Verwaltungsangabe", () => {
    // Die Zurückhaltung bei `adm` darf nicht still zu einer Lücke werden.
    const eh = KEYS.filter((k) => k.startsWith("eh/"));
    expect(eh.length).toBeGreaterThan(0);
    for (const k of eh) {
      expect(NAFRICA_EN_CITIES[k].adm, k).toBeUndefined();
      for (const view of NA_CITY_VIEWS) {
        const t = naCityCopy(view, "en", placeOf(k));
        expect(t, `${k} / ${view}`).toBeTruthy();
        // Kein leeres Klammerpaar und kein doppeltes Leerzeichen, wo {adm} oder {sub} entfiel.
        expect(t, `${k} / ${view}`).not.toMatch(/\(\s*\)|\s{2,}|\s+,/);
      }
    }
  });
});

describe("nafrica-en: die Sprache", () => {
  it("verlangt {setting} in JEDEM Gabarit", () => {
    for (const view of NA_CITY_VIEWS) {
      for (const t of templatesOf(view)) {
        expect(t.includes("{setting}"), `${view}: "${t.slice(0, 60)}…"`).toBe(true);
      }
    }
  });

  it("setzt {adm} nie hinter eine Präposition", () => {
    // "in {adm}" waere falsch: die Angabe traegt ihr eigenes Wort ("the Red Sea Governorate"),
    // und dafuer gibt es {sub}. {adm} steht nur in Klammern oder hinter einem Komma.
    for (const t of ALL_TEMPLATES) {
      for (const m of t.matchAll(/(\S+)\s\{adm\}/g)) {
        expect(["(", ","].some((c) => m[1].endsWith(c)), `"${m[0]}"`).toBe(true);
      }
    }
  });

  it("setzt {wind} nur in den Wind-Topf, nie in die Basis", () => {
    for (const view of NA_CITY_VIEWS) {
      for (const t of NA_CITY_TEMPLATES[view].base) {
        expect(t.includes("{wind}"), `${view}: Basisgabarit mit {wind}`).toBe(false);
      }
      for (const t of NA_CITY_TEMPLATES[view].season ?? []) {
        expect(t.includes("{wind}"), `${view}: Saisongabarit mit {wind}`).toBe(false);
      }
    }
  });

  it("schreibt Englisch mit geradem Apostroph und ohne geschütztes Leerzeichen", () => {
    // Hausregel: das geschuetzte Leerzeichen ist FRANZOESISCH. Hier waere es ein Fremdkoerper.
    for (const f of ["nafrica-en-city-copy.ts", "nafrica-en-city-facts.ts"]) {
      const src = readFileSync(join(__dirname, f), "utf8");
      expect(src.includes("’"), f).toBe(false);
      expect(src.includes(" "), f).toBe(false);
    }
  });

  it("rendert keinen leeren Platzhalter und keine Satzzeichenlücke", () => {
    for (const k of KEYS) {
      const f = NAFRICA_EN_CITIES[k];
      const [cc, slug] = k.split("/");
      for (const view of NA_CITY_VIEWS) {
        const t = naTemplate(view, slug, f, cc.toUpperCase(), `${slug}|${view}`) ?? "";
        expect(t, `${k} / ${view}`).not.toMatch(/\{[a-z]+\}/);
        expect(t, `${k} / ${view}`).not.toMatch(/\s{2,}|\s,|\(\s*\)/);
      }
    }
  });
});

describe("nafrica-en: die Tabelle", () => {
  it("trägt nur wohlgeformte Schlüssel der vier Länder", () => {
    for (const k of KEYS) {
      expect(k, k).toMatch(/^(eg|ly|mr|eh)\/[a-z0-9-]+$/);
      const [, slug] = k.split("/");
      expect(slugify(slug), k).toBe(slug);
    }
  });

  it("schreibt setting als Ergänzung, nie als Satz", () => {
    for (const k of KEYS) {
      const { setting } = NAFRICA_EN_CITIES[k];
      expect(setting, k).not.toMatch(/[.!?]$/);
      expect(setting[0], k).toBe(setting[0].toLowerCase());
    }
  });

  it("gibt dem Wind seinen Artikel mit", () => {
    for (const k of KEYS) {
      const { wind } = NAFRICA_EN_CITIES[k];
      if (wind) expect(wind, k).toMatch(/^the /);
    }
  });

  it("trägt für jeden Klimatyp beide Mechanik-Sätze", () => {
    for (const k of KEYS) {
      const c = NAFRICA_EN_CITIES[k].climate;
      expect(CLIMATE_NA_NAME[c], k).toBeTruthy();
      expect(CLIMATE_NA_MECH[c], k).toBeTruthy();
      expect(CLIMATE_NA_MECH_2[c], k).toBeTruthy();
    }
  });

  it("setzt `draw` nur dort, wo die Monatsnachfrage gemessen wurde", () => {
    // Die Liste IST der Messbefund vom 09.10.2026. Eine Ableitung aus Land oder Klimatyp macht
    // diese Prüfung rot — und genau das soll sie.
    // DIE LISTE IST DER MESSBEFUND, und sie wurde mit einem STRIKTEN Muster erhoben. Die erste
    // Fassung der Sonde zaehlte `in \w+` als Monatstreffer und zaehlte damit „will it rain
    // today in sunyani" und „does it snow in libya" mit — Shahhat kam so auf 4 von 5 und war
    // in Wahrheit 0 von 6, Boujdour auf 2 und war 0. Gezaehlt werden jetzt nur echte
    // Monatsnamen und „by month".
    const gemessen = new Set([
      // Erste Tranche (09.10.2026)
      "eg/giza", "eg/alexandria", "eg/luxor", "eg/aswan", "eg/hurghada", "eg/marsa-matruh", "eh/dakhla",
      // Zweite Tranche: von acht Kandidaten nur Safaga (3 von 6 — september, december, january).
      "eg/safaga",
      // Dritte Tranche, strikt nachgemessen: Sharm el-Sheikh 6/6, Marsa Alam 6/6, Dahab 5/6,
      // Siwa 5/6, Ain Sokhna 4/6, El Quseir 3/6. Null von sechs: Shahhat, Boujdour, El Tor,
      // Ras Ghareb, Dakhla-Oase, Zuwarah, Atar, Abu Qir.
      "eg/sharm-el-sheikh", "eg/marsa-alam", "eg/dahab", "eg/siwah", "eg/ain-sukhna", "eg/al-qusayr",
    ]);
    const gesetzt = new Set(KEYS.filter((k) => NAFRICA_EN_CITIES[k].draw === "season"));
    expect([...gesetzt].sort()).toEqual([...gemessen].sort());
    // Gegenprobe: die Nachbarorte mit NULL Monatstreffern dürfen es nicht tragen.
    for (const k of ["eg/port-said", "eg/damietta", "eg/tanta", "eg/suez", "ly/tobruk", "eg/assiut"]) {
      expect(NAFRICA_EN_CITIES[k]?.draw, k).toBeUndefined();
    }
  });

  it("gibt `sea` nur Orten am Wasser, und unterscheidet die drei Meere", () => {
    const meere = new Set(KEYS.map((k) => NAFRICA_EN_CITIES[k].sea).filter(Boolean));
    expect([...meere].sort()).toEqual(["atlantic", "med", "red"]);
    // Orte, die ausdruecklich landeinwaerts beschrieben sind, duerfen keines tragen.
    for (const k of ["ly/ajdabiya", "ly/al-ajaylat", "ly/qasr-bin-ghashir", "ly/al-bayda", "eg/ismailia"]) {
      expect(NAFRICA_EN_CITIES[k]?.sea, k).toBeUndefined();
    }
  });
});

describe("nafrica-en: die Einzigartigkeit", () => {
  it("rendert keine zwei wörtlich gleichen Absätze — über alle Orte und alle Ansichten", () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const k of KEYS) {
      const f = NAFRICA_EN_CITIES[k];
      const [cc, slug] = k.split("/");
      for (const view of NA_CITY_VIEWS) {
        const t = naTemplate(view, slug, f, cc.toUpperCase(), `${slug}|${view}`);
        if (!t) continue;
        const prev = seen.get(t);
        if (prev) dupes.push(`${prev} = ${k}/${view}`);
        else seen.set(t, `${k}/${view}`);
      }
    }
    expect(dupes.slice(0, 5)).toEqual([]);
    expect(seen.size).toBe(KEYS.length * NA_CITY_VIEWS.length);
  });

  it("benutzt für jeden Ort beide Mechanik-Tabellen", () => {
    for (const k of KEYS) {
      const f = NAFRICA_EN_CITIES[k];
      const [cc, slug] = k.split("/");
      const texts = NA_CITY_VIEWS.map((v) => naTemplate(v, slug, f, cc.toUpperCase(), `${slug}|${v}`) ?? "");
      expect(texts.some((t) => t.includes(CLIMATE_NA_MECH[f.climate])), `${k}: erste Mechanik nie benutzt`).toBe(true);
      expect(texts.some((t) => t.includes(CLIMATE_NA_MECH_2[f.climate])), `${k}: zweite Mechanik nie benutzt`).toBe(true);
    }
  });

  it("gibt den acht Monatsorten auch wirklich die Monatssprache", () => {
    for (const k of KEYS.filter((x) => NAFRICA_EN_CITIES[x].draw === "season")) {
      const t = naCityCopy("climate", "en", placeOf(k))!;
      expect(t, k).toMatch(/month/i);
    }
  });
});

describe("nafrica-en: die FAQ", () => {
  it("stellt die Windfrage nur dort, wo ein Wind benannt ist", () => {
    expect(naCityFaq("en", placeOf("eg/luxor")).some((f) => /khamsin/i.test(f.q))).toBe(true);
    expect(naCityFaq("en", placeOf("ly/benghazi")).some((f) => /ghibli/i.test(f.q))).toBe(true);
    expect(naCityFaq("en", placeOf("eh/dakhla")).some((f) => /wind/i.test(f.q))).toBe(false);
  });

  it("unterscheidet in der Wasserfrage die drei Meere", () => {
    const red = naCityFaq("en", placeOf("eg/hurghada")).find((f) => /sea/i.test(f.q));
    const med = naCityFaq("en", placeOf("eg/alexandria")).find((f) => /sea/i.test(f.q));
    const atl = naCityFaq("en", placeOf("mr/nouadhibou")).find((f) => /sea/i.test(f.q));
    expect(red?.a).toMatch(/every month of the year/);
    expect(med?.a).toMatch(/off-season|too cold/);
    expect(atl?.a).toMatch(/cold current/);
    // Und nicht dort, wo kein Wasser ist.
    expect(naCityFaq("en", placeOf("eg/tanta")).some((f) => /sea/i.test(f.q))).toBe(false);
  });

  it("nennt keine Zahl in der FAQ — sie altert, die Mechanik nicht", () => {
    for (const k of KEYS) {
      for (const { a } of naCityFaq("en", placeOf(k))) {
        expect(a, `${k}: "${a.slice(0, 50)}…"`).not.toMatch(/\d+\s?°|\d+\s?(?:degrees|C\b)/);
      }
    }
  });
});
