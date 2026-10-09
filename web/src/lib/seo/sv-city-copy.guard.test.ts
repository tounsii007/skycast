// WÄCHTER FÜR DIE SCHWEDISCHE ORTSSCHICHT.
//
// Er prüft vier Klassen von Fehlern, und jede davon ist anderswo schon einmal ausgeliefert
// worden:
//
//   1. DAS TOR LECKT. Eine andere Sprache oder ein anderes Land bekommt den Absatz.
//   2. DER DECKEL FRISST DEN TITEL. Genau der Defekt, den diese Charge behebt — die geteilte
//      Vorlage passte bei NULL von 76 Orten. Eine spätere Erweiterung darf ihn nicht
//      zurückbringen.
//   3. EIN WORT STEHT IM TEXT, DAS DIE MESSUNG WIDERLEGT HAT. „16 dygn", „timvis", „Regn nu",
//      Oliven im Pollenabsatz.
//   4. DIE VORLAGE BEHAUPTET DIE ORTSKLASSE. „Staden Södermalm".
//
// WAS ER BEWUSST NICHT TUT: eine Ratsche auf die blosse ANZAHL der Prosazeilen. Die lässt eine
// spätere Charge durch, die Zeilen hinzufügt und dabei eine verliert. Er nennt die betroffenen
// Orte deshalb EINZELN.
import { describe, it, expect } from "vitest";
import {
  svCityCopy,
  svCityTitle,
  svVariantTitle,
  svViewTitle,
  svCityFaq,
  SV_CITY_VIEWS,
  SV_CITY_TEMPLATES,
  SV_VARIANTS,
  SV_TITLE_VIEWS,
} from "./sv-city-copy";
import { SV_CITY_SLUGS, SV_CITY_FACTS } from "./sv-city-facts";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { countriesOfLang } from "./lang-country";
import { composeMetaDesc } from "./meta-description";
import { seoDict } from "./i18n-seo";

/** Der Ortsname, wie ihn die Route hereingibt. Für den Wächter reicht der Slug als Name, denn
 *  geprüft werden Form und Tor, nicht die Schreibung — ausser dort, wo ein echter Name mit
 *  Diakritika gebraucht wird; die stehen dann ausgeschrieben da. */
const place = (slug: string, cc = "SE") => ({ countryCode: cc, name: slug, slug });

/** Die breitesten echten schwedischen Ortsnamen aus der Sitemap. Sie sind der Härtefall für
 *  jede Titelleiter und stehen deshalb namentlich hier statt als Slug. */
const WIDEST_NAMES = [
  "Upplands Väsby",
  "Örnsköldsvik",
  "Kristianstad",
  "Helsingborg",
  "Katrineholm",
  "Kungsholmen",
  "Trollhättan",
  "Åkersberga",
  "Vasastaden",
  "Vänersborg",
];

describe("sv-city-copy: das Tor", () => {
  it("gibt für jede andere Sprache undefined", () => {
    for (const lang of ["en", "de", "fr", "nb", "da", "fi", "nl", "it", "es"]) {
      expect(svCityCopy("uv", lang, place("lund"))).toBeUndefined();
      expect(svCityTitle("Lund", lang, { countryCode: "SE", slug: "lund" })).toBeUndefined();
      expect(svVariantTitle("tomorrow", "Lund", lang, { countryCode: "SE" })).toBeUndefined();
      expect(svViewTitle("rain", "Lund", lang, { countryCode: "SE" })).toBeUndefined();
      expect(svCityFaq(lang, place("lund"))).toEqual([]);
    }
  });

  // FINNLAND UND ÅLAND SIND DER WICHTIGE NEGATIVFALL, nicht ein beliebiger. `lang-country.ts`
  // führt unter `sv` ausdrücklich SE, FI und AX, und die finnischen Küstenorte werden
  // schwedisch benannt. Wer dieses Tor später auf die Sprachtabelle umstellt, öffnet damit
  // Finnland — und keine Zeile in sv-city-facts beschreibt einen finnischen Ort, das Län gibt
  // es dort nicht, und die Wettbewerber sind andere.
  it("lässt Finnland und Åland durchfallen, obwohl sv dort gilt", () => {
    expect(countriesOfLang("sv")).toContain("FI");
    expect(countriesOfLang("sv")).toContain("AX");
    for (const cc of ["FI", "AX", "NO", "DK", "DE", "US"]) {
      expect(svCityCopy("uv", "sv", place("vaasa", cc))).toBeUndefined();
      expect(svCityTitle("Vaasa", "sv", { countryCode: cc })).toBeUndefined();
      expect(svVariantTitle("tomorrow", "Vaasa", "sv", { countryCode: cc })).toBeUndefined();
      expect(svViewTitle("rain", "Vaasa", "sv", { countryCode: cc })).toBeUndefined();
      expect(svCityFaq("sv", place("vaasa", cc))).toEqual([]);
    }
  });

  it("gibt dem Schattenzwilling nichts", () => {
    expect(svCityCopy("uv", "sv", { ...place("lund"), shadowed: true })).toBeUndefined();
    expect(svCityFaq("sv", { ...place("lund"), shadowed: true })).toEqual([]);
  });

  // STOCKHOLM: `city-desc-overrides` trägt das schwedische Ortsporträt, und zwei Quellen für
  // dieselbe Aussage sind die Lage, aus der später ein Widerspruch wird. Das Fehlen des
  // Schlüssels IST der Mechanismus — wer ihn hinzufügt, muss das Porträt im selben Zug
  // entfernen.
  it("führt Stockholm nicht, weil das Ortsporträt es schon trägt", () => {
    expect(SV_CITY_SLUGS).not.toContain("stockholm");
    expect(svCityCopy("uv", "sv", place("stockholm"))).toBeUndefined();
  });

  // Der Titel hängt BEWUSST an keiner Faktenzeile: er soll auch für einen schwedischen Ort
  // gelten, den die Tabelle nie gesehen hat (etwa einen geokodierten).
  it("gibt den Titel auch ohne Faktenzeile", () => {
    const t = svCityTitle("Ort Utan Rad", "sv", { countryCode: "SE", slug: "ort-utan-rad" });
    expect(t).toBeDefined();
    expect(t).toContain("14 dagar");
  });
});

describe("sv-city-copy: der Deckel", () => {
  // DER DEFEKT, DEN DIESE CHARGE BEHEBT. Die geteilte Vorlage brauchte 52 Einheiten bei einem
  // Budget von 49 und verlor deshalb bei JEDEM schwedischen Ort ihren ganzen Schwanz.
  it("hält jeden Haupttitel im Budget und behält das Horizontwort", () => {
    const over: string[] = [];
    for (const name of WIDEST_NAMES) {
      const t = svCityTitle(name, "sv", { countryCode: "SE" })!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) over.push(`${t} (${titleWidth(t)})`);
      expect(t).toContain("14 dagar");
      expect(t).toContain(name);
    }
    expect(over).toEqual([]);
  });

  it("hält jeden Variantentitel im Budget", () => {
    const over: string[] = [];
    for (const name of WIDEST_NAMES) {
      for (const v of SV_VARIANTS) {
        const t = svVariantTitle(v, name, "sv", { countryCode: "SE" })!;
        expect(t).toBeDefined();
        if (titleWidth(t) > TITLE_BODY_BUDGET) over.push(`${v}: ${t} (${titleWidth(t)})`);
        expect(t).toContain(name);
      }
    }
    expect(over).toEqual([]);
  });

  it("hält jeden Ansichtstitel im Budget", () => {
    const over: string[] = [];
    for (const name of WIDEST_NAMES) {
      for (const v of SV_TITLE_VIEWS) {
        const t = svViewTitle(v, name, "sv", { countryCode: "SE" })!;
        if (titleWidth(t) > TITLE_BODY_BUDGET) over.push(`${v}: ${t} (${titleWidth(t)})`);
      }
    }
    expect(over).toEqual([]);
  });

  // DER ABSTAND, nicht nur die Grenze: ein grüner Deckeltest sagt nichts darüber, wie knapp es
  // war. Drei Ansichten mehr oder ein neuer Ortsname könnten ihn sonst lautlos kippen.
  it("hat beim breitesten Namen noch Luft", () => {
    const widest = WIDEST_NAMES.reduce((a, b) => ([...a].length > [...b].length ? a : b));
    const t = svCityTitle(widest, "sv", { countryCode: "SE" })!;
    expect(titleWidth(t)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    // Die unterste Sprosse muss auch für einen deutlich breiteren Namen noch passen.
    const absurd = svCityTitle("Ett Mycket Långt Ortsnamn I Sverige", "sv", { countryCode: "SE" })!;
    expect(absurd).toContain("14 dagar");
  });
});

describe("sv-city-copy: die gemessenen Wörter", () => {
  const allTemplates = Object.values(SV_CITY_TEMPLATES).flat().join(" ");
  const allTitles = [
    ...WIDEST_NAMES.map((n) => svCityTitle(n, "sv", { countryCode: "SE" })!),
    ...WIDEST_NAMES.flatMap((n) => SV_VARIANTS.map((v) => svVariantTitle(v, n, "sv", { countryCode: "SE" })!)),
    ...WIDEST_NAMES.flatMap((n) => SV_TITLE_VIEWS.map((v) => svViewTitle(v, n, "sv", { countryCode: "SE" })!)),
  ].join(" ");

  // Jede dieser Wendungen ist gemessen worden und hat NULL ergeben. Sie dürfen nicht
  // zurückkommen, auch nicht in einer späteren Charge, die „es klingt doch besser" denkt.
  it("schreibt nirgends einen Horizont, den niemand sucht", () => {
    const text = allTemplates + " " + allTitles;
    for (const tot of ["16 dagar", "16 dygn", "16-dygn", "14 dygn", "10 dygn", "timvis", "Regn nu", "Flodväder"]) {
      expect(text).not.toContain(tot);
    }
  });

  it("trägt das gemessene Horizontwort im Haupt- und im 14-Tage-Titel", () => {
    expect(svCityTitle("Lund", "sv", { countryCode: "SE" })).toContain("14 dagar");
    expect(svVariantTitle("14-days", "Lund", "sv", { countryCode: "SE" })).toContain("14 dagar");
  });

  // „i" ist mit rund 20:1 die schwächere Form und darf im Titelkopf nicht wieder auftauchen.
  it("setzt kein „i“ zwischen Väder und den Ortsnamen", () => {
    for (const name of WIDEST_NAMES) {
      expect(svCityTitle(name, "sv", { countryCode: "SE" })).toContain(`Väder ${name}`);
      for (const v of SV_VARIANTS) {
        expect(svVariantTitle(v, name, "sv", { countryCode: "SE" })).toContain(`Väder ${name}`);
      }
    }
  });

  it("nennt in den Variantentiteln die gemessenen Wendungen", () => {
    const n = "Lund";
    const p = { countryCode: "SE" };
    expect(svVariantTitle("tomorrow", n, "sv", p)).toContain("imorgon");
    expect(svVariantTitle("weekend", n, "sv", p)).toContain("i helgen");
    expect(svVariantTitle("weekend", n, "sv", p)).toContain("lördag");
    expect(svVariantTitle("hourly", n, "sv", p)).toContain("timme för timme");
  });

  // DAS PRODUKTWORT JE ANSICHT. Ohne diese Prüfung kann eine spätere Umformulierung den
  // einzigen gemessenen Begriff aus einer Ansicht entfernen, ohne dass irgendetwas rot wird.
  const PRODUKTWORT: Partial<Record<(typeof SV_CITY_VIEWS)[number], string>> = {
    nowcast: "regnradar",
    pollen: "pollenprognos",
    air: "luftkvalitet",
    uv: "UV-index",
    climate: "medeltemperatur",
    history: "väderhistorik",
    longrange: "långtidsprognos",
    fire: "brandrisk",
    solar: "soltimmar",
    flood: "översvämning",
    river: "vattenstånd",
  };
  // IN JEDER DER DREI VORLAGEN, nicht nur irgendwo in der Ansicht — und das ist der
  // Unterschied, der gemessen werden musste. Die erste Fassung dieser Pruefung verlangte das
  // Wort nur EINMAL je Ansicht und war gruen; gerendert trug es dann bei `pollen` nur 19 von
  // 75 Orten, bei `flood` 20, bei `solar` 22. Zwei Drittel der Orte sahen das einzige Wort
  // nie, das ihre Ansicht im schwedischen Markt ueberhaupt benennt. Eine Ansicht hatte es
  // schon von Anfang an in allen dreien (`fire`, 75/75) — das war der Beleg, dass es geht.
  it("lässt JEDE Vorlage jeder Ansicht ihr gemessenes Produktwort sprechen", () => {
    const fehlt: string[] = [];
    for (const [view, wort] of Object.entries(PRODUKTWORT)) {
      SV_CITY_TEMPLATES[view as (typeof SV_CITY_VIEWS)[number]].forEach((tpl, i) => {
        if (!tpl.toLowerCase().includes(wort!.toLowerCase())) fehlt.push(`${view}[${i}]: ${wort}`);
      });
    }
    expect(fehlt).toEqual([]);
  });

  // Und dasselbe am GERENDERTEN Absatz, denn die Vorlagenpruefung oben kann die Rotation nicht
  // sehen: faellt eine Vorlage durch `repeatsOpener`, springt sie weiter, und erst hier zeigt
  // sich, was ein Leser tatsaechlich bekommt.
  it("traegt das Produktwort in jedem gerenderten Absatz, über alle Orte", () => {
    const fehlt: string[] = [];
    for (const [view, wort] of Object.entries(PRODUKTWORT)) {
      for (const slug of SV_CITY_SLUGS) {
        const p = svCityCopy(view as (typeof SV_CITY_VIEWS)[number], "sv", place(slug));
        if (p && !p.toLowerCase().includes(wort!.toLowerCase())) fehlt.push(`${slug}/${view}`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  // DIE POLLENARTEN SIND EINE GEWICHTUNG, keine Sachkorrektur — und dieser Kommentar sagte
  // zuerst das Gegenteil. Die geteilte Beschreibung nennt „oliv" und „ambrosia", und sie hat
  // recht damit: es sind zwei der sechs CAMS-Reihen, die die Seite als Kacheln zeigt
  // (Pollen.tsx, `TYPES`). Sie beschreibt die DATEN, nicht die schwedische Flora.
  //
  // Der Absatz nennt sie trotzdem nicht, und das ist der Punkt dieser Pruefung: eine Kachel
  // aufzuzaehlen hilft keinem Allergiker, waehrend der schwedische Jahreslauf — hassel und al,
  // dann björk als die grosse Welle, dann gräs und gråbo — genau das ist, was die Kacheln
  // nicht sagen koennen. Die Pruefung haelt also eine redaktionelle Entscheidung fest.
  it("erzaehlt im Pollenabsatz den Jahreslauf statt die Datenreihen", () => {
    const text = SV_CITY_TEMPLATES.pollen.join(" ").toLowerCase();
    expect(text).toContain("björk");
    expect(text).toContain("gräs");
    expect(text).not.toContain("oliv");
    expect(text).not.toContain("ambrosia");
  });

  // Der nordische Sonderfall: `soltimmar <ort>` trägt bei 21 von 32 Orten `december`.
  it("nennt auf der Solaransicht den Dezember", () => {
    expect(SV_CITY_TEMPLATES.solar.join(" ").toLowerCase()).toContain("december");
  });
});

describe("sv-city-facts: die Form der Zeilen", () => {
  // EIGENNAMEN DÜRFEN EINE KLAUSEL ERÖFFNEN, und das ist keine Ausnahme von der Regel, sondern
  // ihre richtige Fassung. Die Regel lautet „die Klausel muss in BEIDEN Stellungen stimmen" —
  // hinter einem Punkt (wo `upperFirst` greift) und hinter einem Doppelpunkt in der FAQ (wo sie
  // unverändert steht). Ein schwedischer See- oder Höhenname ist in beiden Stellungen gross und
  // erfüllt das; ein gross geschriebenes Gattungswort erfüllte es nicht und wäre ein Fehler.
  // Deshalb steht hier eine LISTE statt eines Verbots: wer eine Klausel mit einem neuen
  // Eigennamen beginnt, trägt ihn hier ein, und wer sie versehentlich mit „Fjorden" beginnt,
  // wird rot.
  const EIGENNAMEN = new Set([
    "Vättern", "Vänern", "Mälaren", "Mälarens", "Värtan", "Storsjön", "Saltsjön",
    "Runn", "Roxen", "Kilsbergen", "Bråviken", "Billingen", "Kalmarsund",
  ]);

  it("hat für jeden Ort alle fünf Felder, in der Form, auf die sich die Vorlagen verlassen", () => {
    const fehler: string[] = [];
    for (const [slug, f] of Object.entries(SV_CITY_FACTS)) {
      for (const feld of ["lan", "kind", "setting", "signature", "second"] as const) {
        if (!f[feld]) fehler.push(`${slug}.${feld} fehlt`);
      }
      for (const feld of ["setting", "signature", "second"] as const) {
        const v = f[feld];
        if (!v) continue;
        if (/[.!?]$/.test(v)) fehler.push(`${slug}.${feld} endet mit Satzzeichen`);
        const erstes = v.split(/\s+/)[0];
        if (/^[A-ZÅÄÖ]/.test(erstes) && !EIGENNAMEN.has(erstes)) {
          fehler.push(`${slug}.${feld} fängt gross an, und „${erstes}" steht nicht in EIGENNAMEN`);
        }
      }
      // KEIN BLOSSER ORTSNAME IN DER KLAUSEL: die Vorlage setzt ihn selbst, und ein zweiter im
      // Satz liest sich wie ein Seriendruck.
      //
      // ALS GANZES WORT geprüft, und das ist der Punkt. Die erste Fassung prüfte auf
      // Teilzeichenkette und meldete elf Fehlalarme — „Uppsalaslätten", „Eskilstunaån",
      // „Motala ström", „Gavleån", „Sundsvallsbukten", „Vallentunasjöns". Das sind schwedische
      // Zusammensetzungen, in denen der Ortsname zum Namen eines GEWÄSSERS oder einer
      // Landschaft gehört, und sie sind genau die ortsbezogene Schreibweise, die diese Tabelle
      // haben soll. Verboten ist der nackte Name, nicht die Silbe.
      //
      // UND EINE AUSNAHME, DIE NAMENTLICH DASTEHT: ein paar schwedische Gewässer heissen
      // mehrwortig nach ihrem Ort, und „Motala ström" ist der Flussname, nicht die Stadt noch
      // einmal. Eine Wortgrenzenprüfung kann die beiden nicht unterscheiden, also steht die
      // Phrase hier statt dass die Regel aufgeweicht wird. Wer einen weiteren Fall hat, trägt
      // ihn ein — und sieht dabei, wie kurz die Liste ist.
      const NAMENSPHRASEN = ["Motala ström"];
      const name = slug.replace(/-/g, " ");
      if (name.length > 4) {
        const re = new RegExp(`(^|[^\\p{L}])${name}([^\\p{L}]|$)`, "iu");
        for (const feld of ["setting", "signature", "second"] as const) {
          let v = f[feld] ?? "";
          for (const phrase of NAMENSPHRASEN) v = v.split(phrase).join("—");
          if (re.test(v)) fehler.push(`${slug}.${feld} nennt den blossen Ortsnamen`);
        }
      }
      if (!f.lan.endsWith(" län")) fehler.push(`${slug}.lan heisst nicht „… län": ${f.lan}`);
    }
    expect(fehler).toEqual([]);
  });

  // GEGENPROBE zur Eigennamenliste: sie darf nicht zum Scheunentor werden. Ein gross
  // geschriebenes Gattungswort am Anfang muss weiterhin auffallen.
  it("würde ein gross geschriebenes Gattungswort am Klauselanfang melden", () => {
    const erstesWort = (s: string) => s.split(/\s+/)[0];
    expect(EIGENNAMEN.has(erstesWort("Fjorden är djup"))).toBe(false);
    expect(EIGENNAMEN.has(erstesWort("Staden ligger vid"))).toBe(false);
    expect(EIGENNAMEN.has(erstesWort("Vättern är djup"))).toBe(true);
  });

  // `second` muss einen ANDEREN Aspekt ansprechen als `signature`, sonst sagen zwei Ansichten
  // desselben Ortes zweimal dasselbe. Grob, aber es fängt den Copy-Paste-Fall.
  it("lässt signature und second nicht dasselbe sagen", () => {
    const gleich: string[] = [];
    for (const [slug, f] of Object.entries(SV_CITY_FACTS)) {
      if (f.signature === f.second) gleich.push(slug);
      const a = new Set(f.signature.split(/\s+/));
      const b = f.second.split(/\s+/);
      const geteilt = b.filter((w) => a.has(w) && w.length > 4).length / b.length;
      if (geteilt > 0.5) gleich.push(`${slug} (${(100 * geteilt).toFixed(0)} % geteilt)`);
    }
    expect(gleich).toEqual([]);
  });
});

describe("sv-city-copy: der gerenderte Absatz", () => {
  // DIE ORTSKLASSE DARF NICHT BEHAUPTET WERDEN. Über 50.000 stehen FÜNF Stockholmer
  // Stadtteile, und „staden Södermalm" ist der Fehler, den die amerikanische Charge über
  // 1.944 Orte ausgeliefert hat.
  it("nennt einen Stadtteil nie „staden“ und eine Gemeinde nie „stadsdelen“", () => {
    const fehler: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      const f = SV_CITY_FACTS[slug];
      const verboten =
        f.kind === "stadsdel" ? ["staden", "kommunen"] : f.kind === "kommun" ? ["staden", "stadsdelen"] : ["stadsdelen", "kommunen"];
      for (const view of SV_CITY_VIEWS) {
        const p = svCityCopy(view, "sv", place(slug));
        if (!p) continue;
        for (const w of verboten) {
          // Nur das ALLEINSTEHENDE Wort: „stadsdelen" darf in einer Klausel über die
          // Nachbarschaft durchaus vorkommen, „Staden"/„staden" als Benennung DIESES Ortes
          // nicht. Geprüft wird deshalb die Satzanfangs- und die Mittelstellung der Vorlage.
          const re = new RegExp(`(^|[.\\s])${w}\\s+ligger`, "i");
          if (re.test(p)) fehler.push(`${slug} (${f.kind}) ${view}: ${w}`);
        }
      }
    }
    expect(fehler).toEqual([]);
  });

  it("rendert für jeden Ort auf jeder Ansicht einen Absatz", () => {
    const fehlt: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      for (const view of SV_CITY_VIEWS) {
        if (!svCityCopy(view, "sv", place(slug))) fehlt.push(`${slug}/${view}`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("lässt keinen Platzhalter und keine leere Klammer stehen", () => {
    const fehler: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      for (const view of SV_CITY_VIEWS) {
        const p = svCityCopy(view, "sv", place(slug));
        if (p && /[{}]/.test(p)) fehler.push(`${slug}/${view}`);
        if (p && /undefined|NaN/.test(p)) fehler.push(`${slug}/${view} (undefined)`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("wiederholt keinen Satzanfang", () => {
    const fehler: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      for (const view of SV_CITY_VIEWS) {
        const p = svCityCopy(view, "sv", place(slug));
        if (!p) continue;
        const openers = (p.match(/(?:^|[.!?]\s+)([A-ZÅÄÖ][a-zåäö]+ [a-zåäö]+)/g) ?? []).map((o) =>
          o.replace(/^[.!?]\s+/, "").toLowerCase(),
        );
        for (let i = 1; i < openers.length; i++) {
          if (openers[i] === openers[i - 1]) fehler.push(`${slug}/${view}: „${openers[i]}“`);
        }
      }
    }
    expect(fehler).toEqual([]);
  });

  it("nennt das Län dort, wo die Vorlage es vorsieht", () => {
    // Mindestens eine Ansicht je Ort muss das Län tragen — es ist der Grund, warum die
    // Wettbewerber es führen und wir es bisher nirgends taten.
    const ohne: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      const trifft = SV_CITY_VIEWS.some((v) => svCityCopy(v, "sv", place(slug))?.includes(SV_CITY_FACTS[slug].lan));
      if (!trifft) ohne.push(slug);
    }
    expect(ohne).toEqual([]);
  });

  // DIE ZWILLINGSSCHRANKE, gemessen statt behauptet: Anteil geteilter Sechs-Wort-Folgen je
  // Paar. Der Maßstab ist die AUSGELIEFERTE britische Schicht, mit demselben Werkzeug über
  // dieselbe Zahl Ansichten gemessen — dort 18,6 % im Mittel. Diese Ratsche steht bei 16 %,
  // also mit Luft unter dem bereits akzeptierten Wert, aber eng genug, dass eine Charge, die
  // Vorlagen verwässert, rot wird.
  it("bleibt im Mittel unter der ausgelieferten Schwesterschicht", () => {
    const grams = (t: string) => {
      const w = t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
      const s = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(" "));
      return s;
    };
    let sum = 0, n = 0;
    for (const view of SV_CITY_VIEWS) {
      const g = SV_CITY_SLUGS.map((s) => grams(svCityCopy(view, "sv", place(s)) ?? ""));
      for (let i = 0; i < g.length; i++) {
        for (let j = i + 1; j < g.length; j++) {
          let inter = 0;
          for (const x of g[i]) if (g[j].has(x)) inter++;
          sum += inter / Math.max(1, Math.min(g[i].size, g[j].size));
          n++;
        }
      }
    }
    const mittel = sum / n;
    expect(mittel).toBeLessThan(0.16);
  });
});

// ── DAS PORTRÄT DER HAUPTSEITE WIRD AM META-SCHNITT GEPRÜFT, NICHT AM ABSATZ ───────────────
//
// Das ist der Kern dieser Gruppe. `composeMetaDesc` kappt den Lead an einer Klauselgrenze
// innerhalb eines weichen Budgets und haengt dann die geteilte Vorlage an — ein Absatz, der
// sich vollstaendig gelesen tadellos liest, kann in der SERP als Apposition hinter dem
// Ortsnamen enden. Genau das ist in der Portraet-Durchsicht dreimal passiert, und keiner der
// Waechter ueber den ABSATZ hat es gesehen. Also wird hier das geprueft, was der Leser sieht.
describe("sv-city-copy: der Meta-Schnitt des Hauptseiten-Porträts", () => {
  const PROBEN = [
    ["gothenburg", "Göteborg"],
    ["molndal", "Mölndal"],
    ["halmstad", "Halmstad"],
    ["lulea", "Luleå"],
    ["sodermalm", "Södermalm"],
    ["upplands-vasby", "Upplands Väsby"],
    ["ostersund", "Östersund"],
    ["trollhattan", "Trollhättan"],
  ] as const;

  it("bricht nie an einer Praeposition, einem Komma oder einem blanken Verb ab", () => {
    const schlimm: string[] = [];
    for (const [slug, name] of PROBEN) {
      const lead = svCityCopy("weather", "sv", { countryCode: "SE", name, slug })!;
      const composed = composeMetaDesc(lead, seoDict("sv").metaDesc(name, "Sverige"));
      const kept = composed.split(" — ")[0];
      if (/(,|\bligger|\boch|\bmed|\bvid|\bpå|\bdär|\bmellan|\bfrån|\bi)\s*$/.test(kept)) {
        schlimm.push(`${slug}: …${kept.slice(-45)}`);
      }
      // Und ein Lead, der nur aus dem Ortsnamen und einem Hilfsverb besteht, ist kein Lead.
      if (kept.length < 40) schlimm.push(`${slug}: zu kurz (${kept.length}) „${kept}"`);
    }
    expect(schlimm).toEqual([]);
  });

  // DAS LÄN MUSS DEN SCHNITT UEBERLEBEN. Die zweite Vorlagenform trug es anfangs am ENDE, und
  // damit fiel es bei 26 von 75 Orten weg — der Absatz hatte es, die SERP nicht. Gemessen,
  // umgebaut, und hier festgehalten: es steht jetzt ohne Komma direkt hinter dem Ortsnamen,
  // denn ein Komma dort waere selbst eine Klauselgrenze, an der geschnitten werden kann.
  it("traegt das Län noch nach dem Schnitt", () => {
    const ohne: string[] = [];
    for (const [slug, name] of PROBEN) {
      const lead = svCityCopy("weather", "sv", { countryCode: "SE", name, slug })!;
      const kept = composeMetaDesc(lead, seoDict("sv").metaDesc(name, "Sverige")).split(" — ")[0];
      if (!/ län\b/.test(kept)) ohne.push(`${slug}: ${kept}`);
    }
    expect(ohne).toEqual([]);
  });

  // GEGENPROBE, und sie ist hier besonders noetig: die beiden Pruefungen oben lesen das, was
  // `composeMetaDesc` zurueckgibt, und wenn diese Funktion sich anders verhielte als
  // angenommen — etwa gar nicht schnitte —, waeren beide gruen, ohne irgendetwas zu pruefen.
  // Also wird an einem Lead gemessen, der absichtlich die alte, verworfene Bauart hat: Län am
  // ENDE und eine lange Vorderklausel. Er MUSS durchfallen.
  // Der Lead wird aus den ECHTEN Fakten in der VERWORFENEN Bauart zusammengesetzt, nicht aus
  // einem erfundenen Satz. Ein erfundener war der erste Versuch, und er ging gruen durch: eine
  // andere Satzlaenge ergibt eine andere Menge Klauselgrenzen und damit einen anderen Schnitt,
  // also bewies er nichts ueber die Bauart, die wirklich verworfen wurde.
  it("wuerde einen Lead mit dem Län am Ende fangen", () => {
    const schlimm: string[] = [];
    let geprueft = 0;
    for (const [slug, name] of PROBEN) {
      const f = SV_CITY_FACTS[slug];
      const alteBauart = `Vädret i ${name} formas av ett läge ${f.setting}, i ${f.lan}. ${f.signature[0].toUpperCase()}${f.signature.slice(1)}. ${f.second[0].toUpperCase()}${f.second.slice(1)}.`;
      const kept = composeMetaDesc(alteBauart, seoDict("sv").metaDesc(name, "Sverige")).split(" — ")[0];
      geprueft++;
      if (/ län\b/.test(kept)) schlimm.push(`${slug} behaelt das Län trotzdem`);
    }
    // Nicht JEDER Ort muss es verlieren — bei kurzen Ortsangaben ueberlebt es auch so. Aber die
    // Mehrheit muss, sonst misst diese Pruefung nichts.
    expect(geprueft).toBeGreaterThan(4);
    expect(schlimm.length).toBeLessThan(geprueft / 2);
  });

  // Das Porträt darf keine TEILMENGE einer Nebenansicht sein, sonst tragen zwei Seiten
  // desselben Ortes denselben Text. Es traegt `signature` UND `second`, jede Ansicht nur eine
  // von beiden — also kann keine Ansicht es ganz enthalten und es keine Ansicht.
  it("ist keine Teilmenge einer Nebenansicht", () => {
    const schlimm: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      const portraet = svCityCopy("weather", "sv", place(slug));
      if (!portraet) continue;
      for (const view of SV_CITY_VIEWS) {
        if (view === "weather") continue;
        const p = svCityCopy(view, "sv", place(slug));
        if (p && (p.includes(portraet) || portraet.includes(p))) schlimm.push(`${slug}/${view}`);
      }
    }
    expect(schlimm).toEqual([]);
  });
});

describe("sv-city-copy: die FAQ", () => {
  it("gibt zwei beantwortbare Fragen und erfindet keinen Monat", () => {
    const faq = svCityFaq("sv", place("lund"), "Lund");
    expect(faq).toHaveLength(2);
    expect(faq[0].q).toContain("län");
    expect(faq[0].a).toContain("Skåne län");
    expect(faq[1].q).toContain("helgen");
  });

  // KEINE ERFUNDENE REKORDMONATS-AUSSAGE. sv-city-facts hat mit Absicht keine Monatsfelder
  // (keine geprüfte SMHI-Quelle im Haus, und /sv/climate nennt den nassesten und trockensten
  // Monat bereits aus ERA5), also darf hier nirgends ein Monat als Rekord BEHAUPTET werden.
  //
  // Geprüft wird die BEHAUPTUNG und nicht der Monatsname. Die erste Fassung verbot jeden
  // Monatsnamen und meldete sofort Varberg, dessen Klausel „hösten dröjer kvar långt in i
  // november" sagt — eine beschreibende, nachprüfbare Aussage über den Herbst, kein
  // Rekordwert. Ein Verbot, das richtige Sätze verbietet, wird abgeschwächt statt befolgt;
  // also verbietet es jetzt das, was es meint.
  it("behauptet nirgends einen Rekordmonat", () => {
    const M = "januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december";
    const S = "varmaste|kallaste|blötaste|torraste|soligaste|regnigaste|snörikaste";
    // BEIDE RICHTUNGEN, und beide brauchen einen MONATSNAMEN. Ein Superlativ allein ist keine
    // Behauptung über einen Monat: die Klimavorlage sagt „skillnaden mellan den blötaste och
    // den torraste månaden är ofta mindre än man väntar sig", und das ist eine Aussage über
    // die SPANNE, die nichts über einen bestimmten Monat behauptet. Die erste Fassung verbot
    // den Superlativ für sich und meldete genau diesen richtigen Satz bei 24 Orten.
    // KEIN `\b`: die JavaScript-Wortgrenze ist ASCII, und zwischen einem Leerzeichen und dem
    // „ä" von „är" liegt deshalb KEINE — beide sind für `\b` Nicht-Wortzeichen, also greift
    // `\bär\b` nie. Die erste Fassung war damit grün, weil sie nichts prüfte; gefunden hat es
    // die Gegenprobe darunter, nicht der Lauf über den Korpus. Stattdessen Lookarounds auf
    // eine Unicode-Buchstabenklasse, und das Flag `u`, ohne das `\p{L}` nicht erlaubt ist.
    const monatDannSuperlativ = new RegExp(`(${M})(?![\\p{L}])[^.]{0,40}(?<![\\p{L}])(är|blir)(?![\\p{L}])[^.]{0,25}(${S})`, "iu");
    const superlativDannMonat = new RegExp(`(${S})\\s+(månaden|månad)[^.]{0,25}(?<![\\p{L}])(är|blir)(?![\\p{L}])[^.]{0,15}(${M})`, "iu");
    const schlimm: string[] = [];
    const pruef = (text: string, wo: string) => {
      if (monatDannSuperlativ.test(text) || superlativDannMonat.test(text)) schlimm.push(wo);
    };
    for (const slug of SV_CITY_SLUGS) {
      pruef(svCityFaq("sv", place(slug)).map((f) => f.a).join(" "), slug);
      for (const view of SV_CITY_VIEWS) pruef(svCityCopy(view, "sv", place(slug)) ?? "", `${slug}/${view}`);
    }
    expect(schlimm).toEqual([]);
  });

  // GEGENPROBE: die Regel muss eine echte Behauptung auch fangen, sonst ist sie grün, weil sie
  // nichts prüft. Beide Wortstellungen, die ein späterer Durchgang schreiben würde.
  it("würde eine erfundene Rekordmonats-Aussage fangen", () => {
    const M = "januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december";
    const S = "varmaste|kallaste|blötaste|torraste|soligaste|regnigaste|snörikaste";
    const a = new RegExp(`(${M})(?![\\p{L}])[^.]{0,40}(?<![\\p{L}])(är|blir)(?![\\p{L}])[^.]{0,25}(${S})`, "iu");
    const b = new RegExp(`(${S})\\s+(månaden|månad)[^.]{0,25}(?<![\\p{L}])(är|blir)(?![\\p{L}])[^.]{0,15}(${M})`, "iu");
    expect(a.test("Juli är den varmaste månaden i Lund")).toBe(true);
    expect(b.test("Den blötaste månaden är oktober")).toBe(true);
    // Und der Satz, der stehen bleiben MUSS:
    expect(a.test("skillnaden mellan den blötaste och den torraste månaden är ofta mindre")).toBe(false);
    expect(b.test("skillnaden mellan den blötaste och den torraste månaden är ofta mindre")).toBe(false);
  });

  it("baut keine Kette aus drei „och“", () => {
    // Der Defekt beim ersten Durchgang: `signature` enthält selbst oft ein „och", und ein
    // angehängtes drittes ergab „…milda och höstarna långa, och det är också…".
    const schlimm: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      for (const f of svCityFaq("sv", place(slug))) {
        for (const satz of f.a.split(/(?<=[.!?])\s+/)) {
          if ((satz.match(/\boch\b/g) ?? []).length >= 3) schlimm.push(`${slug}: ${satz}`);
        }
      }
    }
    expect(schlimm).toEqual([]);
  });
});
