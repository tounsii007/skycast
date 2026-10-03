// Der Faktenmotor der Sammel- und Ansichts-Hubs, gegen erfundene, aber realistische Werte.
//
// Warum als Test und nicht am Bildschirm geprueft: /best-weather/<land> und die Staedtelisten
// haengen am Java-Ortsspeicher. Steht der nicht (Entwicklungsrechner, Erstbau), rendern die
// Seiten ihre Rangliste gar nicht, und der Absatz ist dort nicht zu sehen — die Rechnung
// dahinter aber sehr wohl pruefbar.
import { describe, it, expect } from "vitest";
import { collectionFacts, composeCollectionProse, pickPhrasing } from "./collection-facts";
import { collectionTemplates } from "./collection-facts-locales";
import type { CurrentBrief } from "@/lib/open-meteo";

const brief = (temperature: number, over: Partial<CurrentBrief> = {}): CurrentBrief => ({
  temperature,
  apparentTemperature: temperature,
  weatherCode: 0,
  isDay: true,
  windSpeed: 8,
  humidity: 60,
  cloudCover: 20,
  uvIndexMax: 3,
  precipProbMax: 5,
  tempMax: temperature + 3,
  tempMin: temperature - 5,
  timezone: "Europe/Berlin",
  ...over,
});

const O = {
  sea: false,
  temp: (c: number) => `${Math.round(c)}°`,
  len: (m: number) => `${m} m`,
  wind: (k: number) => `${k} km/h`,
  num: (n: number) => String(n),
  pct: (n: number) => `${n} %`,
};

/** Eine Streuung ueber halb Europa, wie sie eine Landesliste wirklich hat. */
const SPREAD = [
  { name: "Oslo", lat: 59.91, lon: 10.75, brief: brief(9) },
  { name: "Berlin", lat: 52.52, lon: 13.4, brief: brief(17) },
  { name: "Rom", lat: 41.9, lon: 12.5, brief: brief(24, { uvIndexMax: 7 }) },
  { name: "Palermo", lat: 38.12, lon: 13.36, brief: brief(27, { windSpeed: 31 }) },
  { name: "Valletta", lat: 35.9, lon: 14.51, brief: brief(28, { precipProbMax: 80 }) },
];

describe("collectionFacts", () => {
  it("names both ends of the temperature spread, with their places", () => {
    const facts = collectionFacts(SPREAD, O);
    const spread = facts.find((f) => f.kind === "spread");
    expect(spread).toBeTruthy();
    expect(spread!.vars.warm).toBe("Valletta");
    expect(spread!.vars.cool).toBe("Oslo");
    expect(spread!.vars.delta).toBe("19°");
  });

  it("says nothing about a spread that is only noise", () => {
    const flat = SPREAD.map((e, i) => ({ ...e, brief: brief(20 + i * 0.4) }));
    const facts = collectionFacts(flat, O);
    expect(facts.some((f) => f.kind === "spread")).toBe(false);
    // Statt dessen der schwaechere, aber wahre Satz.
    expect(facts.some((f) => f.kind === "warmest")).toBe(true);
  });

  it("reports the one wet place in an otherwise dry list", () => {
    const wet = collectionFacts(SPREAD, O).find((f) => f.kind === "wetOne");
    expect(wet?.vars.name).toBe("Valletta");
    expect(wet?.vars.prob).toBe("80 %");
  });

  it("leads the SEA temperature where the page is about the sea", () => {
    const sea = SPREAD.map((e, i) => ({ ...e, seaTempC: 18 + i * 2 }));
    const facts = collectionFacts(sea, { ...O, sea: true });
    const s = facts.find((f) => f.kind === "seaSpread");
    expect(s, "die Seeseite fuehrt seaSpread, nicht spread").toBeTruthy();
    expect(facts.some((f) => f.kind === "spread")).toBe(false);
    expect(s!.vars.warm).toBe("Valletta");
  });

  it("keeps one sentence per family, so no paragraph says the same thing twice", () => {
    const dict = collectionTemplates("de");
    const facts = collectionFacts(SPREAD, O);
    const out = composeCollectionProse(dict, facts, "beach:country:italy", 3);
    expect(out.split(". ").length).toBeLessThanOrEqual(4);
    // Beide Temperatur-Saetze zugleich waeren eine Wiederholung.
    expect(out.includes("Am wärmsten") && out.includes("zerfällt")).toBe(false);
  });

  it("gives neighbouring pages DIFFERENT phrasings of the same fact", () => {
    const dict = collectionTemplates("de");
    const keys = ["beach:country:spain", "beach:country:greece", "beach:country:italy", "beach:country:croatia"];
    const forms = new Set(keys.map((k) => pickPhrasing(dict, "spanNS", k)));
    expect(forms.size, "vier Laender, aber nur eine Formulierung").toBeGreaterThan(1);
  });

  it("gives the SAME page the same phrasing on every call", () => {
    const dict = collectionTemplates("de");
    const a = pickPhrasing(dict, "spread", "beach:country:spain");
    const b = pickPhrasing(dict, "spread", "beach:country:spain");
    expect(a).toBe(b);
  });

  // Der Fehler, den das verhindert, stand auf der Entwicklungsfassung von /de/beach-weather:
  // „María la Gorda und Castara Bay markieren die beiden Enden dieser Seite – rund 1.170 km"
  // unter einer Liste von 2.405 Straenden rund um die Welt. Die Einstiegsseiten MESSEN zwoelf
  // gestreute Eintraege, LISTEN aber alle; Spanne und hoechster Punkt kosten keinen Abruf und
  // muessen deshalb ueber die volle Liste laufen.
  it("measures the span over the WHOLE page, not over the sampled entries", () => {
    const sample = [
      { name: "Nizza", lat: 43.7, lon: 7.27, brief: brief(24), elevationM: 10 },
      { name: "Palermo", lat: 38.12, lon: 13.36, brief: brief(27), elevationM: 20 },
    ];
    const all = [
      ...sample,
      { name: "Tromsø", lat: 69.65, lon: 18.96, elevationM: 5 },
      { name: "Kapstadt", lat: -33.92, lon: 18.42, elevationM: 1086 },
    ];
    const withAll = collectionFacts(sample, { ...O, geoAll: all });
    const span = withAll.find((f) => f.kind === "spanNS");
    expect(span?.vars.north, "Norden kommt aus der Stichprobe statt aus der Liste").toBe("Tromsø");
    expect(span?.vars.south).toBe("Kapstadt");
    expect(withAll.find((f) => f.kind === "highest")?.vars.name).toBe("Kapstadt");

    // Ohne `geoAll` bleibt alles wie zuvor: die Laenderseiten messen, was sie listen.
    const plain = collectionFacts(sample, O);
    expect(plain.find((f) => f.kind === "spanNS")?.vars.north).toBe("Nizza");
  });

  // Im Japanischen und Chinesischen traegt das „。" den Abstand schon; ein Leerzeichen dahinter
  // ist sichtbarer Fremdkoerper. Koreanisch dagegen setzt eines und muss es behalten.
  it("joins CJK sentences without a space, but keeps it for Korean", () => {
    const dict = collectionTemplates("de");
    const facts = collectionFacts(SPREAD, O);
    const tight = composeCollectionProse(dict, facts, "x", 3, "");
    const loose = composeCollectionProse(dict, facts, "x", 3);
    // Selbstprobe: ohne mehrere Saetze wuerde der Vergleich nichts pruefen.
    expect(loose, "zu wenige Fakten, der Vergleich traegt nichts").toContain(". ");
    expect(tight).not.toContain(". ");
    expect(loose.length - tight.length, "die Fuge ist nicht die einzige Differenz").toBeGreaterThan(0);
  });

  it("stays silent instead of inventing when there is nothing to measure", () => {
    const bare = [{ name: "A", lat: 10, lon: 10 }, { name: "B", lat: 10.1, lon: 10.1 }];
    expect(collectionFacts(bare, O)).toEqual([]);
    expect(composeCollectionProse(collectionTemplates("de"), [], "x", 3)).toBe("");
  });
});

describe("Spannensatz: die Differenz der ANGEZEIGTEN Zahlen", () => {
  // Befund vom 03.10.2026 auf /de/beach-weather/country/spain: „Menorca meldet 26°, Playa de
  // Rodas nur 16° – 11° Unterschied." Die Endpunkte werden einzeln auf ganze Grad gerundet
  // (fmtTemp), die Differenz kam aus den Rohwerten: 26,4 − 15,6 = 10,8 → 11. Der Leser rechnet
  // 26 − 16 = 10 und sieht einen Satz, der sich selbst widerspricht.
  const seaEntries = (a: number, b: number) => [
    { name: "Menorca", lat: 39.9, lon: 4.1, brief: null, seaTempC: a },
    { name: "Playa de Rodas", lat: 42.2, lon: -8.9, brief: null, seaTempC: b },
  ];

  it("rechnet aus den gerundeten Endpunkten, nicht aus den Messwerten", () => {
    const f = collectionFacts(seaEntries(26.4, 15.6), { ...O, sea: true });
    const spread = f.find((x) => x.kind === "seaSpread");
    expect(spread).toBeTruthy();
    expect(spread!.vars.warmT).toBe("26°");
    expect(spread!.vars.coolT).toBe("16°");
    expect(spread!.vars.delta).toBe("10°");
  });

  it("bleibt bei glatten Werten unveraendert", () => {
    const f = collectionFacts(seaEntries(34, 16), { ...O, sea: true });
    const spread = f.find((x) => x.kind === "seaSpread");
    expect(spread!.vars.delta).toBe("18°");
  });

  it("die drei Zahlen des Satzes gehen in JEDER Stichprobe auf", () => {
    const num = (s: string) => parseInt(String(s).replace(/[^\d-]/g, ""), 10);
    for (let i = 0; i < 200; i++) {
      const a = 5 + Math.random() * 25;
      const b = 5 + Math.random() * 25;
      const f = collectionFacts(seaEntries(Math.max(a, b), Math.min(a, b)), { ...O, sea: true });
      const spread = f.find((x) => x.kind === "seaSpread");
      if (!spread) continue; // unter der Schwelle — dann steht der Satz gar nicht da
      expect(num(spread.vars.warmT as string) - num(spread.vars.coolT as string)).toBe(num(spread.vars.delta as string));
    }
  });
});
