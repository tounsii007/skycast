// ── DIE BEIDEN ENGLISCHEN MARKT-TITEL FÜR DIE NEBENANSICHTEN ─────────────────────────────────
//
// `gbViewTitle` (476 Orte) und `usViewTitle` (1.944) sind am 09.10.2026 entstanden. Vorher fiel
// JEDER britische und amerikanische Ort auf allen Nebenansichten auf die gemeinsame englische
// Vorlage zurueck — eine woertliche Uebersetzung der deutschen. Die Messungen, die die Wortwahl
// begruenden, stehen in gb-city-copy.ts und us-city-copy.ts ueber den Leitern; dieser Waechter
// prueft die Eigenschaften, die ohne Marktmessung gelten muessen.
//
// ── WARUM DIE NAMEN HIER TITELGESCHRIEBENE SLUGS SIND, UND WAS DAS NICHT MISST ───────────────
//
// Die australische Schicht hat gelernt, dass nur die Breite des GELIEFERTEN Namens entscheidet,
// wo der Deckel schneidet, und liest darum den Ortsspeicher. Fuer GB und US gibt es in den Tests
// keine Speicherliste dieser 2.420 Orte; die bestehenden gb-/us-city-copy-Tests nehmen den
// titelgeschriebenen Slug, und dieser hier bleibt bei derselben Grundgesamtheit. Das ist in
// diesem Korpus vertretbar und soll nicht fuer mehr gehalten werden, als es ist: beide
// Slug-Haelften sind ASCII-Transliterationen desselben Namens und damit ZEICHENGLEICH BREIT
// ("newcastle-upon-tyne" → "Newcastle Upon Tyne" gegen „Newcastle upon Tyne" — 19 Einheiten
// beidemal). Ein Name mit Diakritika im Speicher und ohne im Slug waere die Luecke; in dieser
// Tabelle gibt es ihn nicht, weil der Slug aus dem Namen gebildet wurde.
//
// ── GEGENPROBEN, ALLE NEUN SITZEN ───────────────────────────────────────────────────────────
//
// Ein Waechter, der beim ersten Lauf gruen ist, hat nichts bewiesen. Jede Mutation wurde
// einzeln eingesetzt, der Test gelaufen, die Datei byteweise zurueckgeschrieben:
//
//   „Map" in die GB-Flutleiter                      → rot
//   US-Feuer sagt „Wildfire Smoke" statt „Risk"     → rot
//   „Best Time to Visit a {Ort}"                    → rot (die NAHT, nicht der Satz)
//   „September" in den US-Klimatitel                → rot
//   `fire` in GB_TITLE_VIEWS aufgenommen            → rot
//   US-Flut: letzte Stufe wieder auf 50 Einheiten   → rot
//   Radar-Zweige der Nowcast-Route getauscht        → rot
//   gbViewTitle hinter capitalViewTitle geschoben    → rot
//   `clampTitle` aus gbViewTitle entfernt            → rot (view-title-clamp.guard)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gbViewTitle, gbViewTitleRungs, GB_TITLE_VIEWS } from "./gb-city-copy";
import { usViewTitle, usViewTitleRungs, US_TITLE_VIEWS } from "./us-city-copy";
import { GB_CITY_FACTS } from "./gb-city-facts";
import { US_CITY_FACTS } from "./us-city-facts";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { RETIRED_VIEWS } from "./retired-views";

const CWD = process.cwd();
const titleCase = (slug: string) => slug.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" ");

const GB_SLUGS = Object.keys(GB_CITY_FACTS);
const US_SLUGS = Object.keys(US_CITY_FACTS);
const gbPlace = (slug: string) => ({ countryCode: "GB", slug });
const usPlace = (slug: string) => ({ countryCode: "US", slug, regionName: US_CITY_FACTS[slug]!.state });

/** Jede Schicht als ein Paar aus Leiter und gewaehlter Stufe, damit die Pruefungen unten beide
 *  Maerkte in einer Schleife lesen koennen. */
const SCHICHTEN = [
  {
    markt: "GB",
    views: GB_TITLE_VIEWS as string[],
    slugs: GB_SLUGS,
    titel: (v: string, slug: string) => gbViewTitle(v as never, titleCase(slug), "en", gbPlace(slug)),
    stufen: (v: string, slug: string) => gbViewTitleRungs(v as never, titleCase(slug), "en", gbPlace(slug)),
    fremd: (v: string) => gbViewTitle(v as never, "Phoenix", "en", { countryCode: "US", slug: "phoenix" }),
  },
  {
    markt: "US",
    views: US_TITLE_VIEWS as string[],
    slugs: US_SLUGS,
    titel: (v: string, slug: string) => usViewTitle(v as never, titleCase(slug), "en", usPlace(slug)),
    stufen: (v: string, slug: string) => usViewTitleRungs(v as never, titleCase(slug), "en", usPlace(slug)),
    fremd: (v: string) => usViewTitle(v as never, "Leeds", "en", { countryCode: "GB", slug: "leeds" }),
  },
] as const;

describe("das Tor", () => {
  it("antwortet nur auf Englisch", () => {
    for (const s of SCHICHTEN) {
      const slug = s.slugs[0]!;
      expect(s.titel(s.views[0]!, slug), `${s.markt}: en`).toBeTruthy();
      for (const lang of TRANSLATION_LANGS) {
        const v = s.views[0]!;
        const t = s.markt === "GB"
          ? gbViewTitle(v as never, "Leeds", lang, gbPlace("leeds"))
          : usViewTitle(v as never, "Phoenix", lang, usPlace("phoenix"));
        expect(t, `${s.markt}/${lang}`).toBeUndefined();
      }
    }
  });

  it("antwortet nur fuer sein eigenes Land", () => {
    for (const s of SCHICHTEN) {
      for (const v of s.views) expect(s.fremd(v), `${s.markt}/${v}`).toBeUndefined();
    }
  });

  it("antwortet nicht fuer einen Ort ohne Faktenzeile — dort traegt die gemeinsame Vorlage", () => {
    expect(gbViewTitle("air", "Nowhere", "en", { countryCode: "GB", slug: "__kein_ort__" })).toBeUndefined();
    expect(usViewTitle("air", "Nowhere", "en", { countryCode: "US", slug: "__kein_ort__" })).toBeUndefined();
    // Und ohne Slug ueberhaupt: die Faktensuche darf nicht werfen.
    expect(gbViewTitle("air", "Nowhere", "en", { countryCode: "GB" })).toBeUndefined();
    expect(usViewTitle("air", "Nowhere", "en", { countryCode: "US" })).toBeUndefined();
  });

  it("gibt fuer eine Ansicht ohne Leiter undefined zurueck, auch fuer einen Ort MIT Faktenzeile", () => {
    // `river` ist bewusst nicht aufgenommen, `fire` nur in den USA. Eine Ansicht ohne Leiter
    // muss durchfallen und nicht etwa die Leiter einer anderen erben.
    //
    // `surf` steht hier NICHT, und das ist eine Tatsache und kein Versehen: `GbCityView` und
    // `UsCityView` kennen die Ansicht gar nicht — die Absatzschicht hat sie nie gefuehrt, und
    // `npx tsc --noEmit` hat genau das gemeldet, als diese Zeile zuerst dastand. Eine
    // Leiter fuer /surf-weather waere also erst eine Erweiterung der Union, und bis dahin ist
    // sie durch den Typ ausgeschlossen statt durch eine Pruefung.
    expect(gbViewTitle("river", "Leeds", "en", gbPlace("leeds"))).toBeUndefined();
    expect(gbViewTitle("fire", "Leeds", "en", gbPlace("leeds"))).toBeUndefined();
    expect(usViewTitle("river", "Phoenix", "en", usPlace("phoenix"))).toBeUndefined();
    expect(usViewTitle("pollen", "Phoenix", "en", usPlace("phoenix"))).toBeUndefined();
  });

  it("loest fuer JEDE der 1.944 US-Zeilen ein Staatenkuerzel auf, auch ohne regionName", () => {
    // Die Faktenzeile von Washington schreibt „the District of Columbia", mit Artikel, weil
    // dieses Feld im SATZ gelesen wird. STATE_ABBR ist ohne Artikel verschluesselt. EINE Zeile
    // von 1.944 ist genau die Groesse Luecke, die stumm bleibt — darum beide Wege pruefen.
    const ohne: string[] = [];
    for (const slug of US_SLUGS) {
      // Wie BestTimeView aufruft: nur Land und Slug, KEIN regionName.
      const t = usViewTitle("climate", titleCase(slug), "en", { countryCode: "US", slug });
      if (!t) ohne.push(slug);
    }
    expect(ohne.slice(0, 10).join(", "), `${ohne.length} US-Zeilen ohne Staatenkuerzel`).toBe("");
    expect(usViewTitle("climate", "Washington", "en", { countryCode: "US", slug: "washington" }))
      .toContain(", DC");
  });
});

describe("die Leitern", () => {
  it("halten das Budget fuer JEDEN Ort und JEDE Ansicht", () => {
    const bad: string[] = [];
    for (const s of SCHICHTEN) {
      for (const slug of s.slugs) {
        for (const v of s.views) {
          const t = s.titel(v, slug)!;
          if (titleWidth(t) > TITLE_BODY_BUDGET) bad.push(`${s.markt}/${v}/${slug}: ${titleWidth(t)} — ${t}`);
        }
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("lassen keinen Ort zu, dessen KUERZESTE Stufe schon ueberlaeuft", () => {
    // Das ist der Boden, den `?? clampTitle(letzte)` sonst tragen muesste. Er hielt bis auf
    // EINEN Fall: „West Bloomfield Township" (24 Einheiten) brachte die amerikanische
    // Flut-Leiter auf ihrer letzten Stufe auf 50. Gewaehlt wurde dort nie diese Stufe, es ging
    // also nichts zu breit hinaus — aber der Boden war gerissen, und das ist das Einzige,
    // wofuer die letzte Stufe da ist.
    const bad: string[] = [];
    for (const s of SCHICHTEN) {
      for (const slug of s.slugs) {
        for (const v of s.views) {
          const letzte = s.stufen(v, slug)!.at(-1)!;
          if (titleWidth(letzte) > TITLE_BODY_BUDGET) bad.push(`${s.markt}/${v}/${slug}: ${titleWidth(letzte)} — ${letzte}`);
        }
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("waehlen nie eine Stufe, die eine spaetere geschlagen haette", () => {
    // Die Leiter ist nach Reichtum geordnet; `find` nimmt die erste passende. Wenn eine
    // SPAETERE Stufe auch passt und reicher ist, ist die Ordnung falsch.
    const bad: string[] = [];
    for (const s of SCHICHTEN) {
      for (const slug of s.slugs.slice(0, 200)) {
        for (const v of s.views) {
          const stufen = s.stufen(v, slug)!;
          const gewaehlt = s.titel(v, slug)!;
          const i = stufen.indexOf(gewaehlt);
          if (i <= 0) continue;
          for (let j = 0; j < i; j++) {
            if (titleWidth(stufen[j]!) <= TITLE_BODY_BUDGET) {
              bad.push(`${s.markt}/${v}/${slug}: Stufe ${i + 1} gewaehlt, Stufe ${j + 1} passte auch`);
            }
          }
        }
      }
    }
    expect(bad.slice(0, 5).join("\n")).toBe("");
  });

  it("behalten den gemessenen Kopfbegriff auf JEDER Stufe, was auch weichen muss", () => {
    // Der Deckel schneidet von rechts, also steht links das staerkste Wort. Keine Stufe darf den
    // Begriff verlieren, fuer den die Seite existiert — das ist genau der Fehler, den die
    // gemeinsame Vorlage machte ("Best Time to Visit Aberdare", Monat weg).
    const KOPF: Record<string, Record<string, string>> = {
      GB: {
        climate: "Weather by Month", air: "Air Quality Index", uv: "UV Index Today",
        pollen: "Pollen Count Today", nowcast: "Rain Today", heat: "Humidity Today",
        flood: "Flood Risk", solar: "Sunshine Hours", farming: "Frost Forecast",
        besttime: "Best Time to Visit",
      },
      US: {
        climate: "Weather by Month", air: "Air Quality Today", uv: "UV Index Today",
        nowcast: "Weather Radar", heat: "Humidity Today", flood: "Flood Risk",
        solar: "Sunshine Hours", fire: "Wildfire Risk", farming: "Frost Forecast",
        besttime: "Best Time to Visit",
      },
    };
    for (const s of SCHICHTEN) {
      // Jede aufgenommene Ansicht braucht einen Eintrag: eine neue Leiter ohne Kopfbegriff hier
      // waere ungeprueft.
      expect(Object.keys(KOPF[s.markt]!).sort(), `${s.markt}: Kopfbegriffe unvollstaendig`)
        .toEqual([...s.views].sort());
      for (const v of s.views) {
        for (const stufe of s.stufen(v, s.slugs[0]!)!) {
          expect(stufe, `${s.markt}/${v}`).toContain(KOPF[s.markt]![v]!);
        }
      }
    }
  });

  it("setzt keinen unbestimmten Artikel vor den Ortsnamen", () => {
    // „a {state}" wird zu „a Arizona" — dieser Fehler ist in diesem Haus seit der ersten
    // US-Kampagne ausgeliefert worden, und kein Waechter hat ihn gesehen. Gemessen wird die
    // NAHT: das Wort unmittelbar vor dem Ortsnamen, nicht der Satz. Deshalb laeuft die Pruefung
    // ueber die Leiter mit einem Namen, den kein anderes Wort enthaelt.
    const MARKE = "Zzyzx";
    for (const s of SCHICHTEN) {
      for (const v of s.views) {
        const stufen = s.markt === "GB"
          ? gbViewTitleRungs(v as never, MARKE, "en", gbPlace("leeds"))!
          : usViewTitleRungs(v as never, MARKE, "en", usPlace("phoenix"))!;
        for (const stufe of stufen) {
          const naht = stufe.split(MARKE)[0]!.trimEnd().split(/\s+/).at(-1) ?? "";
          expect(/^(a|an|the)$/i.test(naht), `${s.markt}/${v}: „${naht} ${MARKE}" — ${stufe}`).toBe(false);
        }
      }
    }
  });

  it("nennt in keinem Titel einen konkreten Monat", () => {
    // Die Monatsformel ist gemessen und gehoert in den ABSATZ, wo ein Satz sagen kann, was er
    // tut. Ein „September" im <title> waere eine Aussage ueber EINEN Monat auf einer Seite, die
    // einen anderen hervorhebt: /climate nennt den nassesten und kaeltesten Monat dieses Ortes
    // aus dem Stationsrekord, und die FAQ antwortet darauf. Zwei verschiedene Monate in einer
    // SERP-Zeile sind ein Widerspruch, den der Leser aufloesen muss.
    const MONATE = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;
    for (const s of SCHICHTEN) {
      for (const v of s.views) {
        for (const stufe of s.stufen(v, s.slugs[0]!)!) {
          expect(MONATE.test(stufe), `${s.markt}/${v}: ${stufe}`).toBe(false);
        }
      }
    }
  });

  it("verspricht keine Karte, weil keine dieser Seiten eine hat", () => {
    // `flood map` fuehrt in BEIDEN Maerkten (20/20 auf Rang 1), `air quality map` traegt 9/20 in
    // GB und 17/20 in den USA — und RiverFlood.tsx rendert EnsembleChart, MonthlyFlowChart und
    // eine Abfluss-Sparkline, AirQuality.tsx einen 24-Stunden-Verlauf. Keine Karte. Der
    // staerkste gemessene Begriff der Ansicht ist unbeantwortbar, und das ist eine Inhalts-
    // und keine Wortluecke. Faellt dieser Test, weil eine Karte DAZUGEKOMMEN ist, dann ist der
    // Titel nachzuziehen und nicht dieser Test zu loeschen.
    for (const s of SCHICHTEN) {
      for (const v of s.views) {
        for (const stufe of s.stufen(v, s.slugs[0]!)!) {
          expect(/\bMap\b/.test(stufe), `${s.markt}/${v}: ${stufe}`).toBe(false);
        }
      }
    }
    for (const f of ["RiverFlood", "AirQuality"]) {
      const src = readFileSync(join(CWD, `src/components/seo/${f}.tsx`), "utf8");
      // Eine echte Kartenkomponente wuerde als Element auftauchen; `.map(` ist Array-Arbeit.
      const elemente = [...src.matchAll(/<([A-Z]\w*Map)\b/g)].map((m) => m[1]);
      expect(elemente.join(", "), `${f}: Kartenelement gefunden — Titel nachziehen`).toBe("");
    }
  });

  it("nennt in den USA wildfire und in Grossbritannien gar kein Feuer", () => {
    // `wildfire risk` ist in den USA 11/20 und in GB 0/20; unter „<city> fire " liefert der
    // britische Markt die FEUERWEHR (fire department/station/service, 19-20 von 20) und unter
    // „<city> fire ri" `fire right now` 19/20 und `fire risk assessment` 11/20 — eine
    // Live-Einsatz- und eine Brandschutz-Compliance-Frage. Es gibt keine britische
    // Feuerwetter-Nachfrage, die ein Titel tragen koennte.
    expect(GB_TITLE_VIEWS).not.toContain("fire");
    expect(US_TITLE_VIEWS).toContain("fire");
    const us = usViewTitleRungs("fire", "Phoenix", "en", usPlace("phoenix"))!;
    for (const stufe of us) {
      expect(stufe, "US-Feuer sagt wildfire").toMatch(/Wildfire/);
      // `wildfire smoke` ist mit 19/20 auf Rang 1 die lauteste Feuerfrage Amerikas, und diese
      // Seite hat keine Rauchdaten — ein 0-100-Gefahrenwert aus Hitze, Feuchte, Wind und
      // Trockenheit. Der Titel darf sie nicht einsammeln.
      expect(stufe, "US-Feuer verspricht keinen Rauch").not.toMatch(/Smoke/i);
    }
  });

  it("nimmt keine Ansicht auf, die stillgelegt ist", () => {
    // Neun Ansichten stehen in RETIRED_VIEWS und antworten RETIRED_ROBOTS — noindex fuer jeden
    // Ort, ein Titel ist dort unsichtbar. Die Vorgabe dieser Arbeit zaehlte vier von ihnen zu
    // den indexierbaren; die Quelle sagt etwas anderes, und darum steht das hier als Regel.
    for (const s of SCHICHTEN) {
      for (const v of s.views) {
        const key = v === "heat" ? "heatstress" : v;
        expect(RETIRED_VIEWS.has(v) || RETIRED_VIEWS.has(key), `${s.markt}/${v} ist stillgelegt`).toBe(false);
      }
    }
  });
});

describe("die Verdrahtung", () => {
  const ROUTEN: Array<[string, string, Array<"gb" | "us">]> = [
    ["air-quality", "air", ["gb", "us"]],
    ["uv-index", "uv", ["gb", "us"]],
    ["solar-weather", "solar", ["gb", "us"]],
    ["farming-weather", "farming", ["gb", "us"]],
    ["heat-stress", "heat", ["gb", "us"]],
    ["flood-risk", "flood", ["gb", "us"]],
    ["fire-weather", "fire", ["us"]],
    ["pollen", "pollen", ["gb"]],
  ];

  it("steht auf jeder Ansichtsroute VOR der gemeinsamen Vorlage und vor der Hauptstadt-Schicht", () => {
    for (const [dir, view, schichten] of ROUTEN) {
      const src = readFileSync(join(CWD, `src/app/(en)/${dir}/[...slug]/page.tsx`), "utf8");
      const cap = src.indexOf(`capitalViewTitle("${view}"`);
      expect(cap, `${dir}: keine capitalViewTitle-Stelle gefunden`).toBeGreaterThan(-1);
      for (const s of schichten) {
        const nadel = `${s}ViewTitle("${view}"`;
        expect(src, dir).toContain(nadel);
        expect(src.indexOf(nadel), `${dir}: ${nadel} hinter capitalViewTitle`).toBeLessThan(cap);
      }
      // Und die Routen, die die jeweils ANDERE Schicht nicht bekommen sollen, bekommen sie nicht.
      for (const s of ["gb", "us"] as const) {
        if (!schichten.includes(s)) {
          expect(src.includes(`${s}ViewTitle("${view}"`), `${dir}: ${s} sollte hier nicht stehen`).toBe(false);
        }
      }
    }
  });

  it("steht auf den zwei Ansichten, die eine KOMPONENTE und keine Route sind", () => {
    // /climate/<slug> und /best-time-to-visit/<slug> sind duenne Huellen; ihr Titel wird in
    // ClimateCityView bzw. BestTimeView gebaut, und zwar fuer BEIDE Baeume. Die Sprachsperre in
    // den Schichten macht das fuer die lokalisierten Zwillinge unschaedlich.
    const climate = readFileSync(join(CWD, "src/components/seo/ClimateCityView.tsx"), "utf8");
    const best = readFileSync(join(CWD, "src/components/seo/BestTimeView.tsx"), "utf8");
    for (const [name, src, view] of [["ClimateCityView", climate, "climate"], ["BestTimeView", best, "besttime"]] as const) {
      for (const s of ["gb", "us"] as const) {
        const nadel = `${s}ViewTitle("${view}"`;
        expect(src, name).toContain(nadel);
        expect(src.indexOf(nadel), `${name}: ${nadel} hinter capitalViewTitle`)
          .toBeLessThan(src.indexOf(`capitalViewTitle("${view}"`));
      }
    }
  });

  it("verdrahtet das Regenradar auf den RICHTIGEN Seiten seines Tores", () => {
    // Das Tor ist `hasRadar`, und die beiden englischen Maerkte liegen auf verschiedenen Seiten:
    // NOAA MRMS deckt die zusammenhaengenden USA, fuer Grossbritannien gibt es in
    // lib/radar/coverage.ts UEBERHAUPT keinen Radar (DWD, FMI, NOAA, MSC und nichts weiter). Die
    // britische Leiter sagt darum „Rain Today" und steht im `_noradar`-Zweig; die amerikanische
    // sagt „Weather Radar" und steht im Radar-Zweig. Vertauscht man sie, verspricht die eine
    // einen Radar, den es nicht gibt, und die andere verschenkt den Begriff, der dort auf Rang 1
    // steht.
    const src = readFileSync(join(CWD, "src/app/(en)/rain-nowcast/[...slug]/page.tsx"), "utf8");
    const anweisung = src.match(/const title = [\s\S]*?;\r?\n/)![0];
    const frage = anweisung.indexOf("hasRadar");
    const doppelpunkt = anweisung.indexOf("\n    : ");
    expect(frage, "kein hasRadar im Titelausdruck").toBeGreaterThan(-1);
    expect(doppelpunkt, "kein else-Zweig im Titelausdruck").toBeGreaterThan(frage);
    const us = anweisung.indexOf('usViewTitle("nowcast"');
    const gb = anweisung.indexOf('gbViewTitle("nowcast"');
    expect(us, "usViewTitle fehlt").toBeGreaterThan(-1);
    expect(gb, "gbViewTitle fehlt").toBeGreaterThan(-1);
    expect(us, "usViewTitle muss im RADAR-Zweig stehen").toBeLessThan(doppelpunkt);
    expect(gb, "gbViewTitle muss im _noradar-Zweig stehen").toBeGreaterThan(doppelpunkt);
    // Und keine britische Stufe sagt Radar, falls jemand die Zweige doch tauscht.
    for (const stufe of gbViewTitleRungs("nowcast", "Leeds", "en", gbPlace("leeds"))!) {
      expect(stufe, "britische Nowcast-Stufe verspricht einen Radar").not.toMatch(/Radar/i);
    }
  });

  it("laesst /river-weather und /surf-weather bewusst leer", () => {
    // /river-weather kanonisiert auf seinen /flood-risk-Zwilling, sein eigener <title> kann also
    // nie eine SERP-Zeile werden — was auch darin steht. /surf-weather haengt an einer
    // Marine-Datenpruefung je Ort und braucht eine Kuestenstichprobe, die diese Arbeit nicht
    // hatte. Beide stehen nicht in den Leitern, und keine Route ruft sie.
    for (const dir of ["river-weather", "surf-weather"]) {
      const src = readFileSync(join(CWD, `src/app/(en)/${dir}/[...slug]/page.tsx`), "utf8");
      expect(src.includes("gbViewTitle"), dir).toBe(false);
      expect(src.includes("usViewTitle"), dir).toBe(false);
    }
    const river = readFileSync(join(CWD, "src/app/(en)/river-weather/[...slug]/page.tsx"), "utf8");
    expect(river, "der Grund, aus dem /river-weather keinen eigenen Titel braucht").toContain("Cross-canonical");
  });
});
