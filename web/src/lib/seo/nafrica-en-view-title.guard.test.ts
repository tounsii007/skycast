// ── DIE NORDAFRIKANISCHEN TITEL, ENGLISCH ────────────────────────────────────────────────────
//
// `naCityTitle` und `naViewTitle` sind am 10.10.2026 entstanden. Vorher hatte diese Schicht als
// EINZIGE Ortsschicht des Hauses gar keine Titelfunktion — weder fuer die Hauptseite noch fuer
// die Nebenansichten —, und ihre 286 Orte nahmen auf allen 21 Ansichten die gemeinsame
// englische Vorlage, eine woertliche Uebersetzung der deutschen.
//
// Die Messungen, die die Wortwahl begruenden, stehen ueber den Leitern in
// nafrica-en-city-copy.ts. Dieser Waechter prueft, was ohne Marktmessung gelten MUSS.
//
// ── WARUM HIER DIE ECHTEN NAMEN STEHEN UND NICHT TITELGESCHRIEBENE SLUGS ────────────────────
//
// Der britisch-amerikanische Waechter nimmt den titelgeschriebenen Slug als Namen und schreibt
// dazu, dass ein Name mit Diakritika im Speicher und ohne im Slug die Luecke waere. In DIESER
// Tabelle gibt es ihn: der Speicher schreibt „Abū Ḩummuş", der Slug „abu-hummus". Also wurden am
// 10.10.2026 alle 286 Seiten aus der Produktion geholt und der Name aus dem gelieferten <title>
// gelesen. Das Ergebnis BESTAETIGT den Slug-Ersatz, statt ihn zu widerlegen: die Diakritika sind
// vorkomponierte Einzelzeichen und damit zeichengleich breit, nur 23 der 286 echten Namen sind
// ueberhaupt breiter als ihr Slug, und der groesste Abstand ist kein Diakritikum sondern ein
// Klammerzusatz („Badr (Cairo)" gegen „Badr", 8 Einheiten). Eine BYTE-Zaehlung sagt etwas
// anderes — sie laesst 190 von 286 breiter aussehen —, und genau darum laeuft die Messung unten
// durch `titleWidth` und nicht durch awk.
//
// Die Breitenpruefungen hier nehmen deshalb beides: den Slug als Grundgesamtheit UND den
// breitesten echten Namen, den die Produktion liefert, als Grenzfall.
//
// ── GEGENPROBEN, ALLE EINZELN EINGESETZT UND ZURUECKGENOMMEN ────────────────────────────────
//
//   „Hourly" in die Hauptseiten-Leiter                     -> rot  (4 von 286 tippen es)
//   „16-Day" statt „14-Day"                                -> rot  (0 von 286)
//   „AQI, PM2.5" in die air-Leiter                         -> rot
//   „Sun Safety" in die uv-Leiter                          -> rot
//   „Heat Stress" / „Wet-Bulb" in die heat-Leiter          -> rot
//   „Best Time to Visit a {Ort}"                           -> rot  (die NAHT, nicht der Satz)
//   „September" in den climate-Titel                       -> rot
//   „Humidity by Month" (das Bauteil hat keine Monatsreihe) -> rot
//   `pollen` in NA_TITLE_VIEWS aufgenommen                 -> rot
//   Landes-Token fuer die Westsahara                       -> rot
//   letzte Stufe der climate-Leiter auf 52 Einheiten        -> rot
//   `clampTitle` aus naViewTitle entfernt                  -> rot (view-title-clamp.guard)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  naCityTitle, naViewTitle, naViewTitleRungs, NA_TITLE_VIEWS,
} from "./nafrica-en-city-copy";
import { NAFRICA_EN_CITIES, NAFRICA_EN_CC } from "./nafrica-en-city-facts";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { RETIRED_VIEWS } from "./retired-views";

const CWD = process.cwd();
const KEYS = Object.keys(NAFRICA_EN_CITIES);
const titleCase = (slug: string) =>
  slug.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" ");
const ort = (key: string) => {
  const [cc, slug] = key.split("/");
  return { countryCode: cc!.toUpperCase(), slug: slug!, name: titleCase(slug!) };
};
const label = (key: string) => titleCase(key.split("/")[1]!);

/** Die breitesten Namen, die die Produktion am 10.10.2026 fuer diese Tabelle lieferte — als
 *  Grenzfall neben dem Slug. Abgeschrieben, nicht abgefragt: ein Waechter darf nicht vom Netz
 *  abhaengen. */
const BREITESTE: ReadonlyArray<readonly [string, string]> = [
  ["eg/al-ashir-min-ramadan", "Al ‘Āshir min Ramaḑān"],
  ["eg/izbat-ali-as-sayyid", "‘Izbat ‘Alī as Sayyid"],
  ["eg/burj-al-arab-al-jadidah", "Burj al ‘Arab al Jadīdah"],
  ["eg/san-al-hajar-al-qibliyah", "Şān al Ħajar al Qiblīyah"],
  ["eg/al-qanatir-al-khayriyah", "Al Qanāţir al Khayrīyah"],
  ["eg/badr", "Badr (Cairo)"],
];

describe("das Tor", () => {
  it("antwortet nur auf Englisch", () => {
    const k = KEYS[0]!;
    expect(naCityTitle(label(k), "en", ort(k))).toBeTruthy();
    expect(naViewTitle("climate", label(k), "en", ort(k))).toBeTruthy();
    for (const lang of TRANSLATION_LANGS) {
      expect(naCityTitle(label(k), lang, ort(k)), `haupt/${lang}`).toBeUndefined();
      expect(naViewTitle("climate", label(k), lang, ort(k)), `climate/${lang}`).toBeUndefined();
    }
  });

  it("antwortet nur fuer die vier Laender", () => {
    // Der Maghreb liegt direkt daneben, ist aber franzoesischsprachig und hat seine eigene
    // Schicht; ein Treffer hier wuerde mit ihr konkurrieren statt sie zu ergaenzen.
    for (const cc of ["MA", "DZ", "TN", "GB", "US", "SA", "AE"]) {
      expect(naCityTitle("Fes", "en", { countryCode: cc, slug: "fes", name: "Fes" }), cc).toBeUndefined();
      expect(naViewTitle("climate", "Fes", "en", { countryCode: cc, slug: "fes", name: "Fes" }), cc).toBeUndefined();
    }
    expect([...NAFRICA_EN_CC].sort()).toEqual(["EG", "EH", "LY", "MR"]);
  });

  it("antwortet nicht ohne Faktenzeile und nicht fuer einen beschatteten Zwilling", () => {
    const fremd = { countryCode: "EG", slug: "kein-solcher-ort", name: "Kein Solcher Ort" };
    expect(naCityTitle("Kein Solcher Ort", "en", fremd)).toBeUndefined();
    expect(naViewTitle("climate", "Kein Solcher Ort", "en", fremd)).toBeUndefined();
    const k = KEYS[0]!;
    expect(naCityTitle(label(k), "en", { ...ort(k), shadowed: true })).toBeUndefined();
    expect(naViewTitle("climate", label(k), "en", { ...ort(k), shadowed: true })).toBeUndefined();
  });

  it("antwortet nur fuer die fuenf gemessenen Ansichten", () => {
    expect([...NA_TITLE_VIEWS].sort()).toEqual(["air", "besttime", "climate", "heat", "uv"]);
    // Die abgelehnten Ansichten: jede mit einer Messung in nafrica-en-city-copy begruendet.
    for (const v of ["pollen", "nowcast", "solar", "farming", "flood", "fire", "climaterisk", "river", "weather"] as const) {
      expect(NA_TITLE_VIEWS as readonly string[], `${v} darf keinen Titel haben`).not.toContain(v);
      for (const k of KEYS.slice(0, 12)) {
        expect(naViewTitle(v as never, label(k), "en", ort(k)), `${v}/${k}`).toBeUndefined();
      }
    }
  });

  it("nimmt keine Ansicht aus dem Ruhestand auf", () => {
    // Ein Titel auf einer weltweit noindex-Ansicht ist unsichtbar gebaut. Die Vorgabe dieser
    // Arbeit zaehlte vier Ruhestandsansichten zu den indexierbaren; die Quelle sagt etwas
    // anderes, und dieser Test ist die Stelle, an der das auffaellt.
    for (const v of NA_TITLE_VIEWS) {
      expect(RETIRED_VIEWS.has(v), `${v} ist im Ruhestand`).toBe(false);
    }
  });
});

describe("der Deckel", () => {
  it("laesst keinen gelieferten Titel ueber das Budget, auf keiner Ansicht", () => {
    const zu: string[] = [];
    for (const k of KEYS) {
      const t = naCityTitle(label(k), "en", ort(k))!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) zu.push(`haupt/${k}: ${titleWidth(t)} — ${t}`);
      for (const v of NA_TITLE_VIEWS) {
        const x = naViewTitle(v, label(k), "en", ort(k));
        if (x && titleWidth(x) > TITLE_BODY_BUDGET) zu.push(`${v}/${k}: ${titleWidth(x)} — ${x}`);
      }
    }
    expect(zu.join(" | "), `${zu.length} Titel ueber ${TITLE_BODY_BUDGET} Einheiten`).toBe("");
  });

  it("haelt das Budget auch fuer die breitesten Namen, die die Produktion liefert", () => {
    const zu: string[] = [];
    for (const [key, name] of BREITESTE) {
      const [cc, slug] = key.split("/");
      const p = { countryCode: cc!.toUpperCase(), slug: slug!, name };
      const t = naCityTitle(name, "en", p);
      expect(t, `${key} hat keine Faktenzeile mehr — Name im Waechter veraltet?`).toBeTruthy();
      if (titleWidth(t!) > TITLE_BODY_BUDGET) zu.push(`haupt/${key}: ${titleWidth(t!)} — ${t}`);
      for (const v of NA_TITLE_VIEWS) {
        const x = naViewTitle(v, name, "en", p);
        if (x && titleWidth(x) > TITLE_BODY_BUDGET) zu.push(`${v}/${key}: ${titleWidth(x)} — ${x}`);
      }
    }
    expect(zu.join(" | ")).toBe("");
  });

  it("haelt die LETZTE Stufe jeder Leiter im Budget, fuer jeden Ort", () => {
    // Die letzte Stufe ist der Boden: greift sie nicht, schneidet `clampTitle` und der Schwanz
    // ist weg. Auf der heutigen Tabelle ist die Kappe darum ein No-op — gemessen, nicht gehofft.
    const zu: string[] = [];
    for (const k of KEYS) {
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (!r) continue;
        const letzte = r[r.length - 1]!;
        if (titleWidth(letzte) > TITLE_BODY_BUDGET) zu.push(`${v}/${k}: ${titleWidth(letzte)} — ${letzte}`);
      }
    }
    expect(zu.join(" | ")).toBe("");
  });

  it("stellt die BREITESTE Stufe jeder Leiter an den Anfang", () => {
    // Sonst waehlt `find` eine schmalere Stufe, obwohl eine breitere passt — und der Ort verliert
    // den Schwanz, den sein Budget hergegeben haette.
    //
    // GEGEN DAS MAXIMUM, NICHT GEGEN DIE LETZTE STUFE. Die erste Fassung verglich nur erste
    // gegen letzte und blieb bei einer absichtlich umgedrehten Leiter GRUEN: die letzte Stufe
    // laesst den Landes-Token fallen und ist darum von sich aus schmal, sodass „erste >= letzte"
    // auch dann noch gilt, wenn in der Mitte eine breitere Stufe steht. Die Leiter ist nicht
    // streng monoton — der Tokenwechsel darf einen Sprung machen —, aber die erste Stufe MUSS
    // die breiteste sein.
    for (const k of KEYS) {
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (!r) continue;
        const breiten = r.map((x) => titleWidth(x));
        expect(breiten[0], `${v}/${k}: Stufe ${breiten.indexOf(Math.max(...breiten))} ist breiter als die erste — ${r[breiten.indexOf(Math.max(...breiten))]}`)
          .toBe(Math.max(...breiten));
      }
    }
  });
});

describe("die Woerter", () => {
  it("sagt NIRGENDS, was 0 von 286 Listen enthaelt", () => {
    // Jeder dieser Begriffe steht heute in der gemeinsamen englischen Vorlage und in keiner
    // einzigen gemessenen Vorschlagsliste dieses Marktes.
    const TOT = ["AQI", "PM2.5", "Wet-Bulb", "Wet Bulb", "Sun Safety", "Heat Stress",
      "Ragweed", "Birch", "PV Yield", "Irradiance", "Soil Temperature", "River Discharge",
      "Hourly", "16-Day", "16 Day", "30-Day", "30 Day", "Radar", "Sunshine Hours"];
    const treffer: string[] = [];
    for (const k of KEYS) {
      const alle = [naCityTitle(label(k), "en", ort(k))!];
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (r) alle.push(...r);
      }
      for (const t of alle) for (const w of TOT) if (t.includes(w)) treffer.push(`${k}: "${w}" in "${t}"`);
    }
    expect([...new Set(treffer)].join(" | ")).toBe("");
  });

  it("verspricht keine Karte und keinen Monat, den das Bauteil nicht hat", () => {
    // AirQuality zeichnet eine 24-Stunden-Reihe und Spitzenwerte je Schadstoff, keine Karte.
    // HeatStress und UvIndex haben keine Monatsreihe — nur ClimateCityView hat eine, und nur
    // dessen Leiter darf „by Month" sagen.
    for (const k of KEYS.slice(0, 60)) {
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (!r) continue;
        for (const t of r) {
          expect(t, `${v}/${k} verspricht eine Karte`).not.toMatch(/\bMap\b/);
          if (v !== "climate" && v !== "besttime") {
            expect(t, `${v}/${k} verspricht Monate`).not.toMatch(/by Month|Monthly/i);
          }
        }
      }
    }
  });

  it("nennt keinen Monat NAMENTLICH", () => {
    // Ein literaler Monat im <title> ist eine Aussage ueber EINEN Monat auf einer Seite, die
    // einen anderen hervorhebt — /climate nennt die eigenen Extremmonate des Ortes. Zwei
    // verschiedene Monate in einer SERP-Zeile sind ein Widerspruch. „by Month" behauptet nichts.
    //
    // UND DER ORTSNAME IST AUSGENOMMEN, weil dieser Waechter beim ersten Lauf genau daran rot
    // wurde: „6th of October City" ist eine Stadt am Westrand von Kairo, und sie traegt einen
    // Monat IM NAMEN. Geprueft wird darum der Titel OHNE den Ortsnamen. Eine Pruefung, die das
    // nicht tut, verbietet dieser Schicht ihren eigenen groessten Neustadt-Eintrag.
    const MONATE = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;
    let ausgenommen = 0;
    for (const k of KEYS) {
      const name = label(k);
      if (MONATE.test(name)) ausgenommen++;
      const alle = [naCityTitle(name, "en", ort(k))!];
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, name, "en", ort(k));
        if (r) alle.push(...r);
      }
      for (const t of alle) {
        const ohneOrt = t.split(name).join("");
        expect(ohneOrt, `${k}: literaler Monat in "${t}"`).not.toMatch(MONATE);
      }
    }
    // Und die Ausnahme ist EINE Zeile, nicht eine offene Tuer.
    expect(ausgenommen, "mehr Orte mit Monat im Namen als die eine erwartete").toBe(1);
  });

  it("setzt nie einen unbestimmten Artikel vor den Ort", () => {
    // „a {Ort}" stimmt nie fuer alle Werte eines Platzhalters („a Aswan"), und dieser Fehler ist
    // in diesem Haus seit der ersten US-Kampagne ausgeliefert worden. Geprueft wird die NAHT —
    // das Wort unmittelbar vor dem Ortsnamen —, nicht der Satz.
    for (const k of KEYS) {
      const name = label(k);
      const alle = [naCityTitle(name, "en", ort(k))!];
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, name, "en", ort(k));
        if (r) alle.push(...r);
      }
      for (const t of alle) {
        const i = t.indexOf(name);
        if (i <= 0) continue;
        const davor = t.slice(0, i).trimEnd().split(" ").pop() ?? "";
        expect(["a", "an", "the", "A", "An", "The"], `${k}: "${davor} ${name}" in "${t}"`)
          .not.toContain(davor);
      }
    }
  });

  it("traegt auf jeder Ansicht den gemessenen Kopfbegriff, auf JEDER Stufe", () => {
    const KOPF: Record<string, RegExp> = {
      climate: /Weather by Month/,
      air: /Air Quality/,
      uv: /UV Index/,
      heat: /Humidity Today/,
      besttime: /Best Time to Visit/,
    };
    for (const k of KEYS) {
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (!r) continue;
        for (const t of r) expect(t, `${v}/${k}: "${t}"`).toMatch(KOPF[v]!);
      }
    }
  });

  it("traegt auf der Hauptseite den Horizont, auf JEDER Stufe ausser der letzten", () => {
    // Die letzte Stufe ist „<Ort> Weather — Today" und ist der Boden fuer einen Namen, der jeden
    // Schwanz sprengt; auf der heutigen Tabelle erreicht sie niemand.
    for (const k of KEYS) {
      const t = naCityTitle(label(k), "en", ort(k))!;
      expect(t, `haupt/${k}: "${t}"`).toMatch(/14-Day|— Today$/);
      expect(t, `haupt/${k} nennt den Ort nicht`).toContain(label(k));
    }
  });
});

describe("der Landes-Token", () => {
  it("steht nur bei den gemessenen Orten und nur mit dem richtigen Land", () => {
    const LAND: Record<string, string> = { EG: "Egypt", LY: "Libya", MR: "Mauritania" };
    let mit = 0;
    for (const k of KEYS) {
      const f = NAFRICA_EN_CITIES[k]!;
      const cc = k.split("/")[0]!.toUpperCase();
      const t = naCityTitle(label(k), "en", ort(k))!;
      const hat = /, (Egypt|Libya|Mauritania)/.exec(t);
      if (f.ccSuffix && LAND[cc]) {
        mit++;
        expect(hat?.[1], `${k} sollte ", ${LAND[cc]}" tragen: "${t}"`).toBe(LAND[cc]);
      } else {
        expect(hat, `${k} traegt einen Token ohne Messung: "${t}"`).toBeNull();
      }
    }
    // 48 gemessen, und alle 48 ueberleben den Deckel auf der Hauptseite.
    expect(mit).toBe(48);
  });

  it("kennt ueberhaupt nur drei Laender", () => {
    // Die Gegenprobe „EH in die Landeskarte eintragen" blieb GRUEN, und das war richtig: solange
    // keine EH-Zeile `ccSuffix` traegt, bleibt der Eintrag wirkungslos. Wirkungslos ist aber
    // nicht harmlos — er waere die halbe Haelfte eines Fehlers, dessen andere Haelfte ein
    // spaeter gesetztes Flag ist. Also wird die Karte selbst geprueft, nicht nur ihre Wirkung.
    const src = readFileSync(join(CWD, "src/lib/seo/nafrica-en-city-copy.ts"), "utf8");
    const karte = /const NA_COUNTRY[^=]*=\s*\{([^}]*)\}/.exec(src);
    expect(karte, "NA_COUNTRY nicht gefunden — umbenannt?").toBeTruthy();
    expect([...karte![1]!.matchAll(/(\w+):/g)].map((m) => m[1]).sort())
      .toEqual(["EG", "LY", "MR"]);
  });

  it("nennt die Westsahara nie bei einem Land", () => {
    // Zwei Gruende, die sich treffen: keine EH-Zeile traegt `ccSuffix` (gemessen), und diese
    // Schicht benennt die Verwaltung dieses Gebiets grundsaetzlich nicht (siehe `adm`).
    const eh = KEYS.filter((k) => k.startsWith("eh/"));
    expect(eh.length).toBeGreaterThan(0);
    for (const k of eh) {
      expect(NAFRICA_EN_CITIES[k]!.ccSuffix, `${k} traegt ccSuffix`).toBeFalsy();
      const alle = [naCityTitle(label(k), "en", ort(k))!];
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (r) alle.push(...r);
      }
      for (const t of alle) {
        expect(t, `${k}: "${t}"`).not.toMatch(/Morocco|Western Sahara|, Sahara/);
      }
    }
  });

  it("faellt vor dem Produktbegriff, nicht umgekehrt", () => {
    // Die Hausregel: muss etwas weichen, weicht der Ortszusatz und die Wendung bleibt — auf
    // diesen Seiten IST die Wendung die Anfrage. Also traegt die letzte Stufe jeder Leiter den
    // Kopfbegriff und keinen Token.
    for (const k of KEYS.filter((x) => NAFRICA_EN_CITIES[x]!.ccSuffix).slice(0, 20)) {
      for (const v of NA_TITLE_VIEWS) {
        const r = naViewTitleRungs(v, label(k), "en", ort(k));
        if (!r) continue;
        expect(r[r.length - 1]!, `${v}/${k}: letzte Stufe traegt noch den Token`)
          .not.toMatch(/, (Egypt|Libya|Mauritania)/);
      }
    }
  });
});

describe("das Monatstor", () => {
  it("steht auf genau den zwoelf gemessenen Orten", () => {
    const mit = KEYS.filter((k) => NAFRICA_EN_CITIES[k]!.titleMonth);
    expect(mit.length).toBe(12);
    // Und es ist NICHT `draw: "season"`: die beiden Mengen sind verschieden gemessen und das
    // ist Absicht. ZEHN Zeilen tragen beides, vier nur `draw`, zwei nur `titleMonth`.
    const draw = KEYS.filter((k) => NAFRICA_EN_CITIES[k]!.draw === "season");
    expect(draw.length).toBe(14);
    expect(mit.filter((k) => draw.includes(k)).length).toBe(10);
    expect(draw.filter((k) => !NAFRICA_EN_CITIES[k]!.titleMonth).sort())
      .toEqual(["eg/ain-sukhna", "eg/al-qusayr", "eg/alexandria", "eg/siwah"]);
    expect(mit.filter((k) => NAFRICA_EN_CITIES[k]!.draw !== "season").sort())
      .toEqual(["eg/6th-of-october-city", "eg/nuweiba"]);
  });

  it("gibt den Monatsschwanz auf /besttime nur diesen Orten", () => {
    for (const k of KEYS) {
      const f = NAFRICA_EN_CITIES[k]!;
      const t = naViewTitle("besttime", label(k), "en", ort(k));
      if (f.titleMonth) {
        expect(t, `${k} sollte den Monatsschwanz tragen`).toMatch(/by Month/);
      } else if (f.ccSuffix) {
        expect(t, `${k} traegt den Monat ohne Messung: "${t}"`).not.toMatch(/by Month/);
        expect(t, `${k} sollte den Landes-Token tragen`).toMatch(/, (Egypt|Libya|Mauritania)/);
      } else {
        // Weder Monat noch Token: die eigene Leiter wuerde die gemeinsame Vorlage doppeln.
        expect(t, `${k} sollte die Vorlage behalten`).toBeUndefined();
      }
    }
  });

  it("gibt /climate den Monat fuer ALLE Orte, nicht nur die zwoelf", () => {
    // Weil die Wendung im EIGENEN Praefixraum gemessen ist (`weather by month`, 11 von 20 auf
    // Rang 1) und der breite Praefix sie begraebt. Die Monatsmessung der Hauptseite und die
    // Messung dieser Ansicht sind zwei verschiedene Fragen an zwei verschiedene Praefixe.
    for (const k of KEYS) {
      expect(naViewTitle("climate", label(k), "en", ort(k)), k).toMatch(/Weather by Month/);
    }
  });
});

describe("die Verdrahtung", () => {
  const routen: ReadonlyArray<readonly [string, string, string]> = [
    ["src/app/(en)/air-quality/[...slug]/page.tsx", 'naViewTitle("air"', 'ps("en", "aqi.metaTitle"'],
    ["src/app/(en)/uv-index/[...slug]/page.tsx", 'naViewTitle("uv"', 'ps("en", "uv.metaTitle"'],
    ["src/app/(en)/heat-stress/[...slug]/page.tsx", 'naViewTitle("heat"', 'ps("en", "heatstress.metaTitle"'],
    ["src/components/seo/ClimateCityView.tsx", 'naViewTitle("climate"', ""],
    ["src/components/seo/BestTimeView.tsx", 'naViewTitle("besttime"', ""],
  ];

  it("ruft die Funktion auf jeder der fuenf Stellen", () => {
    for (const [pfad, ruf, vorlage] of routen) {
      const src = readFileSync(join(CWD, pfad), "utf8");
      expect(src, `${pfad}: ${ruf} fehlt`).toContain(ruf);
      // Die gemeinsame Vorlage bleibt der LETZTE Zweig: ein Ort ohne Faktenzeile braucht sie.
      // Die neue Schicht hat sich davorgestellt, nicht an ihre Stelle gesetzt.
      if (vorlage) expect(src, `${pfad}: Vorlage weg`).toContain(vorlage);
    }
  });

  it("steht vor der gemeinsamen Vorlage und hinter GB und US", () => {
    for (const [pfad, ruf] of routen) {
      const src = readFileSync(join(CWD, pfad), "utf8");
      const na = src.indexOf(ruf);
      const gb = src.indexOf("gbViewTitle(");
      const us = src.indexOf("usViewTitle(");
      expect(gb, `${pfad}: gbViewTitle fehlt`).toBeGreaterThan(-1);
      expect(na, `${pfad}: naViewTitle muss NACH gbViewTitle stehen`).toBeGreaterThan(gb);
      expect(na, `${pfad}: naViewTitle muss NACH usViewTitle stehen`).toBeGreaterThan(us);
    }
  });

  it("haengt den Haupttitel in BEIDE Ketten der Wetterroute, und beide klammern", () => {
    // Zeilenweise pruefen waere falsch: der zweite Aufruf steht in einer Kette, deren
    // `clampTitle(` mehrere Zeilen hoeher aufgeht. Gelesen wird die ANWEISUNG.
    const ROUTE = "src/app/(en)/weather/[...slug]/page.tsx";
    const src = readFileSync(join(CWD, ROUTE), "utf8");
    const anweisungen = src.match(/const title = [\s\S]*?;\r?\n/g) ?? [];
    const mit = anweisungen.filter((a) => a.includes("naCityTitle("));
    expect(mit.length, `${ROUTE}: naCityTitle nicht in beiden Ketten`).toBe(2);
    for (const a of mit) {
      expect(a, `${ROUTE}: naCityTitle in einer Kette ohne clampTitle`).toContain("clampTitle(");
      // Und hinter den beiden anderen englischen Marktschichten, wie GB und US untereinander.
      expect(a.indexOf("naCityTitle("), "naCityTitle vor gbCityTitle")
        .toBeGreaterThan(a.indexOf("gbCityTitle("));
    }
  });

  it("laesst die Absatzschicht unberuehrt", () => {
    // 20 Bauteile rufen `naCityCopy`. Ein Titel darf daran nichts aendern, und wo beide in einer
    // Datei stehen (ClimateCityView, BestTimeView), muss der Absatzaufruf stehen bleiben.
    for (const pfad of ["src/components/seo/ClimateCityView.tsx", "src/components/seo/BestTimeView.tsx"]) {
      const src = readFileSync(join(CWD, pfad), "utf8");
      expect(src, `${pfad}: naCityCopy weg`).toContain("naCityCopy(");
    }
  });
});
