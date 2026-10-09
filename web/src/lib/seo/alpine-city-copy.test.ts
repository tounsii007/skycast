import { describe, expect, it } from "vitest";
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
  AT: ["amstetten", "bad-hofgastein", "bad-voslau", "baden", "bludenz", "bregenz", "bruck-an-der-mur", "deutschlandsberg", "dornbirn", "eisenstadt", "feldbach", "feldkirch", "feldkirchen-in-karnten", "ganserndorf", "gmund", "graz", "gussing", "hall-in-tirol", "hallein", "hermagor", "hohenems", "hollabrunn", "horn", "imst", "innsbruck", "ischgl", "jennersdorf", "kapfenberg", "kitzbuhel", "klagenfurt-am-worthersee", "klosterneuburg", "knittelfeld", "korneuburg", "krems-an-der-donau", "kufstein", "landeck", "leibnitz", "leoben", "leonding", "lienz", "lilienfeld", "linz", "lustenau", "marchtrenk", "mattersburg", "mayrhofen", "melk", "modling", "neunkirchen", "neusiedl-am-see", "oberwart", "perchtoldsdorf", "ried-im-innkreis", "rust", "saalfelden-am-steinernen-meer", "salzburg", "sankt-johann-in-tirol", "sankt-polten", "sankt-veit-an-der-glan", "schladming", "schwaz", "schwechat", "seefeld-in-tirol", "solden", "spittal-an-der-drau", "steyr", "stockerau", "telfs", "ternitz", "traiskirchen", "traun", "vienna", "villach", "vocklabruck", "voitsberg", "volkermarkt", "wels", "wiener-neustadt", "wolfsberg", "worgl", "zell-am-see"],
  LI: ["balzers", "eschen", "gamprin", "mauren", "planken", "ruggell", "schaan", "schellenberg", "triesen", "triesenberg", "vaduz"],
  CH: ["aarau", "affoltern-am-albis", "altdorf", "appenzell", "arbon", "baar", "baden", "basel", "bellinzona", "bern", "biel-bienne", "brugg", "bulach", "bulle", "chur", "delemont", "dietikon", "einsiedeln", "emmen", "frauenfeld", "fribourg", "geneva", "glarus", "herisau", "hinwil", "horgen", "horw", "interlaken", "koniz", "kreuzlingen", "kriens", "la-chaux-de-fonds", "lancy", "lausanne", "liestal", "locarno", "lucerne", "lugano", "luzern", "meilen", "mendrisio", "monthey", "montreux", "morges", "neuchatel", "nyon", "olten", "opfikon", "rapperswil", "rapperswil-jona", "renens", "riehen", "sankt-gallen", "sarnen", "schaffhausen", "schwyz", "sierre", "sitten", "solothurn", "stans", "thun", "uster", "vernier", "vevey", "wetzikon", "wil", "winterthur", "yverdon-les-bains", "zofingen", "zug", "zurich"],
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

  it("hält die Breite auch bei den Zeitvarianten und den Nebenansichten", () => {
    for (const land of Object.keys(TABELLEN) as AlpineLand[]) {
      for (const slug of Object.keys(TABELLEN[land])) {
        for (const lang of ALPINE_SPRACHEN[land]) {
          for (const v of Object.keys(ALPINE_TITEL.variante[lang]!)) {
            const t = alpineVariantTitle(v, nameVon(slug), lang, ort(land, slug, nameVon(slug)));
            expect(titleWidth(clampTitle(t!)), `${land}/${lang}/${slug}/${v}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
          }
          for (const v of Object.keys(ALPINE_TITEL.ansicht[lang]!)) {
            const t = alpineViewTitle(v, nameVon(slug), lang, ort(land, slug, nameVon(slug)));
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
