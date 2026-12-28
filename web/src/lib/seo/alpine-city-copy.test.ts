import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { localizedCity } from "@/lib/place-i18n";
import {
  alpineCityCopy, alpineCityTitle, alpineVariantTitle, alpineViewTitle, alpineVerticalLead,
  alpineFakten, ALPINE_VIEWS, ALPINE_VORLAGEN, ALPINE_KONTEXT_NAMEN, ALPINE_TITEL, ALPINE_LANGS,
  type AlpineView, type AlpineLang,
} from "./alpine-city-copy";
import { ALPINE_SPRACHEN, type AlpineLand, type AlpineStadtFakten } from "./alpine-city-types";
import { chStadtFakten } from "./ch-city-facts";
import { atStadtFakten } from "./at-city-facts";
import { liGemeindeFakten } from "./li-city-facts";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

// ── DIE BELEGTEN SLUGS ───────────────────────────────────────────────────────────────────────
//
// Jede dieser Zeichenketten ist am 08./09.10.2026 LIVE geprüft worden: Status 200, robots
// `index`, Canonical gleich dem angefragten Pfad, H1-Name passend zum Slug. Der Status allein
// genügt nicht — der Geocode-Rückfall liefert auch für einen erfundenen Slug eine 200er-Seite,
// und genau so sind in früheren Kampagnen vierzehn erfundene Slugs entstanden.
//
// Dieser Test hat deshalb eine Aufgabe, die kein Typprüfer übernehmen kann: er bindet die
// Faktentabellen an die gemessene Wirklichkeit. Ein Schlüssel, der hier nicht steht, ist
// entweder ein Tippfehler oder ein Ort, der gar nicht indexiert wird — in beiden Fällen Arbeit,
// die ins Leere geht.
const BELEGT: Record<AlpineLand, readonly string[]> = {
  AT: ["altach", "amstetten", "attnang-puchheim", "bad-gastein", "bad-hofgastein", "bad-radkersburg", "bad-voslau", "baden", "berndorf", "bischofshofen", "bludenz", "bregenz", "bruck-an-der-mur", "brunn-am-gebirge", "deutschlandsberg", "dornbirn", "ebreichsdorf", "eisenstadt", "feldbach", "feldkirch", "feldkirchen-in-karnten", "finkenstein-am-faaker-see", "furstenfeld", "ganserndorf", "gerasdorf-bei-wien", "gleisdorf", "gmund", "gotzis", "gratwein", "graz", "grieskirchen", "gross-enzersdorf", "guntramsdorf", "gussing", "hall-in-tirol", "hallein", "hard", "hartberg", "hermagor", "hohenems", "hollabrunn", "horn", "imst", "innsbruck", "ischgl", "jennersdorf", "judenburg", "kapfenberg", "kaprun", "kitzbuhel", "klagenfurt-am-worthersee", "klosterneuburg", "knittelfeld", "koflach", "korneuburg", "krems-an-der-donau", "kufstein", "landeck", "lauterach", "lech", "leibnitz", "leoben", "leonding", "lienz", "liezen", "lilienfeld", "linz", "lustenau", "marchtrenk", "matrei-in-osttirol", "mattersburg", "mayrhofen", "melk", "mistelbach", "mittersill", "modling", "murau", "nenzing", "neunkirchen", "neusiedl-am-see", "oberpullendorf", "oberwart", "perchtoldsdorf", "perg", "purkersdorf", "rankweil", "reutte", "ried-im-innkreis", "rum", "rust", "saalfelden-am-steinernen-meer", "salzburg", "sankt-andra", "sankt-johann-im-pongau", "sankt-johann-in-tirol", "sankt-polten", "sankt-veit-an-der-glan", "scharding", "scheibbs", "schladming", "schwanenstadt", "schwaz", "schwechat", "seefeld-in-tirol", "seekirchen-am-wallersee", "seiersberg", "solden", "spittal-an-der-drau", "steyr", "stockerau", "strasshof-an-der-nordbahn", "tamsweg", "telfs", "ternitz", "traiskirchen", "traun", "trofaiach", "tulln", "vienna", "villach", "vocklabruck", "voitsberg", "volkermarkt", "waidhofen-an-der-thaya", "waidhofen-an-der-ybbs", "weiz", "wels", "wiener-neudorf", "wiener-neustadt", "wolfsberg", "wolfurt", "worgl", "zell-am-see", "zwettl-an-der-rodl"],
  LI: ["balzers", "eschen", "gamprin", "mauren", "planken", "ruggell", "schaan", "schellenberg", "triesen", "triesenberg", "vaduz"],
  CH: ["aarau", "acquarossa", "affoltern-am-albis", "aigle", "altdorf", "appenzell", "arbon", "arlesheim", "arth", "baar", "bad-zurzach", "baden", "basel", "bellinzona", "bern", "biel-bienne", "bremgarten", "brig", "brugg", "bulach", "bulle", "cevio", "chur", "conthey", "delemont", "dielsdorf", "dietikon", "domat", "echallens", "ecublens", "einsiedeln", "emmen", "frauenfeld", "freiburg", "fribourg", "geneva", "gersau", "glarus", "herisau", "hinwil", "hochdorf", "horgen", "horw", "interlaken", "koniz", "kreuzlingen", "kriens", "kussnacht", "la-chaux-de-fonds", "lancy", "landquart", "langnau", "laufen", "laufenburg", "lausanne", "le-locle", "lenzburg", "leuk", "lichtensteig", "liestal", "locarno", "lucerne", "lugano", "luzern", "mannedorf", "meilen", "mendrisio", "monthey", "montreux", "morges", "moutier", "neuchatel", "neuenburg", "nyon", "olten", "opfikon", "ostermundigen", "payerne", "pfaffikon", "porrentruy", "rapperswil", "rapperswil-jona", "raron", "renens", "rheinfelden", "riehen", "romanshorn", "sankt-gallen", "sargans", "sarnen", "schaffhausen", "schupfheim", "schwyz", "sierre", "sissach", "sitten", "solothurn", "stans", "suhr", "sursee", "tafers", "thun", "tiefencastel", "unterkulm", "uster", "vernier", "vevey", "visp", "waldenburg", "weinfelden", "wetzikon", "wil", "willisau", "winterthur", "yverdon-les-bains", "zofingen", "zug", "zurich", "zurich-kreis-10", "zurich-kreis-11", "zurich-kreis-12", "zurich-kreis-2", "zurich-kreis-3", "zurich-kreis-4-aussersihl", "zurich-kreis-6", "zurich-kreis-7", "zurich-kreis-9"],
};

/** Zwei Schweizer DOPPELSEITEN: `luzern`/`lucerne` und `sankt-gallen`/`saint-gallen` sind beide
 *  `index` und beide selbstkanonisch — zwei Seiten derselben Stadt. Für die Duplikate wird
 *  bewusst KEIN eigener Text geschrieben; das würde das Problem vertiefen statt es zu lösen. */
const CH_DUPLIKATE = ["lucerne", "saint-gallen"];

const TABELLEN: Record<AlpineLand, Record<string, AlpineStadtFakten>> = {
  CH: chStadtFakten, AT: atStadtFakten, LI: liGemeindeFakten,
};

const ort = (land: AlpineLand, slug: string, name: string) => ({ countryCode: land, name, slug });

/** Ein lesbarer Name je Slug — der Slug mit Bindestrichen zu Leerzeichen reicht für den Test,
 *  weil die Schicht den Namen ohnehin über `localizedCity` auflöst. */
const nameVon = (slug: string) => slug.split("-").map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" ");

function alleAbsaetze() {
  const out: Array<{ land: AlpineLand; slug: string; lang: AlpineLang; view: AlpineView; text: string }> = [];
  for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
    for (const slug of Object.keys(TABELLEN[land])) {
      for (const lang of ALPINE_SPRACHEN[land]) {
        for (const view of ALPINE_VIEWS) {
          const text = alpineCityCopy(view, lang, ort(land, slug, nameVon(slug)));
          if (text) out.push({ land, slug, lang, view, text });
        }
      }
    }
  }
  return out;
}

describe("Alpenraum-Ortsschicht — das Tor", () => {
  it("öffnet Deutsch für alle drei Länder und Französisch NUR für die Schweiz", () => {
    expect(alpineCityCopy("tomorrow", "de", ort("CH", "zurich", "Zürich"))).toBeTruthy();
    expect(alpineCityCopy("tomorrow", "de", ort("AT", "vienna", "Wien"))).toBeTruthy();
    expect(alpineCityCopy("tomorrow", "de", ort("LI", "vaduz", "Vaduz"))).toBeTruthy();
    expect(alpineCityCopy("tomorrow", "fr", ort("CH", "zurich", "Zürich"))).toBeTruthy();
    // Eine französische Seite eines österreichischen Orts gibt es, aber ohne gemessene
    // Nachfrage vor Ort — für sie schreibt diese Schicht nichts.
    expect(alpineCityCopy("tomorrow", "fr", ort("AT", "vienna", "Wien"))).toBeUndefined();
    expect(alpineCityCopy("tomorrow", "fr", ort("LI", "vaduz", "Vaduz"))).toBeUndefined();
    for (const lang of ["en", "it", "es", "pt", "nl", "ja", "el"]) {
      expect(alpineCityCopy("tomorrow", lang, ort("CH", "zurich", "Zürich")), lang).toBeUndefined();
      expect(alpineCityCopy("tomorrow", lang, ort("AT", "vienna", "Wien")), lang).toBeUndefined();
    }
  });

  it("gibt einem gleichnamigen Ort im Nachbarland NIE den fremden Text", () => {
    // „Baden" gibt es in Niederösterreich UND im Aargau, beide mit eigener indexierbarer Seite.
    // Die Faktensuche liest deshalb Land UND Slug, nicht den Slug allein.
    const atBaden = alpineCityCopy("tomorrow", "de", ort("AT", "baden", "Baden"));
    const chBaden = alpineCityCopy("tomorrow", "de", ort("CH", "baden", "Baden"));
    expect(atBaden).toBeTruthy();
    expect(chBaden ?? "(noch kein Schweizer Eintrag)").not.toBe(atBaden);
    // Und ein Land ausserhalb der Schicht bekommt gar nichts.
    for (const cc of ["DE", "FR", "IT", "LU", undefined]) {
      expect(alpineCityCopy("tomorrow", "de", { countryCode: cc, name: "Baden", slug: "baden" }), String(cc)).toBeUndefined();
    }
  });

  it("verweigert dem verdeckten Zwilling und dem Ort ohne Fakten", () => {
    expect(alpineCityCopy("tomorrow", "de", { ...ort("AT", "vienna", "Wien"), shadowed: true })).toBeUndefined();
    expect(alpineCityCopy("tomorrow", "de", ort("AT", "gibt-es-nicht", "X"))).toBeUndefined();
    expect(alpineFakten("AT", undefined)).toBeUndefined();
    expect(alpineFakten(undefined, "vienna")).toBeUndefined();
  });
});

describe("Alpenraum-Ortsschicht — die Fakten", () => {
  it("führt nur Slugs, die live belegt sind", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const slug of Object.keys(TABELLEN[land])) {
        expect(BELEGT[land], `${land}/${slug} ist nicht live belegt`).toContain(slug);
      }
    }
  });

  it("schreibt für die beiden Schweizer Doppelseiten keinen eigenen Text", () => {
    for (const slug of CH_DUPLIKATE) {
      expect(Object.keys(chStadtFakten), slug).not.toContain(slug);
    }
  });

  it("hält Form und Mindestmass in jeder Sprache", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const [slug, f] of Object.entries(TABELLEN[land])) {
        expect(f.hoehe, `${land}/${slug}`).toBeGreaterThan(100);
        expect(f.hoehe, `${land}/${slug}`).toBeLessThan(1500);
        // Nur die Schweiz trägt ein Kürzel für die Klammer.
        if (land === "CH") expect(f.kt, slug).toMatch(/^[A-Z]{2}$/);
        else expect(f.kt, `${land}/${slug}`).toBe("");
        for (const lang of ALPINE_SPRACHEN[land]) {
          const s = (lang === "fr" ? f.fr : f.de)!;
          expect(s, `${land}/${slug}/${lang} fehlt`).toBeTruthy();
          expect(s.lage.length, `${land}/${slug}/${lang} lage zu knapp`).toBeGreaterThanOrEqual(25);
          expect(s.praegung.length, `${land}/${slug}/${lang}`).toBeGreaterThan(60);
          expect(s.zweitens.length, `${land}/${slug}/${lang}`).toBeGreaterThan(60);
          // Die Vorlage setzt den Punkt. Steht er hier auch, rendert jeder Absatz „..".
          expect(s.praegung.endsWith("."), `${land}/${slug}/${lang} praegung`).toBe(false);
          expect(s.zweitens.endsWith("."), `${land}/${slug}/${lang} zweitens`).toBe(false);
          // Die Region ist IMMER eine fertige Umstandsangabe, nie ein blosser Name.
          expect(s.regionIn, `${land}/${slug}/${lang}`).toMatch(lang === "fr" ? /^dans le canton / : /^(im|in|in der) /);
        }
      }
    }
  });

  it("nennt die Höhe nicht zweimal und den Ort nicht in seiner eigenen Lage", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const [slug, f] of Object.entries(TABELLEN[land])) {
        const h = String(f.hoehe);
        for (const lang of ALPINE_SPRACHEN[land]) {
          const s = (lang === "fr" ? f.fr : f.de)!;
          expect(s.praegung, `${land}/${slug}/${lang} nennt die Höhe zweimal`).not.toContain(h);
          expect(s.zweitens, `${land}/${slug}/${lang} nennt die Höhe zweimal`).not.toContain(h);
          // „Schellenberg liegt auf dem Schellenberg" — drei liechtensteinische Gemeinden
          // heissen wie ihr Geländemerkmal, und `lage` steht direkt hinter dem Namen.
          //
          // Der Fehler ist der ARTIKEL davor, nicht das Vorkommen des Namens. „Schellenberg
          // liegt auf dem Schellenberg" ist der Fall, den die Regel fangen soll — dort ist der
          // Ortsname der KOPF der Phrase. „Zürich liegt am Nordende des Zürichsees" und
          // „Zurich se trouve à la pointe nord du lac de Zurich" sind dagegen richtig: Kopf ist
          // der See, der Ortsname nur sein Beiname. Die erste Fassung dieser Regel prüfte auf
          // das blosse Vorkommen und meldete deshalb die französische Zeile Zürichs.
          const kern = slug.split("-")[0];
          if (kern.length >= 5) {
            const gefaltet = s.lage.toLowerCase()
              .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/[éèê]/g, "e");
            const kopf = new RegExp(`\\b(dem|den|der|das|die|dieses|le|la|les|au|aux)\\s+${kern}\\b`);
            expect(kopf.test(gefaltet), `${land}/${slug}/${lang}: lage macht den Ort zum Kopf der Phrase — "${s.lage}"`).toBe(false);
          }
        }
      }
    }
  });

  it("setzt Ort und Region nie gleich", () => {
    // `regionIn` steht im fertigen Absatz hinter dem Ortsnamen: „{name} liegt {lage}, {region}."
    // Heisst der Ort wie seine Region, kommt dabei „Wien liegt …, in Wien" heraus. In der
    // Schweiz betrifft das zehn der 35 Orte, in Österreich zwei — Wien und Salzburg sind Stadt
    // UND Bundesland. Gerettet wird der Satz durch das GATTUNGSWORT: „im Kanton Zürich", „im
    // Bundesland Wien", „im Land Salzburg". Ohne es ist der Satz eine Tautologie, und genau so
    // ist er in der ersten Fassung für Wien gerendert worden.
    const GLEICHNAMIG: Partial<Record<AlpineLand, string[]>> = {
      AT: ["vienna", "salzburg"],
      CH: ["zurich", "bern", "luzern", "zug", "fribourg", "schaffhausen", "neuchatel", "geneva",
        "basel", "sankt-gallen", "glarus", "appenzell", "schwyz", "solothurn"],
    };
    for (const [land, slugs] of Object.entries(GLEICHNAMIG) as [AlpineLand, string[]][]) {
      for (const slug of slugs) {
        const f = TABELLEN[land][slug];
        if (!f) continue; // noch nicht geschrieben — die Abdeckung prüft ein anderer Test
        for (const lang of ALPINE_SPRACHEN[land]) {
          const r = (lang === "fr" ? f.fr : f.de)!.regionIn;
          expect(r, `${land}/${slug}/${lang}: Region ohne Gattungswort — "${r}"`)
            .toMatch(/Kanton|Bundesland|\bLand\b|canton/);
        }
      }
    }
  });

  it("schreibt die Orthografie des jeweiligen Landes", () => {
    // Schweizer Hochdeutsch kennt kein ß, und Liechtenstein folgt der Schweizer Schreibung.
    for (const land of ["CH", "LI"] as const) {
      for (const [slug, f] of Object.entries(TABELLEN[land])) {
        for (const feld of [f.de.lage, f.de.praegung, f.de.zweitens, f.de.regionIn]) {
          expect(feld, `${land}/${slug}`).not.toMatch(/ß/);
        }
      }
    }
    // Und die GEMEINSAMEN Vorlagen dürfen gar kein ß-kritisches Wort tragen: derselbe Satz
    // erscheint in Wien und in Zürich, und es gibt keine Schreibung, die beides bedient.
    const kritisch = /ß|heisst|heisse[nr]?\b|\bheiss\b|Beifuss|ausgestossen|regelmässig|Massstab|anschliessend|\bgross\b/;
    for (const view of ALPINE_VIEWS) {
      for (const v of ALPINE_VORLAGEN.de[view]) expect(v, `de/${view}`).not.toMatch(kritisch);
    }
    for (const v of Object.values(ALPINE_TITEL.variante.de)) expect(v).not.toMatch(kritisch);
    for (const v of Object.values(ALPINE_TITEL.ansicht.de)) expect(v).not.toMatch(kritisch);
  });
});

describe("Alpenraum-Ortsschicht — die Absätze", () => {
  const absaetze = alleAbsaetze();

  it("rendert für jeden Ort, jede zugelassene Sprache und jede Ansicht", () => {
    const erwartet = (Object.keys(chStadtFakten).length * 2 + Object.keys(atStadtFakten).length +
      Object.keys(liGemeindeFakten).length) * ALPINE_VIEWS.length;
    expect(absaetze).toHaveLength(erwartet);
  });

  it("lässt keinen Platzhalter, keinen doppelten Punkt und keine Kleinschreibung nach dem Punkt", () => {
    for (const a of absaetze) {
      const wo = `${a.land}/${a.lang}/${a.slug}/${a.view}`;
      expect(a.text, wo).not.toMatch(/\{[A-Za-z]+\}/);
      expect(a.text, wo).not.toMatch(/\.\./);
      expect(a.text, wo).not.toMatch(/\s,/);
      expect(a.text, wo).not.toMatch(/\.\s+[a-zäöüéèàç]/);
    }
  });

  it("gibt zwei verschiedenen Orten nie denselben Absatz — auch über Landesgrenzen hinweg", () => {
    const gesehen = new Map<string, string>();
    for (const a of absaetze) {
      const schluessel = `${a.lang}|${a.view}|${a.text}`;
      const vorher = gesehen.get(schluessel);
      expect(vorher, `${a.land}/${a.slug} und ${vorher} teilen den Absatz auf ${a.lang}/${a.view}`).toBeUndefined();
      gesehen.set(schluessel, `${a.land}/${a.slug}`);
    }
  });

  it("reicht den Lead unter dem Namen durch, den city-vertical-* benutzt", () => {
    // `rain` ist die Zeile, auf die es ankommt: dieses Modul nennt die Regenradarseite so, die
    // Schicht nennt sie `nowcast`. In zwei anderen Sprachschichten ist genau das vergessen worden.
    for (const [land, slug] of [["CH", "zurich"], ["AT", "vienna"], ["LI", "vaduz"]] as const) {
      expect(alpineVerticalLead("rain", "de", ort(land, slug, nameVon(slug))), land).toBeTruthy();
      expect(alpineVerticalLead("rain", "de", ort(land, slug, nameVon(slug))))
        .toBe(alpineCityCopy("nowcast", "de", ort(land, slug, nameVon(slug))));
    }
    for (const k of Object.keys(ALPINE_KONTEXT_NAMEN)) {
      expect(alpineVerticalLead(k, "de", ort("AT", "vienna", "Wien")), k).toBeTruthy();
    }
    expect(alpineVerticalLead("gibt-es-nicht", "de", ort("AT", "vienna", "Wien"))).toBeUndefined();
  });
});

describe("Alpenraum-Ortsschicht — die Titel", () => {
  // Der Begriff, den der Titel in JEDER Stufe behalten muss — je Markt der gemessen stärkste.
  // In Österreich wiegt `morgen` (53,4) das Fünffache von `heute` (11,3) und `16 tage` (11,0);
  // dort darf die Leiter `16 Tage` opfern, `morgen` nie. In der Schweiz liegen `morgen` (56,5)
  // und `16 tage` (20,9) näher beieinander, und beide überleben.
  const STARK: Record<AlpineLand, Partial<Record<AlpineLang, string[]>>> = {
    CH: { de: ["morgen", "16 Tage"], fr: ["demain", "15 jours"] },
    AT: { de: ["morgen"] },
    LI: { de: ["Liechtenstein"] },
  };

  it("hält bei JEDEM Ort die Breite UND behält den stärksten Begriff", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const slug of Object.keys(TABELLEN[land])) {
        for (const lang of ALPINE_SPRACHEN[land]) {
          const roh = alpineCityTitle(nameVon(slug), lang, ort(land, slug, nameVon(slug)));
          expect(roh, `${land}/${lang}/${slug}`).toBeTruthy();
          const fertig = clampTitle(roh!);
          expect(titleWidth(fertig), `${land}/${lang}/${slug} zu breit: ${fertig}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
          for (const b of STARK[land][lang]!) {
            expect(fertig, `${land}/${lang}/${slug} verliert «${b}»`).toContain(b);
          }
        }
      }
    }
  });

  it("setzt die Klammer nur in der Schweiz und den Landesnamen nur in Liechtenstein", () => {
    expect(alpineCityTitle("Zürich", "de", ort("CH", "zurich", "Zürich"))).toContain("(ZH)");
    expect(alpineCityTitle("Wien", "de", ort("AT", "vienna", "Wien"))).not.toMatch(/\(/);
    expect(alpineCityTitle("Vaduz", "de", ort("LI", "vaduz", "Vaduz"))).toContain("Liechtenstein");
  });

  // Die ZEITVARIANTEN dürfen hier weiter selbst kappen, und das ist kein Versehen: ihr Aufrufer
  // klammert die ganze Kette in einem Zug (`app/(intl)/[lang]/weather/[...slug]/page.tsx`,
  // Zeilen 181 und 286), also ist `clampTitle(t)` genau das, was die Seite ausliefert. Für die
  // NEBENANSICHTEN galt dasselbe Muster und war falsch — sie haben diesen Aufrufer nicht. Ihr
  // Wächter steht darum eine Ebene tiefer und ruft die Funktion so, wie die Route sie ruft.
  it("hält die Breite auch bei den Zeitvarianten", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const slug of Object.keys(TABELLEN[land])) {
        for (const lang of ALPINE_SPRACHEN[land]) {
          for (const v of Object.keys(ALPINE_TITEL.variante[lang]!)) {
            const t = alpineVariantTitle(v, nameVon(slug), lang, ort(land, slug, nameVon(slug)));
            expect(titleWidth(clampTitle(t!)), `${land}/${lang}/${slug}/${v}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
          }
        }
      }
    }
  });

  it("verspricht auf /14-days nicht sechzehn Tage", () => {
    expect(ALPINE_TITEL.variante.de!["14-days"]).toContain("14 Tage");
    expect(ALPINE_TITEL.variante.de!["14-days"]).not.toContain("16 Tage");
    expect(ALPINE_TITEL.variante.fr!["14-days"]).toContain("14 jours");
  });

  it("trägt weder AQI noch den französischen Staatsindex ATMO", () => {
    expect(ALPINE_TITEL.ansicht.de!.air).not.toMatch(/AQI/i);
    expect(ALPINE_TITEL.ansicht.fr!.air).not.toMatch(/ATMO|AQI/i);
    expect(ALPINE_TITEL.ansicht.de!.climate).toContain("Klimatabelle");
  });

  it("löst die französische Elision auf — im Titel UND im Fliesstext", () => {
    const t = alpineViewTitle("climate", "Yverdon-les-Bains", "fr", ort("CH", "yverdon-les-bains", "Yverdon-les-Bains"))!;
    expect(t).toContain("d'Yverdon");
    // Der Fliesstext lief anfangs NICHT über frInterpolate, und die Leseprobe zeigte
    // „Le climat de Aarau". Acht Schweizer Ortsnamen beginnen mit einem Vokal.
    for (const [slug, name] of [["aarau", "Aarau"], ["olten", "Olten"], ["arbon", "Arbon"],
      ["appenzell", "Appenzell"], ["altdorf", "Altdorf"], ["einsiedeln", "Einsiedeln"],
      ["interlaken", "Interlaken"], ["opfikon", "Opfikon"]] as const) {
      for (const view of ALPINE_VIEWS) {
        const text = alpineCityCopy(view, "fr", ort("CH", slug, name));
        if (!text) continue;
        // Nur `de` elidiert. „à Aarau" ist richtig und darf stehen bleiben.
        expect(text, `CH/fr/${slug}/${view}`).not.toContain(`de ${name}`);
      }
    }
  });

  it("gilt nur für die drei Länder", () => {
    expect(alpineCityTitle("Baden", "de", { countryCode: "DE", name: "Baden", slug: "baden" })).toBeUndefined();
    expect(alpineViewTitle("uv", "Baden", "de", { countryCode: "DE", name: "Baden", slug: "baden" })).toBeUndefined();
  });
});

/** Für den Fall, dass `ALPINE_LANGS` je einen Wert verliert oder gewinnt. */
describe("Alpenraum-Ortsschicht — die Sprachliste", () => {
  it("kennt genau Deutsch und Französisch", () => {
    expect([...ALPINE_LANGS]).toEqual(["de", "fr"]);
    expect(ALPINE_SPRACHEN.CH).toEqual(["de", "fr"]);
    expect(ALPINE_SPRACHEN.AT).toEqual(["de"]);
    expect(ALPINE_SPRACHEN.LI).toEqual(["de"]);
  });
});

// ── DER WAECHTER DER NEBENANSICHTS-TITEL, UEBER DIE GANZE TABELLE ───────────────────────────
//
// Bis zum 09.10.2026 ging dieser Zweig durch GAR KEINEN Deckel: die Routen schreiben
// `alpineViewTitle(…) ?? … ?? ps(…)`, und nur der `ps()`-Zweig geht durch `maybeClampTitle`.
// Der alte Waechter kappte deshalb SELBST (`clampTitle(alpineViewTitle(…))`) und pruefte damit,
// was clampTitle tut — nicht, was die Seite ausliefert. Zwei Nachbarschichten standen aus genau
// demselben Grund jahrelang gruen: der italienische Waechter las „Roma" (vier Buchstaben), der
// griechische verglich die Laenge mit 130, wo das Budget 49 ist.
//
// Drei Zusagen, alle drei Nullen:
//   (a) kein Titel ueber dem Rumpfbudget von 49 Einheiten,
//   (b) keiner ohne seinen Ortsnamen — sonst teilen sich zwei Orte einen Titel,
//   (c) keiner ohne das Kopfwort, also das gemessene Produktwort der Ansicht.
// Dazu eine Ratsche auf den ganz wegfallenden Schwanz, mit den Zahlen der Messung vom
// 09.10.2026. Sie duerfen sinken, nie steigen.
describe("Alpenraum-Ortsschicht — die Nebenansichts-Titel", () => {
  /** Der Name, den der Ortsspeicher schreibt — nicht der title-gecaste Slug. Nur die Breite des
   *  AUSGELIEFERTEN Namens entscheidet, wo der Deckel schneidet, und der Speicher fuehrt
   *  Exonyme (er schreibt „Biel/Bienne", nicht „Biel Bienne"). */
  const SPEICHER: Record<AlpineLand, Record<string, string>> = { CH: {}, AT: {}, LI: {} };
  for (const c of OUTLOOK_CITIES) {
    if (c.countryCode === "CH" || c.countryCode === "AT" || c.countryCode === "LI") {
      SPEICHER[c.countryCode as AlpineLand][slugify(c.name)] = c.name;
    }
  }
  const etikett = (land: AlpineLand, slug: string, lang: AlpineLang) =>
    localizedCity(SPEICHER[land][slug] ?? nameVon(slug), lang, land);

  /** Das gemessene Produktwort je Ansicht — es steht im KOPF und muss ueberall ueberleben. */
  const KOPFWORT: Record<AlpineLang, Record<string, string>> = {
    de: {
      rain: "Regenradar", uv: "UV-Index", climate: "Klimatabelle",
      pollen: "Pollenflug", air: "Luftqualität",
    },
    fr: {
      rain: "Radar de pluie", uv: "Indice UV", climate: "Climat",
      pollen: "Pollens", air: "Qualité de l'air",
    },
  };

  /**
   * Wie oft der Schwanz ganz wegfiel. Darf sinken, nicht steigen.
   *
   * ── NEU GEMESSEN 09.10.2026 ABENDS, weil der KORPUS gewachsen ist ─────────────────────────
   *
   * Die erste Messung lief über 81 österreichische Orte. Die Enumeration der Bezirkshauptstädte
   * (Wikidata plus Live-Sonde über 428 Slug-Varianten) hat 53 weitere gefunden, also 134. Eine
   * Ratsche, die ABSOLUTE Vorkommen zählt, steigt bei so einem Zuwachs mechanisch mit — und
   * „Hochsetzen ist von Abschwächen nicht zu unterscheiden“, solange niemand nachweist, welche
   * der beiden Ursachen vorliegt.
   *
   * Der Nachweis ist hier geführt, Ort für Ort. Jede Erhöhung geht ausschließlich auf NEU
   * hinzugekommene Langnamen zurück; kein vorher gemessener Ort ist zurückgefallen:
   *
   *     climate  2 → 5    die zwei alten bleiben, dazu finkenstein-am-faaker-see,
   *                       seekirchen-am-wallersee, strasshof-an-der-nordbahn
   *     pollen   2 → 4    die zwei alten bleiben, dazu finkenstein, strasshof
   *     air      6 → 12   die sechs alten bleiben, dazu finkenstein, sankt-johann-im-pongau,
   *                       seekirchen, strasshof, waidhofen-an-der-thaya, waidhofen-an-der-ybbs
   *
   * GESUNKEN ist dagegen der UV-Titel, und zwar nicht von selbst: `UV-Index {city} heute –
   * 7-Tage-Vorhersage` verlor den Schwanz bei 26 der 134 Orte. Die Vorlage heisst jetzt
   * `… – 7 Tage`, und damit sind es NOCH EINER. Der Horizontbegriff überlebt dadurch bei 25
   * Orten mehr als vorher — die Kürzung ist also keine Beschwichtigung des Wächters, sondern
   * genau die Verbesserung, auf die er gezeigt hat.
   *
   * DASSELBE AUF DER FRANZÖSISCHEN SEITE: `Radar de pluie {city} – les 2 prochaines heures`
   * verlor den Schwanz bei 38 der 115 Schweizer Orte. Die Vorlage heisst jetzt
   * `… – les 2 heures à venir`, und damit sind es SIEBEN — weniger als die 17, die bei nur 70
   * Orten gemessen waren. Auch hier ist die Kürzung die Verbesserung, nicht die Beschwichtigung.
   *
   * Die Zahlen unten sind die Ist-Werte vom 09.10.2026 abends, über 115 Schweizer, 134
   * österreichische und 11 liechtensteinische Orte. Sie sind FESTGEZOGEN, nicht gerundet: eine
   * Ratsche, die über dem Ist steht, prüft nichts.
   *
   * Die Rate zur Einordnung, falls der Korpus wieder wächst: climate 3,7 %, pollen 3,0 %,
   * air 9,0 % der 134 österreichischen Orte.
   */
  const OHNE_SCHWANZ: Record<string, Record<string, number>> = {
    "CH/de": { rain: 0, uv: 0, climate: 0, pollen: 0, air: 0 },
    "CH/fr": { rain: 7, uv: 0, climate: 0, pollen: 0, air: 4 },
    "AT/de": { rain: 0, uv: 1, climate: 5, pollen: 4, air: 12 },
    "LI/de": { rain: 0, uv: 0, climate: 0, pollen: 0, air: 0 },
  };

  it("haelt bei JEDEM Ort der drei Tabellen Budget, Ortsnamen und Kopfwort", () => {
    const ueber: string[] = [];
    const ohneName: string[] = [];
    const ohneKopfwort: string[] = [];
    let gesehen = 0;
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const lang of ALPINE_SPRACHEN[land]) {
        for (const v of Object.keys(ALPINE_TITEL.ansicht[lang]!)) {
          let ohneSchwanz = 0;
          for (const slug of Object.keys(TABELLEN[land])) {
            const name = etikett(land, slug, lang);
            const t = alpineViewTitle(v, name, lang, ort(land, slug, name));
            expect(t, `${land}/${lang}/${slug}/${v}: keine Vorlage`).toBeTruthy();
            gesehen++;
            const wo = `${land}/${lang}/${slug}/${v}`;
            if (titleWidth(t!) > TITLE_BODY_BUDGET) ueber.push(`${wo}: ${titleWidth(t!)} – „${t}"`);
            // Der Name darf KONTRAHIERT erscheinen. „Climat de Le Locle" ist falsches
            // Französisch; `frInterpolate` macht daraus richtig „Climat du Locle", und damit
            // steht der Artikel nicht mehr beim Namen. Eine Prüfung auf die wörtliche
            // Zeichenkette hielte genau die KORREKTE Form für einen Fehler — denselben Fall
            // beschreibt [[franzoesische-praeposition-frisst-den-artikel-im-keep]] für „à Le
            // Kram" → „au Kram". Geprüft wird deshalb der Namensrumpf ohne führenden Artikel.
            const rumpf = lang === "fr" ? name.replace(/^(Le|La|Les|L')\s*/, "") : name;
            if (!t!.includes(name) && !t!.includes(rumpf)) ohneName.push(`${wo}: „${t}"`);
            if (!t!.includes(KOPFWORT[lang][v])) ohneKopfwort.push(`${wo}: „${t}"`);
            // Kein Trennzeichen mehr im Ergebnis heisst: der Schwanz ist ganz weg.
            if (!t!.includes(" – ")) ohneSchwanz++;
          }
          const erwartet = OHNE_SCHWANZ[`${land}/${lang}`][v];
          expect(erwartet, `${land}/${lang}/${v}: keine gemessene Zahl in OHNE_SCHWANZ`).toBeDefined();
          expect(
            ohneSchwanz,
            `${land}/${lang}/${v}: der Schwanz faellt bei ${ohneSchwanz} Orten ganz weg (gemessen waren ${erwartet})`,
          ).toBeLessThanOrEqual(erwartet);
        }
      }
    }
    expect(gesehen, "die Sonde sah zu wenige Titel").toBeGreaterThan(600);
    expect(ueber.slice(0, 8).join(" | "), `${ueber.length} Titel ueber dem Budget`).toBe("");
    expect(ohneName.slice(0, 8).join(" | "), `${ohneName.length} Titel ohne Ortsnamen`).toBe("");
    expect(ohneKopfwort.slice(0, 8).join(" | "), `${ohneKopfwort.length} Titel ohne Kopfwort`).toBe("");
  });

  // ── UND DER TEST, DER UEBER DIE TABELLE HINAUSREICHT ─────────────────────────────────────
  //
  // Nachgeprueft am 09.10.2026, indem `clampTitle` in `alpineViewTitle` einmal entfernt wurde:
  // der Waechter oben wird dann rot und nennt **176 Titel ueber dem Budget** (der engste war
  // „CH/de/rapperswil-jona/rain" mit 50). Der Deckel ist hier also keine Versicherung, sondern
  // Reparaturwerkzeug im Alltagsbetrieb — und das ist auch die Korrektur einer Zahl, die die
  // Messung zunaechst anders aussehen liess: die Sonde kappte selbst, bevor sie zaehlte, und
  // meldete darum „0 ueber Budget". Was sie wirklich gemessen hatte, war das Ergebnis NACH dem
  // Deckel, nicht die Vorlage davor.
  //
  // Dieser Test fuegt dem die Breite hinzu, die in der Tabelle noch nicht vorkommt: ein Name
  // breiter als jeder echte muss trotzdem im Budget UND mit seinem Namen zurueckkommen. Er ist
  // ohne den Deckel ebenfalls rot (66 Einheiten bei `rain`).
  //
  // DIE BREITE IST BEWUSST GEWAEHLT UND NICHT MAXIMAL. „Sankt Wolfgang im Salzkammergut" ist
  // 31 Einheiten — zwei mehr als der breiteste echte Name („Saalfelden am Steinernen Meer", 29)
  // und damit jenseits der Tabelle, aber noch im Bereich, den der Deckel retten KANN. Ein noch
  // breiterer Name beweist naemlich nichts: `clampTitle` gibt auf, sobald das Kopfwort plus der
  // Ortsname allein das Budget sprengt (`trimTailKeeping`: „cannot win; leave it to Google"),
  // und liefert die Zeichenkette absichtlich ungeschnitten zurueck. Ein Test mit 45 Einheiten
  // misst also die Kapitulationsregel und nicht die Verdrahtung — er war die erste Fassung
  // dieses Tests und meldete rot, obwohl der Deckel korrekt arbeitete.
  it("kappt auch einen Namen, der breiter ist als jeder in der Tabelle", () => {
    const lang = "de" as const;
    const name = "Sankt Wolfgang im Salzkammergut";
    const breitesterEchte = Object.keys(TABELLEN.AT)
      .map((slug) => etikett("AT", slug, lang))
      .reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    expect(titleWidth(name), "der Probename ist nicht breiter als die Tabelle")
      .toBeGreaterThan(titleWidth(breitesterEchte));
    for (const v of Object.keys(ALPINE_TITEL.ansicht[lang]!)) {
      // Ein echter Slug der Tabelle (das Tor verlangt einen Treffer), mit dem erfundenen,
      // absichtlich zu breiten Anzeigenamen davor.
      const t = alpineViewTitle(v, name, lang, ort("AT", "amstetten", name));
      expect(t, `${v}: keine Vorlage`).toBeTruthy();
      expect(titleWidth(t!), `${v} ungekappt: „${t}" (${titleWidth(t!)})`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(t!, `${v} verliert den Ortsnamen: „${t}"`).toContain(name);
    }
  });

  // Die Gegenprobe: eine Vorlage OHNE Trennzeichen gibt dem Deckel keinen Schnittpunkt und kommt
  // ungeschnitten zurueck. Und der KOPF muss fuer den breitesten Namen SEINER Tabelle passen,
  // sonst verliert ein Ort nicht den Schwanz, sondern seinen eigenen Namen. Der engste Fall ist
  // `de/air` in Oesterreich: 48 von 49 Einheiten bei „Saalfelden am Steinernen Meer".
  it("traegt ein Trennzeichen, und der Kopf passt fuer den breitesten Namen der Tabelle", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const lang of ALPINE_SPRACHEN[land]) {
        const breitester = Object.keys(TABELLEN[land])
          .map((slug) => etikett(land, slug, lang))
          .reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
        for (const [v, vorlage] of Object.entries(ALPINE_TITEL.ansicht[lang]!)) {
          expect(vorlage, `${land}/${lang}/${v}`).toContain(" – ");
          const kopf = vorlage.slice(0, vorlage.indexOf(" – ")).split("{city}").join(breitester);
          expect(
            titleWidth(kopf),
            `${land}/${lang}/${v}: Kopf ${titleWidth(kopf)} bei „${breitester}"`,
          ).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        }
      }
    }
  });

  // EIN TITEL, DEN KEINE ROUTE AUFRUFT, IST TOTER TEXT — und von aussen ist das nicht zu sehen:
  // die Funktion liefert brav eine Zeichenkette, die Waechter oben sind gruen, und die Seite
  // liefert weiter die gemeinsame Vorlage aus. Darum liest dieser Test die ROUTEN und nicht die
  // Tabelle. Dass es keine leere Sorge ist, zeigt die niederlaendische Nachbarschicht:
  // `city-vertical-context` nennt die Radarseite `rain`, jene Tabelle `nowcast`, und dort stand
  // genau diese Zeile zwischen „funktioniert" und „funktioniert ueberall ausser da".
  it("wird fuer jede Ansicht der Tabelle auch wirklich von einer Route aufgerufen", () => {
    // Pfade ab `src/`, denn NICHT jeder Titel haengt an einer Route: `climate` wird in der
    // KOMPONENTE gesetzt, und wer hier nur unter app/ sucht, haelt eine wirksame Verdrahtung
    // fuer eine fehlende.
    const ORT: Record<string, string> = {
      air: "app/(intl)/[lang]/air-quality/[...slug]/page.tsx",
      pollen: "app/(intl)/[lang]/pollen/[...slug]/page.tsx",
      rain: "app/(intl)/[lang]/rain-nowcast/[...slug]/page.tsx",
      uv: "app/(intl)/[lang]/uv-index/[...slug]/page.tsx",
      climate: "components/seo/ClimateCityView.tsx",
    };
    for (const lang of ALPINE_LANGS) {
      for (const v of Object.keys(ALPINE_TITEL.ansicht[lang]!)) {
        const wo = ORT[v];
        expect(wo, `${v}: kein Ort in dieser Liste`).toBeTruthy();
        const src = readFileSync(join(process.cwd(), "src", wo), "utf8");
        expect(
          src.includes(`alpineViewTitle("${v}"`),
          `${wo} ruft alpineViewTitle("${v}") nicht auf`,
        ).toBe(true);
      }
    }
  });
});
