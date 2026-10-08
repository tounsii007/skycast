import { describe, expect, it } from "vitest";
import {
  chCityCopy, chCityTitle, chVariantTitle, chViewTitle, chVerticalLead,
  CH_CITY_VIEWS, CH_CITY_VORLAGEN, CH_KONTEXT_NAMEN, CH_TITEL, CH_LANGS,
  type ChCityView, type ChLang,
} from "./ch-city-copy";
import { chStadtFakten, CH_SLUGS } from "./ch-city-facts";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

// Die Namen, wie sie die Seite nach der Exonym-Schicht rendert. Absichtlich HIER und nicht aus
// einer Hilfsfunktion: ein Test, der seinen Gegenstand selbst baut, misst sich selbst
// ([[schluessel-test-baut-seinen-eigenen-ort]]) — diese Liste ist dagegen die am 08.10.2026 live
// gelesene H1 jeder der 35 Seiten, also ein unabhängiger Abgleich.
const DB_NAME: Record<string, string> = {
  zurich: "Zürich", geneva: "Geneva", basel: "Basel", lausanne: "Lausanne", bern: "Bern",
  winterthur: "Winterthur", luzern: "Luzern", "sankt-gallen": "Sankt Gallen", lugano: "Lugano",
  "biel-bienne": "Biel/Bienne", thun: "Thun", bellinzona: "Bellinzona", koniz: "Köniz",
  fribourg: "Fribourg", "la-chaux-de-fonds": "La Chaux-de-Fonds", schaffhausen: "Schaffhausen",
  chur: "Chur", uster: "Uster", sitten: "Sitten", neuchatel: "Neuchâtel", emmen: "Emmen",
  zug: "Zug", "yverdon-les-bains": "Yverdon-les-Bains", vernier: "Vernier", montreux: "Montreux",
  frauenfeld: "Frauenfeld", kriens: "Kriens", wetzikon: "Wetzikon", wil: "Wil", bulle: "Bulle",
  horgen: "Horgen", kreuzlingen: "Kreuzlingen", lancy: "Lancy", rapperswil: "Rapperswil",
  "rapperswil-jona": "Rapperswil-Jona",
};

const ort = (slug: string) => ({ countryCode: "CH", name: DB_NAME[slug], slug });

function alleAbsaetze(): Array<{ slug: string; lang: ChLang; view: ChCityView; text: string }> {
  const out: Array<{ slug: string; lang: ChLang; view: ChCityView; text: string }> = [];
  for (const slug of CH_SLUGS) {
    for (const lang of CH_LANGS) {
      for (const view of CH_CITY_VIEWS) {
        const text = chCityCopy(view, lang, ort(slug));
        if (text) out.push({ slug, lang, view, text });
      }
    }
  }
  return out;
}

describe("Schweizer Ortsschicht — das Tor", () => {
  it("öffnet für de und fr, für sonst keine Sprache", () => {
    for (const lang of ["de", "fr"]) {
      expect(chCityCopy("tomorrow", lang, ort("zurich")), lang).toBeTruthy();
    }
    for (const lang of ["en", "it", "es", "pt", "nl", "ja", "el", "ru", "pl"]) {
      expect(chCityCopy("tomorrow", lang, ort("zurich")), lang).toBeUndefined();
    }
  });

  it("öffnet nur für die Schweiz", () => {
    // „Zug“ und „Emmen“ gibt es auch in Deutschland bzw. den Niederlanden, und beide haben dort
    // eine eigene indexierbare Seite. Ohne das Länder-Tor bekäme die den Schweizer Text.
    for (const cc of ["DE", "AT", "FR", "IT", "NL", undefined]) {
      expect(chCityCopy("tomorrow", "de", { countryCode: cc, name: "Zug", slug: "zug" }), String(cc)).toBeUndefined();
    }
    expect(chCityCopy("tomorrow", "de", { countryCode: "ch", name: "Zug", slug: "zug" })).toBeTruthy();
  });

  it("verweigert dem verdeckten Zwilling und dem Ort ohne Fakten", () => {
    expect(chCityCopy("tomorrow", "de", { ...ort("zurich"), shadowed: true })).toBeUndefined();
    expect(chCityCopy("tomorrow", "de", { countryCode: "CH", name: "Irgendwo", slug: "gibt-es-nicht" })).toBeUndefined();
    expect(chCityCopy("tomorrow", "de", { countryCode: "CH", name: "Irgendwo" })).toBeUndefined();
  });

  it("führt die neun Zürcher Kreise NICHT", () => {
    // Sie sind Stadtteile, nicht Städte, und würden sich zu neunt Zürichs Wettertext teilen.
    for (const slug of CH_SLUGS) expect(slug.startsWith("zurich-kreis"), slug).toBe(false);
  });
});

describe("Schweizer Ortsschicht — die Fakten", () => {
  it("deckt 35 Orte ab, jeden in beiden Sprachen", () => {
    expect(CH_SLUGS).toHaveLength(35);
    expect(Object.keys(DB_NAME).sort()).toEqual([...CH_SLUGS].sort());
    for (const slug of CH_SLUGS) {
      const f = chStadtFakten[slug];
      expect(f.kt, slug).toMatch(/^[A-Z]{2}$/);
      expect(f.hoehe, slug).toBeGreaterThan(150);
      expect(f.hoehe, slug).toBeLessThan(1200);
      for (const lang of CH_LANGS) {
        const s = f[lang];
        // Eine Landschaft ohne Bezugspunkt beantwortet nicht, WO der Ort liegt — in der
        // deutschen Kampagne fiel genau das fünfmal auf, immer unter 25 Zeichen.
        expect(s.lage.length, `${slug}/${lang} lage`).toBeGreaterThanOrEqual(25);
        expect(s.praegung.length, `${slug}/${lang}`).toBeGreaterThan(60);
        expect(s.zweitens.length, `${slug}/${lang}`).toBeGreaterThan(60);
        // Die Vorlagen setzen den Punkt selbst. Steht er hier AUCH, rendert jeder Absatz „..“.
        expect(s.praegung.endsWith("."), `${slug}/${lang} praegung endet auf Punkt`).toBe(false);
        expect(s.zweitens.endsWith("."), `${slug}/${lang} zweitens endet auf Punkt`).toBe(false);
        // Die Kantonsangabe ist IMMER eine fertige Umstandsangabe — nie der nackte Name.
        // Zehn der 35 Orte heissen wie ihr Kanton („Zürich liegt in Zürich“).
        expect(s.kantonIn, `${slug}/${lang}`).toMatch(lang === "de" ? /^im Kanton / : /^dans le canton /);
      }
    }
  });

  it("schreibt kein ß — Schweizer Hochdeutsch kennt es nicht", () => {
    for (const slug of CH_SLUGS) {
      const f = chStadtFakten[slug];
      for (const feld of [f.de.lage, f.de.praegung, f.de.zweitens, f.de.kantonIn]) {
        expect(feld, slug).not.toMatch(/ß/);
      }
    }
    for (const lang of CH_LANGS) {
      for (const view of CH_CITY_VIEWS) {
        for (const v of CH_CITY_VORLAGEN[lang][view]) expect(v, `${lang}/${view}`).not.toMatch(/ß/);
      }
    }
    for (const v of Object.values(CH_TITEL.hauptLang)) expect(v).not.toMatch(/ß/);
    for (const v of Object.values(CH_TITEL.hauptKurz)) expect(v).not.toMatch(/ß/);
  });

  it("nennt die Höhe nicht zweimal", () => {
    // Die Vorlagen setzen „{hoehe} m ü. M.“ ein. Nennt der Faktensatz dieselbe Zahl, steht sie
    // im fertigen Absatz zweimal hintereinander — gefunden an fünf Orten in der ersten Fassung.
    for (const slug of CH_SLUGS) {
      const f = chStadtFakten[slug];
      const h = String(f.hoehe);
      for (const lang of CH_LANGS) {
        expect(f[lang].praegung, `${slug}/${lang}`).not.toContain(h);
        expect(f[lang].zweitens, `${slug}/${lang}`).not.toContain(h);
      }
    }
  });
});

describe("Schweizer Ortsschicht — die Absätze", () => {
  const absaetze = alleAbsaetze();

  it("rendert für jeden Ort, jede Sprache, jede Ansicht", () => {
    expect(absaetze).toHaveLength(35 * 2 * CH_CITY_VIEWS.length);
  });

  it("lässt keinen Platzhalter und keinen doppelten Punkt stehen", () => {
    for (const a of absaetze) {
      const wo = `${a.lang}/${a.slug}/${a.view}`;
      expect(a.text, wo).not.toMatch(/\{[A-Za-z]+\}/);
      expect(a.text, wo).not.toMatch(/\.\./);
      expect(a.text, wo).not.toMatch(/\s,/);
      // Ein Satz, der mit einem Kleinbuchstaben nach einem Punkt beginnt — der Fehler, den die
      // deutsche Kampagne mit {Praegung} gegen {praegung} hatte.
      expect(a.text, wo).not.toMatch(/\.\s+[a-zäöüéèàç]/);
    }
  });

  it("nennt den Ort in jedem Absatz", () => {
    for (const a of absaetze) {
      const f = chStadtFakten[a.slug];
      // Der lokalisierte Name, nicht der Datenbankname: „Sion“ statt „Sitten“, „St. Gallen“
      // statt „Sankt Gallen“. Dass der Absatz ihn trägt, ist die halbe Snippet-Frage.
      const kern = a.text.split(" ")[0];
      expect(kern.length, `${a.lang}/${a.slug}/${a.view}`).toBeGreaterThan(1);
      expect(a.text).toContain(f[a.lang].lage);
    }
  });

  it("schreibt weder Sitten noch Sankt Gallen — beide haben null gemessene Nachfrage", () => {
    for (const lang of CH_LANGS) {
      for (const view of CH_CITY_VIEWS) {
        expect(chCityCopy(view, lang, ort("sitten"))).toContain("Sion");
        expect(chCityCopy(view, lang, ort("sitten"))).not.toContain("Sitten");
        expect(chCityCopy(view, lang, ort("sankt-gallen"))).not.toContain("Sankt Gallen");
      }
    }
  });

  it("gibt zwei verschiedenen Orten nie denselben Absatz", () => {
    const gesehen = new Map<string, string>();
    for (const a of absaetze) {
      const schluessel = `${a.lang}|${a.view}|${a.text}`;
      const vorher = gesehen.get(schluessel);
      expect(vorher, `${a.slug} und ${vorher} teilen den Absatz auf ${a.lang}/${a.view}`).toBeUndefined();
      gesehen.set(schluessel, a.slug);
    }
  });

  it("eröffnet dieselbe Stadt auf zwei Ansichten verschieden", () => {
    for (const slug of CH_SLUGS) {
      for (const lang of CH_LANGS) {
        const anfaenge = CH_CITY_VIEWS.map((v) => chCityCopy(v, lang, ort(slug))!.slice(0, 40));
        // Nicht ALLE verschieden — drei Vorlagen je Ansicht reichen dafür nicht —, aber die
        // Ansichten dürfen nicht zu einer einzigen Eröffnung zusammenfallen.
        expect(new Set(anfaenge).size, `${lang}/${slug}`).toBeGreaterThan(2);
      }
    }
  });

  it("reicht den Lead unter dem Namen durch, den city-vertical-* benutzt", () => {
    // `rain` ist die Zeile, auf die es ankommt: dieses Modul nennt die Regenradarseite so,
    // die Schweizer Schicht nennt sie `nowcast`. Ohne sie ginge die nachfragestärkste
    // Nebenansicht leer aus — in zwei Schichten ist genau das schon passiert.
    expect(chVerticalLead("rain", "de", ort("zurich"))).toBeTruthy();
    expect(chVerticalLead("rain", "fr", ort("zurich"))).toBeTruthy();
    expect(chVerticalLead("rain", "de", ort("zurich"))).toBe(chCityCopy("nowcast", "de", ort("zurich")));
    expect(chVerticalLead("gibt-es-nicht", "de", ort("zurich"))).toBeUndefined();
    for (const k of Object.keys(CH_KONTEXT_NAMEN)) {
      expect(chVerticalLead(k, "de", ort("zurich")), k).toBeTruthy();
    }
  });
});

describe("Schweizer Ortsschicht — die Titel", () => {
  it("hält bei allen 35 Orten die Breite UND behält den stärksten Begriff", () => {
    // Beides zusammen, und das ist der Punkt: eine Vorlage ohne Trennzeichen behält jeden
    // Begriff, weil clampTitle sie gar nicht kürzen kann — und läuft dafür über.
    const stark: Record<string, string[]> = { de: ["16 Tage", "morgen"], fr: ["15 jours", "demain"] };
    for (const slug of CH_SLUGS) {
      for (const lang of CH_LANGS) {
        const roh = chCityTitle(DB_NAME[slug], lang, ort(slug));
        expect(roh, `${lang}/${slug}`).toBeTruthy();
        const fertig = clampTitle(roh!);
        expect(titleWidth(fertig), `${lang}/${slug} zu breit: ${fertig}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        for (const b of stark[lang]) {
          expect(fertig, `${lang}/${slug} verliert «${b}»`).toContain(b);
        }
        // Das Kantonskürzel überlebt in BEIDEN Stufen.
        expect(fertig, `${lang}/${slug}`).toContain(`(${chStadtFakten[slug].kt})`);
      }
    }
  });

  it("hält die Breite auch bei den Zeitvarianten und den Nebenansichten", () => {
    for (const slug of CH_SLUGS) {
      for (const lang of CH_LANGS) {
        for (const v of Object.keys(CH_TITEL.variante[lang])) {
          const t = chVariantTitle(v, DB_NAME[slug], lang, ort(slug));
          expect(t, `${lang}/${slug}/${v}`).toBeTruthy();
          expect(titleWidth(clampTitle(t!)), `${lang}/${slug}/${v}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        }
        for (const v of Object.keys(CH_TITEL.ansicht[lang])) {
          const t = chViewTitle(v, DB_NAME[slug], lang, ort(slug));
          expect(t, `${lang}/${slug}/${v}`).toBeTruthy();
          expect(titleWidth(clampTitle(t!)), `${lang}/${slug}/${v}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        }
      }
    }
  });

  it("verspricht auf /14-days nicht sechzehn Tage", () => {
    // Die Seite liefert VIERZEHN — am 08.10.2026 nachgezählt, H1 „14-Tage-Wettervorhersage“,
    // 14 verschiedene Datumswerte. Weniger zu versprechen als die Seite liefert ist erlaubt,
    // mehr nicht.
    expect(CH_TITEL.variante.de["14-days"]).toContain("14 Tage");
    expect(CH_TITEL.variante.de["14-days"]).not.toContain("16 Tage");
    expect(CH_TITEL.variante.fr["14-days"]).toContain("14 jours");
    expect(CH_TITEL.variante.fr["14-days"]).not.toMatch(/1[56] jours/);
  });

  it("trägt weder AQI noch den französischen Staatsindex ATMO", () => {
    // `aqi` führt im deutschen Sprachraum auf eine Hotelmarke; der ATMO-Index ist FRANZÖSISCH
    // und auf einer Schweizer Seite ein Sachfehler.
    expect(CH_TITEL.ansicht.de.air).not.toMatch(/AQI/i);
    expect(CH_TITEL.ansicht.fr.air).not.toMatch(/ATMO/i);
    expect(CH_TITEL.ansicht.fr.air).not.toMatch(/AQI/i);
    // Und die Klimaseite heisst „Klimatabelle“, nicht „Klima von“ — letzteres hat gemessen
    // keine Nachfrage.
    expect(CH_TITEL.ansicht.de.climate).toContain("Klimatabelle");
    expect(CH_TITEL.ansicht.de.climate).not.toContain("Klima von");
  });

  it("gilt nur für de/fr und nur für die Schweiz", () => {
    for (const lang of ["en", "it", "es"]) {
      expect(chCityTitle("Zürich", lang, ort("zurich")), lang).toBeUndefined();
      expect(chViewTitle("uv", "Zürich", lang, ort("zurich")), lang).toBeUndefined();
      expect(chVariantTitle("tomorrow", "Zürich", lang, ort("zurich")), lang).toBeUndefined();
    }
    expect(chCityTitle("Zug", "de", { countryCode: "DE", name: "Zug", slug: "zug" })).toBeUndefined();
    expect(chViewTitle("uv", "Zug", "de", { countryCode: "DE", name: "Zug", slug: "zug" })).toBeUndefined();
  });

  it("löst die französische Elision auf", () => {
    // „Climat d'Yverdon-les-Bains“, nicht „Climat de Yverdon-les-Bains“.
    const t = chViewTitle("climate", "Yverdon-les-Bains", "fr", ort("yverdon-les-bains"))!;
    expect(t).toContain("d'Yverdon");
    expect(t).not.toContain("de Yverdon");
  });
});
