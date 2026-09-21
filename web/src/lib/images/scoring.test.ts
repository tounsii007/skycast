import { describe, expect, it } from "vitest";
import { MIN_QUALITY, pickBest, scoreCandidate } from "./scoring";
import { searchQueries } from "./queries";
import type { ImageCandidate, ImageRequest } from "./types";

function cand(over: Partial<ImageCandidate> = {}): ImageCandidate {
  const c: ImageCandidate = {
    provider: "pexels",
    providerImageId: "1",
    imageUrl: "https://example.test/a.jpg",
    photographer: "A",
    photographerUrl: "https://example.test/a",
    providerUrl: "https://example.test/p/1",
    width: 3000,
    height: 1688, // 16:9
    ...over,
  };
  // Ein Commons-Kandidat traegt IMMER einen Dateinamen (wikimedia.ts::toCandidate), und ohne
  // Bildbeschreibung ist der Titel aus eben diesem Dateinamen gebaut. Die Faelle hier setzen
  // meist nur `title`; ohne diese Zeile beschrieben sie einen Kandidaten, den es nicht gibt.
  if (c.provider === "wikimedia" && c.fileName === undefined && c.title) c.fileName = c.title;
  return c;
}

function req(over: Partial<ImageRequest> = {}): ImageRequest {
  return { placeKey: "de:marburg", name: "Marburg", country: "Germany", countryCode: "DE", lat: 50.81, lon: 8.77, ...over };
}

describe("scoreCandidate — die harten Ausschluesse (§9)", () => {
  it("weist Hochformat ab, statt es abzuwerten", () => {
    const s = scoreCandidate(cand({ width: 1200, height: 1800 }));
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/aspect-/);
  });

  it("weist ein Quadrat ab", () => {
    expect(scoreCandidate(cand({ width: 2000, height: 2000 })).value).toBe(0);
  });

  it("weist zu kleine Bilder ab", () => {
    const s = scoreCandidate(cand({ width: 800, height: 450 }));
    expect(s.value).toBe(0);
    expect(s.rejected).toContain("width-800");
  });

  it("weist ein Bild ohne Masse ab, statt durch Null zu teilen", () => {
    expect(scoreCandidate(cand({ width: 0, height: 0 })).rejected).toContain("no-dimensions");
  });

  it("weist ein Foto ab, das zu weit vom Ort entfernt aufgenommen wurde (§11)", () => {
    // Die Vorgabe nennt 20 km als das, was NICHT passieren darf. Die Grenze liegt frueher:
    // ein Bild aus 9 km ist kein Bild dieses Dorfes.
    const s = scoreCandidate(cand({ provider: "wikimedia", distanceM: 9_000 }));
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/^distance-/);
  });
});

describe("Reproduktionen — der Ort stimmt, die Zeit nicht", () => {
  const ctx = { place: "Cairo" };

  it("weist ein Gemaelde ab, das den Ortsnamen traegt", () => {
    // Gemessen am 21.09.2026: nachdem Textsuche und Ereignis-Veto standen, waehlte Kairo
    // "Village around Cairo 1880 II.jpg" — ein Oelbild von Emile Wauters. Der Ortsname steht
    // darin, die Ortssignal-Pruefung allein laesst es also durch.
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "Village around Cairo 1880 II" }),
      ctx,
    );
    expect(s.value).toBe(0);
    // Die Begruendung nennt das Jahr, nicht ein Wort — der Titel enthaelt keines.
    expect(s.rejected.join()).toContain("1880");
  });

  it("weist auch die benannte Bildart ab", () => {
    for (const t of ["Cairo engraving 19th century", "Postcard of Cairo", "Cairo watercolour"]) {
      expect(scoreCandidate(cand({ provider: "wikimedia", title: t }), ctx).value, t).toBe(0);
    }
  });

  it("laesst eine heutige Aufnahme mit Aufnahmejahr stehen", () => {
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "Cairo skyline 2019", width: 4288, height: 2848 }),
      ctx,
    );
    expect(s.value).toBeGreaterThan(0);
  });

  it("haelt vierstellige Zahlen, die keine Jahre sind, heraus", () => {
    // Commons-Dateinamen tragen oft eine Bildkennung: "Cairo skyline (14609334379).jpg".
    // Vierstellig und unter 1500 ist keine Jahreszahl — eine Hausnummer oder eine Kennung.
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "Cairo skyline 1024 view", width: 4288, height: 2848 }),
      ctx,
    );
    expect(s.value).toBeGreaterThan(0);
  });

  it("prueft den DATEINAMEN mit, wenn die Beschreibung eine andere Sprache spricht", () => {
    // Der Fall, der die Regel gebaut hat. Beschreibung niederlaendisch, ohne Jahreszahl und
    // ohne ein Wort, das eine englische Sperrliste kennt; der Ortsname steht darin, das
    // Ortssignal traegt also. Erst der Dateiname verraet, was das Bild ist.
    const s = scoreCandidate(
      cand({
        provider: "wikimedia",
        title: "Dorpsbeeld van een dorp rond Cairo door Emille Wauters. Waarschijnlijk geschilderd vanuit een foto.",
        fileName: "Village around Cairo 1880 II",
        width: 3232,
        height: 2055,
      }),
      ctx,
    );
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toContain("1880");
  });

  it("der Dateiname allein reicht auch als ORTSSIGNAL", () => {
    // Die Kehrseite derselben Regel: eine fremdsprachige Beschreibung ohne Ortsnamen darf den
    // Kandidaten nicht verwerfen, wenn der Dateiname den Ort nennt.
    const s = scoreCandidate(
      cand({
        provider: "wikimedia",
        title: "Blick ueber die Daecher am fruehen Morgen",
        fileName: "Cairo skyline 2019",
        width: 4288,
        height: 2848,
      }),
      ctx,
    );
    expect(s.value).toBeGreaterThan(0);
  });

  it("erkennt ein altes Kunstwerk an den KATEGORIEN, nicht am Titel", () => {
    // Der Fall, den weder Jahresregel noch Kunstwort fangen: Commons betitelt Kunstwerke als
    // "<Kuenstler> - <Werk>". "Wenceslas Hollar - Passau.jpg" (Kupferstich, 17. Jh.) und
    // "John Glover - Mount Wellington and Hobart Town" (Gemaelde, 1834) tragen weder eine
    // Jahreszahl noch ein Kunstwort — nur einen Kuenstlernamen, und den kennt keine Liste.
    // In den Kategorien steht es dagegen klar.
    const stich = cand({
      provider: "wikimedia",
      title: "Passau",
      fileName: "Wenceslas Hollar - Passau",
      provenance: "Artworks without Wikidata item|PD-old-100-expired|PD-Art|History of Passau | Unknown date (author lived 1607-1677)",
      width: 3000,
      height: 1600,
      distanceM: 200,
    });
    const s = scoreCandidate(stich, { place: "Passau", countryCode: "DE" });
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/archival-/);

    // Ein modernes Foto traegt die Marke nicht — und seine Kategorien nennen den Ort, ohne
    // dass daraus ein Ausschluss wird.
    expect(
      scoreCandidate(
        { ...stich, fileName: "Passau Altstadt", provenance: "Views of Passau|CC-BY-SA-4.0 | 2019-07-02 10:00:00" },
        { place: "Passau", countryCode: "DE" },
      ).value,
    ).toBeGreaterThan(0);
  });

  it("die Freiheitsstatue bleibt ein Ortsbild", () => {
    // "statue" und "sculpture" stehen bewusst NICHT im Veto: fuer New York und Rio ist das
    // Denkmal das beste Bild, das es gibt.
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "Statue of Liberty, New York skyline", width: 4000, height: 2250 }),
      { place: "New York" },
    );
    expect(s.value).toBeGreaterThan(0);
  });
});

describe("scoreCandidate — die weiche Bewertung", () => {
  it("ein grosses 16:9-Stadtbild mit gutem Titel kommt ueber die Schwelle", () => {
    const s = scoreCandidate(cand({ width: 3840, height: 2160, title: "Aerial skyline of Marburg" }));
    expect(s.value).toBeGreaterThanOrEqual(MIN_QUALITY);
    expect(s.reasons).toContain("aspect-ideal");
    expect(s.reasons).toContain("resolution-high");
  });

  it("ein Portrait-Titel druckt denselben Rahmen unter die Schwelle", () => {
    const gut = scoreCandidate(cand({ width: 1600, height: 900 }));
    const schlecht = scoreCandidate(cand({ width: 1600, height: 900, title: "Portrait of a woman smiling" }));
    expect(schlecht.value).toBeLessThan(gut.value);
    expect(schlecht.value).toBeLessThan(MIN_QUALITY);
  });

  it("ein sehr breites Panorama ist schlechter als 16:9, aber kein Ausschluss", () => {
    const pano = scoreCandidate(cand({ width: 4000, height: 1000 })); // 4:1
    expect(pano.value).toBeGreaterThan(0);
    expect(pano.reasons).toContain("aspect-wide");
    expect(pano.value).toBeLessThan(scoreCandidate(cand({ width: 4000, height: 2250 })).value);
  });

  it("Naehe zaehlt: dasselbe Bild naeher am Ort bewertet hoeher", () => {
    const nah = scoreCandidate(cand({ distanceM: 500 }));
    const fern = scoreCandidate(cand({ distanceM: 6_000 }));
    expect(nah.value).toBeGreaterThan(fern.value);
  });
});

describe("Ortssignal — die Geosuche braucht einen Grund (§9)", () => {
  // Der Anlass ist gemessen: der Hero von Kairo war am 21.09.2026
  // "2011 Egyptian Constitutional Referendum process in Arabic" — eine Ablaufgrafik zum
  // Verfassungsreferendum, auf einer Wetterseite. Format und Aufloesung waren einwandfrei.
  const geo = (title: string) => cand({ provider: "wikimedia", title, distanceM: 400, width: 3000, height: 1600 });

  it("weist einen Commons-Treffer ohne Orts- oder Szenenbezug ab", () => {
    const s = scoreCandidate(geo("2011 Egyptian Constitutional Referendum process in Arabic"), { place: "Cairo" });
    expect(s.value).toBe(0);
    expect(s.rejected).toContain("no-place-signal");
  });

  it("laesst ihn durch, wenn der ORTSNAME im Titel steht", () => {
    expect(scoreCandidate(geo("Cairo from the citadel"), { place: "Cairo" }).rejected).not.toContain("no-place-signal");
  });

  it("laesst ihn durch, wenn eine SZENE benannt ist — auch ohne Ortsnamen", () => {
    // Viele gute Commons-Bilder heissen nach dem Motiv, nicht nach der Stadt.
    expect(scoreCandidate(geo("Blick ueber die Altstadt"), { place: "Marburg" }).rejected).not.toContain("no-place-signal");
    expect(scoreCandidate(geo("Sunset over the harbour"), { place: "Bergen" }).rejected).not.toContain("no-place-signal");
  });

  it("vergleicht den Ortsnamen ohne Diakritika", () => {
    expect(scoreCandidate(geo("Zurich Hauptbahnhof 1900"), { place: "Zürich" }).rejected).not.toContain("no-place-signal");
  });

  it("nimmt keine ZU KURZEN Namensteile als Signal", () => {
    // "Bad" aus "Bad Nauheim" wuerde sonst in "Badminton" oder "Badge" treffen.
    const s = scoreCandidate(geo("Badminton tournament 1998"), { place: "Bad Nauheim" });
    expect(s.rejected).toContain("no-place-signal");
  });

  it("ein SZENENWORT allein reicht NUR bei einem ortsgebundenen Treffer", () => {
    // Der Fund aus dem Produktionsbau (21.09.2026): Nuernberg bekam als Hero
    // "Silent sunset over lake Champlain.jpg" — einen Sonnenuntergang in Vermont. Die
    // Volltextsuche von Commons durchsucht auch Beschreibung und Kategorien, kann also alles
    // zurueckgeben; "sunset" und "lake" sind beide Szenenwoerter, und damit galt das Bild als
    // ortsgebunden. Ohne gemessene Entfernung bindet aber nichts.
    const ohneKoordinate = cand({
      provider: "wikimedia",
      title: "Silent sunset over lake Champlain",
      width: 3000,
      height: 1600,
    });
    expect(scoreCandidate(ohneKoordinate, { place: "Nuremberg" }).rejected).toContain("no-place-signal");

    // Derselbe Titel MIT Entfernung bleibt gueltig: die Koordinate bindet ihn.
    expect(
      scoreCandidate({ ...ohneKoordinate, distanceM: 400 }, { place: "Nuremberg" }).rejected,
    ).not.toContain("no-place-signal");

    // Und der ORTSNAME traegt auch ohne Koordinate.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Nuremberg castle in the evening", width: 3000, height: 1600 }),
        { place: "Nuremberg" },
      ).rejected,
    ).not.toContain("no-place-signal");
  });

  it("nimmt eine ANDERE SCHREIBWEISE des Ortes als Signal an", () => {
    // Commons-Dateien heissen oft in der Landessprache. "Skyline von Nuernberg.jpg" traegt den
    // englischen Namen nicht und wurde deshalb verworfen — ein gutes Bild, weggeworfen an
    // einer Schreibweise. Der Endonym kommt als Alias herein, nicht als Suchbegriff.
    const c = cand({ provider: "wikimedia", title: "Skyline von Nürnberg", width: 3000, height: 1600 });
    expect(scoreCandidate(c, { place: "Nuremberg" }).rejected).toContain("no-place-signal");
    expect(
      scoreCandidate(c, { place: "Nuremberg", aliases: ["Nürnberg"] }).rejected,
    ).not.toContain("no-place-signal");
  });

  it("die BESCHREIBUNG allein bindet nicht — ohne Koordinate zaehlt der Dateiname", () => {
    // Der teuerste Fehltreffer des Durchgangs vom 21.09.2026, mit 0,97 die hoechste Bewertung
    // ueberhaupt: "Benidorm 1.jpg" traegt die Beschreibung "Benidorm is a VALENCIAN coastal
    // town" — und weil "valencia" in "valencian" steckt, galt das Bild als Bild von Valencia,
    // einer Stadt 140 km weiter. Ein Fliesstext nennt gern die Gegend; der Dateiname nennt das
    // Motiv.
    const benidorm = cand({
      provider: "wikimedia",
      title: "The skyline of Benidorm. Benidorm is a Valencian coastal town and municipality located in the province of Alicante, Spain.",
      fileName: "Benidorm 1",
      width: 3300,
      height: 1482,
    });
    expect(scoreCandidate(benidorm, { place: "Valencia" }).rejected).toContain("no-place-signal");

    // Mit gemessener Entfernung bleibt die Beschreibung ein gueltiges Signal — dann bindet die
    // Koordinate, und der Text muss nur noch sagen, WAS zu sehen ist.
    expect(
      scoreCandidate({ ...benidorm, distanceM: 600 }, { place: "Valencia" }).rejected,
    ).not.toContain("no-place-signal");
  });

  it("weist ein SPORTEREIGNIS ab, auch wenn der Ortsname darin steht", () => {
    // Oberhof (1.600 Einwohner) bekam "IBU World Cup Biathlon Oberhof 2025 STP 5949.jpg".
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "IBU World Cup Biathlon Oberhof 2025 STP 5949", width: 4000, height: 2667, distanceM: 300 }),
      { place: "Oberhof" },
    );
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/kind-(cup|biathlon)/);
  });

  it("weist einen NAMENSGLEICHEN Ort in einem anderen Land ab", () => {
    // "Valencia Spain skyline" lieferte "Skyline de Valencia, Venezuela.jpg" mit 0,91 — der
    // Ortsname steht drin, also greift die Ortssignal-Pruefung nicht, und Koordinaten hat die
    // Datei keine. Getrennt werden Namensgleiche von dem, was auch Menschen dafuer benutzen:
    // dem Land dahinter.
    const ve = cand({
      provider: "wikimedia",
      title: "Skyline de Valencia, Venezuela",
      width: 3000,
      height: 1600,
    });
    expect(scoreCandidate(ve, { place: "Valencia", countryCode: "ES" }).rejected.join()).toContain("wrong-country");
    // Ohne Laendercode im Zusammenhang bleibt alles wie bisher — die Regel raet nicht.
    expect(scoreCandidate(ve, { place: "Valencia" }).rejected.join()).not.toContain("wrong-country");
    // Das EIGENE Land dahinter ist kein Grund.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Valencia, Spain skyline", width: 3000, height: 1600 }),
        { place: "Valencia", countryCode: "ES" },
      ).rejected.join(),
    ).not.toContain("wrong-country");
  });

  it("ein Name direkt hinter einem Verwaltungswort meint die REGION", () => {
    // Nach der Laenderregel blieb "Benidorm, Marina Baixa, País Valencià.JPG" — wieder
    // Benidorm, diesmal ueber den REGIONSnamen. Dieselbe Falle wartet bei Murcia, Bergamo,
    // Salzburg, Luxemburg, Panama, Kuwait, Quebec und New York.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Benidorm, Marina Baixa, País Valencià", width: 3000, height: 1600 }),
        { place: "Valencia", countryCode: "ES" },
      ).rejected,
    ).toContain("no-place-signal");

    // Der Ort ZUERST, die Region als Zusatz — das bleibt gueltig.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Valencia, Comunidad Valenciana", width: 3000, height: 1600 }),
        { place: "Valencia", countryCode: "ES" },
      ).rejected,
    ).not.toContain("no-place-signal");

    // Auch mit Fuellwort dazwischen: "Province of Bergamo" ist die Provinz, nicht die Stadt.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Farmland in the Province of Bergamo", width: 3000, height: 1600 }),
        { place: "Bergamo", countryCode: "IT" },
      ).rejected,
    ).toContain("no-place-signal");
  });

  it("ein GELAENDEWORT vor dem Namen benennt einen Berg, keinen Ort", () => {
    // Washington, D.C. bekam "Pittsburgh Skyline from Mount Washington" — ein Berg in
    // Pittsburgh. Nur VORANGESTELLTE Gelaendewoerter zaehlen ("Mount X", "Lake X"); ein
    // nachgestelltes gehoert zum vorigen Namen ("Han River Seoul" ist Seoul).
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Pittsburgh Skyline from Mount Washington", width: 4000, height: 2250 }),
        { place: "Washington", countryCode: "US" },
      ).rejected,
    ).toContain("no-place-signal");

    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Han River Seoul skyline", width: 4000, height: 2250 }),
        { place: "Seoul", countryCode: "KR" },
      ).rejected,
    ).not.toContain("no-place-signal");

    // Gehoert das Wort zum Namen selbst, greift die Regel nicht.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Sunset over Port Moresby", width: 4000, height: 2250 }),
        { place: "Port Moresby", countryCode: "PG" },
      ).rejected,
    ).not.toContain("no-place-signal");
  });

  it("der Ortsname als nachgestelltes ADRESSGLIED bindet nicht", () => {
    // "Vista de Seattle, Washington, Estados Unidos" — unser Name ist die Einordnung, nicht
    // das Motiv. "Old town, Bergen" bleibt gueltig: das erste Glied ist allgemein.
    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Vista de Seattle, Washington, Estados Unidos, 2017", fileName: "Vista de Seattle, Washington, Estados Unidos, 2017", width: 4000, height: 2250 }),
        { place: "Washington", countryCode: "US" },
      ).rejected,
    ).toContain("no-place-signal");

    expect(
      scoreCandidate(
        cand({ provider: "wikimedia", title: "Old town, Bergen (35)", fileName: "Old town, Bergen (35)", width: 4000, height: 2250 }),
        { place: "Bergen", countryCode: "NO" },
      ).rejected,
    ).not.toContain("no-place-signal");
  });

  it("weist eine GRAFIK ab, auch wenn sie nicht 'graph' heisst", () => {
    // Die Klimastreifen-Grafik gibt es fuer Tausende von Orten; das Veto kannte nur "graph",
    // und es prueft an Wortgrenzen — "graphic" ging durch.
    const s = scoreCandidate(
      cand({ provider: "wikimedia", title: "Show Your Stripes change in temperature graphic for Port Moresby", width: 2000, height: 1000, distanceM: 100 }),
      { place: "Port Moresby", countryCode: "PG" },
    );
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toContain("kind-graphic");
  });

  it("Weltsonde 21.09.2026: Veranstaltung, Notlager, Entwurf, Objekt, All — alles kein Ortsbild", () => {
    const faelle: Array<[string, string]> = [
      ["WikiArabia 2016 Tech Meetup Ramallah", "Ramallah"],
      ["Tent city in downtown Port-au-Prince 2010-01-16", "Port-au-Prince"],
      ["Finalist CIUAD GOBIERNO Government City Competition San Jose Costa Rica", "San Jose"],
      ["Timbuktu Manuscript Bamako", "Bamako"],
      ["ISS041-E-16053 - View of Earth Ngerulmud", "Ngerulmud"],
    ];
    for (const [titel, ort] of faelle) {
      const s = scoreCandidate(cand({ provider: "wikimedia", title: titel, width: 4000, height: 2250, distanceM: 300 }), { place: ort });
      expect(s.value, titel).toBe(0);
      expect(s.rejected.join(), titel).toMatch(/kind-/);
    }
  });

  it("Weltsonde, Grossstaedte: Karte, Partnerstadt-Schild, Anlass, Flug — kein Ortsbild", () => {
    const faelle: Array<[string, string]> = [
      ["Administrative Division Handan 2.png", "Handan"],
      ["New York City Area Municipalities.png", "New York City"],
      ["Sister City of Fuzhou, China 2770.jpg", "Fuzhou"],
      ["Consul General Scott Walker on stage with other officials at Wuxi", "Wuxi"],
      ["Flight from Ushuaia to Buenos Aires - over the beautiful Argentina", "Buenos Aires"],
    ];
    for (const [titel, ort] of faelle) {
      const s = scoreCandidate(cand({ provider: "wikimedia", title: titel, width: 4000, height: 2250, distanceM: 300 }), { place: ort });
      expect(s.value, titel).toBe(0);
    }
  });

  it("ein Bahnhof ist kein falsches Motiv, aber schwaecher als die Stadtansicht", () => {
    const bahnhof = scoreCandidate(cand({ provider: "wikimedia", title: "Qinzhou Railway Station", width: 4000, height: 2250, distanceM: 300 }), { place: "Qinzhou" });
    const stadt = scoreCandidate(cand({ provider: "wikimedia", title: "Qinzhou city view", width: 4000, height: 2250, distanceM: 300 }), { place: "Qinzhou" });
    expect(bahnhof.value).toBeGreaterThan(0);
    expect(bahnhof.value).toBeLessThan(stadt.value);
  });

  it("Geosuche: ein Szenenwort zaehlt nur als WORT — „Imports“ ist kein Hafen", () => {
    const imp = scoreCandidate(cand({ provider: "wikimedia", title: "Imports - 192 of 449", width: 4000, height: 2250, distanceM: 400 }), { place: "Ciudad de la Paz" });
    expect(imp.rejected).toContain("no-place-signal");
    const tuerme = scoreCandidate(cand({ provider: "wikimedia", title: "Twin towers at dusk", width: 4000, height: 2250, distanceM: 400 }), { place: "Ciudad de la Paz" });
    expect(tuerme.rejected).not.toContain("no-place-signal");
  });

  it("Tier und Gegenstand sind kein Ortsbild", () => {
    for (const [titel, ort] of [
      ["Red-faced spider monkey (30683654493)", "Paramaribo"],
      ["Section of Donated Japanese Books at Wuxi Library", "Wuxi"],
      ["Postgraduate admission letter of Huang Wenxiu at Baise", "Baise"],
      ["The Fourth Hospital of Linyi (Linyi Mental Hospital) 02", "Linyi"],
    ]) {
      const s = scoreCandidate(cand({ provider: "wikimedia", title: titel, width: 4000, height: 2250, distanceM: 300 }), { place: ort });
      expect(s.value, titel).toBe(0);
    }
  });

  it("der Pinyin-Trenner gehoert zum Namen: Guang'an ist nicht „Fo Guang Shan“", () => {
    const fremd = scoreCandidate(cand({ provider: "wikimedia", title: "Kaohsiung Fo Guang Shan", width: 4000, height: 2250 }), { place: "Guang'an" });
    expect(fremd.rejected).toContain("no-place-signal");
    const eigen = scoreCandidate(cand({ provider: "wikimedia", title: "Guang'an skyline at night", width: 4000, height: 2250 }), { place: "Guang'an" });
    expect(eigen.rejected).not.toContain("no-place-signal");
    // Die franzoesische Elision bleibt getrennt: "Aquila" allein nennt L'Aquila weiter.
    const aquila = scoreCandidate(cand({ provider: "wikimedia", title: "Aquila old town", width: 4000, height: 2250 }), { place: "L'Aquila" });
    expect(aquila.rejected).not.toContain("no-place-signal");
  });

  it("gilt NICHT fuer Pexels — dort steckt der Ort schon in der Anfrage", () => {
    const s = scoreCandidate(cand({ provider: "pexels", title: "aerial of rooftops", width: 3000, height: 1600 }), { place: "Cairo" });
    expect(s.rejected).not.toContain("no-place-signal");
  });

  it("ein Titel, der die BILDART nennt, ist ein Veto — keine Abwertung", () => {
    // Technisch einwandfrei: 1,86 : 1 und 2600 px breit. Als blosse Abwertung kam derselbe
    // Fall auf 0,69 und damit ueber die Schwelle — Format und Aufloesung wiegen zusammen
    // 0,55 von 0,80, der Titel mit 0,25 kann sie rechnerisch nicht kippen. Er soll es auch
    // nicht muessen: "infographic" ist keine Vermutung, sondern eine Aussage.
    const doku = scoreCandidate(cand({ width: 2600, height: 1400, title: "Election results infographic" }));
    expect(doku.value).toBe(0);
    expect(doku.rejected.join()).toMatch(/^kind-/);
  });

  it("prueft die Veto-Woerter an WORTGRENZEN, nicht als Teilzeichenkette", () => {
    // "photograph" enthaelt "graph", "context" enthaelt "text". Beide muessen durchkommen —
    // "photograph" ist sogar genau das, was wir suchen.
    expect(scoreCandidate(cand({ width: 2600, height: 1400, title: "Photograph of the old bridge" })).rejected).toEqual([]);
    expect(scoreCandidate(cand({ width: 2600, height: 1400, title: "Castle in its urban context" })).rejected).toEqual([]);
  });

  it("eine weiche Abwertung bleibt eine Abwertung", () => {
    // "people" schliesst nicht aus — ein Stadtbild darf Menschen enthalten.
    const s = scoreCandidate(cand({ width: 2600, height: 1400, title: "people walking in the square" }));
    expect(s.value).toBeGreaterThan(0);
    expect(s.reasons.join()).toMatch(/title-penalty/);
  });
});

describe("pickBest", () => {
  it("nimmt den besten Kandidaten, nicht den ersten", () => {
    const best = pickBest([
      cand({ providerImageId: "erst", width: 1400, height: 900, title: "people at a table" }),
      cand({ providerImageId: "besser", width: 3800, height: 2000, title: "panorama of the old town" }),
    ]);
    expect(best?.candidate.providerImageId).toBe("besser");
  });

  it("gibt null zurueck, wenn alles unter der Schwelle liegt — das ist ein gueltiges Ergebnis", () => {
    expect(pickBest([cand({ width: 900, height: 600 }), cand({ width: 1200, height: 1600 })])).toBeNull();
  });

  it("gibt null bei leerer Liste zurueck", () => {
    expect(pickBest([])).toBeNull();
  });
});

describe("searchQueries — Ort plus Land plus Bildart (§7)", () => {
  it("nennt IMMER das Land, sonst trifft der Begriff die falsche Stadt", () => {
    for (const q of searchQueries(req({ name: "Springfield", country: "United States" }))) {
      expect(q).toMatch(/Springfield/);
    }
    expect(searchQueries(req()).every((q) => q.includes("Germany") || q.includes("Hesse"))).toBe(true);
  });

  it("eine Grossstadt bekommt skyline, ein Dorf nicht", () => {
    const gross = searchQueries(req({ name: "Paris", country: "France", population: 2_100_000 }));
    const dorf = searchQueries(req({ name: "Kleinwalsertal", country: "Austria", population: 900 }));
    expect(gross[0]).toBe("Paris France skyline");
    expect(dorf.join()).not.toMatch(/skyline/);
    expect(dorf[0]).toMatch(/village/);
  });

  it("ein Ort OHNE Einwohnerzahl ist kein Dorf", () => {
    // Der Fall, der Kairo zum Dorf machte: die Hero-Route kannte keine Einwohnerzahl, und
    // `?? 0` schickte "Cairo Egypt village" hinaus. Unbekannt gehoert in die Mitte.
    const qs = searchQueries(req({ name: "Cairo", country: "Egypt", population: undefined }));
    expect(qs.some((q) => q.includes("village"))).toBe(false);
    expect(qs).toContain("Cairo Egypt city");

    // Dasselbe fuer die 0, die der Geokode-Rueckfall meldet.
    expect(searchQueries(req({ name: "Cairo", country: "Egypt", population: 0 })).join(" "))
      .not.toContain("village");
  });

  it("ein echtes Dorf bekommt weiterhin seine Begriffe", () => {
    const qs = searchQueries(req({ name: "Oberhof", country: "Germany", population: 1_600 }));
    expect(qs[0]).toContain("village");
  });

  it("ein Verwaltungssitz ohne Einwohnerzahl ist kein Dorf", () => {
    // GeoNames fuehrt fuer ~12.000 Kreisstaedte keine Einwohnerzahl. Ohne diese Regel fielen
    // alle in den Dorf-Zweig und suchten "village".
    const sitz = searchQueries(req({ name: "Kasserine", country: "Tunisia", population: 0, featureCode: "PPLA" }));
    expect(sitz[0]).toBe("Kasserine Tunisia old town");
    expect(sitz.join()).not.toMatch(/village/);
  });

  it("ein Hinweis der aufrufenden Seite schlaegt die Einwohnerzahl", () => {
    const strand = searchQueries(req({ name: "Sousse", country: "Tunisia", population: 270_000, hint: "beach" }));
    expect(strand[0]).toBe("Sousse Tunisia beach");
  });

  it("der nackte Ortsname steht am ENDE, nicht am Anfang", () => {
    const qs = searchQueries(req());
    expect(qs.indexOf("Marburg Germany")).toBeGreaterThan(0);
  });

  it("die Region kommt als Zusatzversuch dazu — ausser bei Stadtstaaten", () => {
    expect(searchQueries(req({ name: "Springfield", country: "United States", region: "Illinois" })))
      .toContain("Springfield Illinois");
    // Berlin/Berlin: eine zweite Anfrage, die dasselbe sucht, ist aus einem Kontingent von
    // 200 Anfragen je Stunde bezahlt.
    expect(searchQueries(req({ name: "Berlin", country: "Germany", region: "Berlin" })))
      .not.toContain("Berlin Berlin");
  });

  it("liefert keine Dubletten", () => {
    const qs = searchQueries(req({ name: "Marburg", country: "Germany", region: "Hesse" }));
    expect(new Set(qs).size).toBe(qs.length);
  });

  it("ohne Ortsnamen wird gar nicht erst gesucht", () => {
    expect(searchQueries(req({ name: "  " }))).toEqual([]);
  });
});
