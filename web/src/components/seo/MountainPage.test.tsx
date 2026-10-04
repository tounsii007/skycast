import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render a summit page with mocked upstream data. Added with the iteration that gave the
// altitude cross-section and the multi-day outlook a voice (v1.34.62). The cross-section is an
// <svg> carrying one aria-label with no number in it, and the outlook's bar HEIGHT measures snow
// while the number printed above it is the temperature — so what the columns actually showed lived
// only in the hover tooltip.
const getSummitCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/summit-cached", () => ({ getSummitCached }));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}),
  jsonLdScript: () => "{}",
}));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));

import { MountainPage } from "@/components/seo/MountainPage";

const D0 = Date.parse("2026-09-24T00:00:00Z");
const iso = (i: number) => new Date(D0 + i * 86_400_000).toISOString().slice(0, 10);

/** Mont Blanc-ish: a high summit with a real valley below it, so the cross-section renders.
 *
 *  Das Tor war `tier >= 2` und ein Talboden, der notfalls aus der Modellgitterzelle kam. Seit
 *  v1.36.65 ist es der KURATIERTE Talboden (`valleyM`) plus mehr als 600 m Relief — eine
 *  Gitterzelle dicht unter dem Gipfel ist kein Tal, und die Stufe heisst so. Die Vorlage traegt
 *  deshalb jetzt den echten Talboden von Chamonix. */
const mountain = {
  slug: "mont-blanc", name: "Mont Blanc", countryCode: "FR",
  lat: 45.83, lon: 6.86, summitM: 4808, valleyM: 1035, range: "Alps", tier: 3,
  blurb: "The highest summit in the Alps.",
} as never;

function summit(snowfall: number[]) {
  return {
    latitude: 45.83, longitude: 6.86, timezone: "Europe/Paris",
    gridElevationM: 2400, summitM: 4808,
    now: {
      summitTempC: -12, summitApparentC: -19, summitWindKmh: 34, summitGustKmh: 52, windDir: 270,
      valleyTempC: 8, freezingLevelM: 3100, snowLineM: 2800, snowDepthCm: 120,
      cloudCover: 40, humidity: 65, uvIndex: 3, visibilityM: 30_000, weatherCode: 2, isDay: true,
    },
    levels: [
      { altitudeM: 3000, tempC: -4, windKmh: 25, windDir: 260 },
      { altitudeM: 4000, tempC: -9, windKmh: 30, windDir: 265 },
      { altitudeM: 5000, tempC: -15, windKmh: 40, windDir: 270 },
    ],
    scoreHours: Array.from({ length: 36 }, (_, i) => ({
      time: new Date(D0 + i * 3_600_000).toISOString(),
      tempC: -10 + (i % 6), windKmh: 30, gustKmh: 45, precipMm: 0, snowfallCm: 0,
      cloudCover: 40, visibilityM: 30_000, freezingLevelM: 3100,
    })),
    days: snowfall.map((sn, i) => ({
      date: iso(i), tMaxC: -6 + i, tMinC: -14 + i,
      apparentMaxC: -12 + i, apparentMinC: -21 + i,
      precipSumMm: sn, precipProbMax: sn > 0 ? 80 : 10, snowfallCm: sn,
      weatherCode: sn > 0 ? 71 : 2, gustMaxKmh: 50 + i, uvMax: 3,
      sunrise: `${iso(i)}T07:20`, sunset: `${iso(i)}T19:10`,
    })),
    recentSnowfallCm: 18,
    moon: { illumination: 0.42, phaseIndex: 3, age: 10 },
  };
}

async function render(snowfall: number[], lang: "en" | "de" = "en") {
  getSummitCached.mockResolvedValue(summit(snowfall));
  return renderToStaticMarkup((await MountainPage({ mountain, lang })) as never);
}

const spoken = (html: string) => [...html.matchAll(/class="sr-only">([^<]*)</g)].map((m) => m[1]);

describe("MountainPage (SSR)", () => {
  it("speaks the altitude cross-section, which is otherwise a drawing with no numbers", async () => {
    const passages = spoken(await render([0, 12, 3, 0, 0, 0, 0]));
    const profile = passages.find((t) => t.includes("m,")) ?? "";
    // Seit v1.36.80 mit Tausendertrennung - die Seite druckte dieselbe Hoehe sonst in zwei
    // Schreibweisen (siehe "Zahlen: EINE Schreibweise je Zahl" unten).
    expect(profile).toContain("4,808");
    // The freezing level is the line the whole drawing is read against.
    expect(profile).toContain("3,100");
    expect(profile).toContain("°C");
  });

  it("speaks the outlook with both quantities the bars mix", async () => {
    const week = spoken(await render([0, 12, 3, 0, 0, 0, 0])).find((t) => t.includes("Snowfall")) ?? "";
    expect(week).toContain("°C");
    expect(week).toContain("Snowfall");
    // Only the days that actually get snow carry a snowfall clause.
    expect((week.match(/Snowfall/g) ?? []).length).toBe(2);
    // UND DIE BOEE. Sie steht in der Spalte als Chip, verschwindet auf dem Telefon aber mit
    // `col-extra` (v1.36.74) - ein Wert, den die Ansicht aus Platzgruenden versteckt, muss
    // woanders stehen, sonst ist er geloescht. Im Tooltip ist er seit v1.36.88, und hier im
    // Vorlesesatz, der auch ohne Zeigegeraet zu erreichen ist.
    expect(week).toContain("gusts");
    expect(week).toMatch(/gusts \d+ km\/h/);
  });

  it("totals the fresh snow — the number the bars cannot be added up by eye", async () => {
    const html = await render([0, 12, 3, 0, 0, 0, 0]);
    expect(html).toContain("Fresh snow");
    expect(html).toContain("15"); // 12 + 3 cm
  });

  it("names a standout snow day, but not an arbitrary one in an even week", async () => {
    // One day carrying most of the week's snow is a real answer…
    expect(await render([0, 12, 3, 0, 0, 0, 0])).toContain("Most snow");
    // …but seven near-equal days have no "snowiest day", only a coin toss between them.
    expect(await render([3, 3, 3, 3, 3, 3, 3])).not.toContain("Most snow");
  });

  it("keeps the snow chips away from a dry week entirely", async () => {
    const html = await render([0, 0, 0, 0, 0, 0, 0]);
    expect(html).not.toContain("Fresh snow");
    expect(html).not.toContain("Most snow");
  });

  it("speaks in the page language", async () => {
    const html = await render([0, 12, 3, 0, 0, 0, 0], "de");
    expect(html).toContain("Neuschnee");
    expect(html).toContain("Schneereichster Tag");
    expect(html).not.toContain("summit.");
  });
});

describe("Zahlen: EINE Schreibweise je Zahl", () => {
  it("druckt die Gipfelhoehe nie ohne Tausendertrennung", async () => {
    // Gemessen am 04.10.2026 auf /de/mountains/mont-blanc UND der englischen Fassung: viermal
    // "4806 m" (Kennzeile, Leiter, Querschnitt, Nachbarkarten) gegen viermal "4.806 m"
    // (Fliesstext, der ueber latinNumber formatiert). `fmtNum` hat `useGrouping` standardmaessig
    // AUS - deshalb muss es ausdruecklich dabeistehen.
    const html = await render([0, 12, 3, 0, 0, 0, 0]);
    expect(html).toContain("4,808");
    expect(html).not.toMatch(/(?<![\d.,])4808(?![\d])/);
  });

  it("dasselbe in einer Sprache mit Punkt als Tausendertrenner", async () => {
    const html = await render([0, 12, 3, 0, 0, 0, 0], "de");
    expect(html).toContain("4.808");
    expect(html).not.toMatch(/(?<![\d.,])4808(?![\d])/);
  });
});

describe("Vorlesetext der Werte-Kacheln", () => {
  it("nennt Wert, Band UND die zweite Zeile", async () => {
    // `HoverTip` setzt role="img": der Inhalt der Kachel ist fuer einen Screenreader damit
    // praesentationell, gelesen wird nur das aria-label. Es nannte Wert und Band und hoerte
    // dort auf - Fenster und Ursache standen daneben und wurden nie vorgelesen.
    const html = await render([0, 12, 3, 0, 0, 0, 0]);
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
    const act = labels.filter((l) => /\/100/.test(l));
    expect(act.length, "keine Aktivitaetskachel gefunden").toBeGreaterThanOrEqual(5);
    // Jede traegt mindestens drei durch Mittelpunkt getrennte Teile: Wert, Band, und das
    // Fenster oder die Ursache.
    for (const l of act) expect(l.split("·").length, l).toBeGreaterThanOrEqual(3);
  });

  it("die Hoehenleiter nennt auch den Wind", async () => {
    const html = await render([0, 12, 3, 0, 0, 0, 0]);
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
    const rungs = labels.filter((l) => /\d\s*m\b/.test(l) && /°C/.test(l));
    expect(rungs.length, "keine Leitersprosse gefunden").toBeGreaterThanOrEqual(2);
    expect(rungs.some((l) => /km\/h/.test(l)), rungs.join(" | ")).toBe(true);
  });
});

describe("Abschnittsnamen", () => {
  it("traegt keinen unersetzten Platzhalter im Vorlesenamen", async () => {
    // `<section aria-label={p("outlookHeading")}>` rief die Vorlage OHNE die Variable auf,
    // waehrend die Ueberschrift zwei Zeilen darunter `p("outlookHeading", { days })` nahm. Der
    // Abschnittsname lautete damit woertlich "{days}-day outlook" - auf allen 1.550
    // Gipfelseiten in 34 Sprachen.
    const html = await render([0, 12, 3, 0, 0, 0, 0]);
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
    expect(labels.length).toBeGreaterThan(3);
    for (const l of labels) expect(l, `Platzhalter im aria-label: ${l}`).not.toMatch(/\{\w+\}/);
    // Und die Abschnitte DIESER Ansicht zeigen auf ihre Ueberschrift, statt den Text ein
    // zweites Mal zu fuehren. Gezaehlt, nicht erschoepfend geprueft: `FaqList` ist app-weit
    // geteilt und traegt weiter ein `aria-label` - das ist eine eigene Aufgabe, keine
    // Nebenwirkung dieser Runde.
    const sections = [...html.matchAll(/<section[^>]*>/g)].map((x) => x[0]);
    const byHeading = sections.filter((x) => /aria-labelledby="/.test(x));
    expect(byHeading.length, "zu wenige Abschnitte zeigen auf ihre Ueberschrift").toBeGreaterThanOrEqual(6);
    // Und jede id, auf die gezeigt wird, existiert auch.
    for (const x of byHeading) {
      const id = /aria-labelledby="([^"]+)"/.exec(x)![1];
      expect(html, `id ${id} fehlt`).toContain(`id="${id}"`);
    }
  });
});
