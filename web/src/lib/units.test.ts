import { describe, it, expect } from "vitest";
import {
  unitsFor,
  speedUnit,
  distanceUnit,
  lengthUnit,
  precipUnit,
  snowUnit,
  toTemp,
  toSpeed,
  toDistance,
  fmtNum,
  fmtTemp,
  fmtSpeed,
  fmtClock,
  fmtZoned,
  clockMinutes,
  minutesOfDayInZone,
  compass,
  compassRose,
  COMPASS_BY_LANG,
  dewPoint,
  aqiBand,
  uvBand,
  tempColor,
  tempRgb,
  inkOn,
} from "@/lib/units";

describe("unitsFor", () => {
  it("returns metric notation for the metric system", () => {
    expect(unitsFor("metric")).toEqual({ system: "metric", temp: "°C", speed: "km/h", distance: "km" });
  });
  it("returns imperial notation for the imperial system", () => {
    expect(unitsFor("imperial")).toEqual({ system: "imperial", temp: "°F", speed: "mph", distance: "mi" });
  });
  it("renders the metric labels in the language's own notation", () => {
    expect(unitsFor("metric", "ru")).toEqual({ system: "metric", temp: "°C", speed: "км/ч", distance: "км" });
    expect(unitsFor("metric", "da")).toEqual({ system: "metric", temp: "°C", speed: "km/t", distance: "km" });
  });
  it("keeps imperial Latin in every language", () => {
    // Imperial is an anglophone system and the corpus carries no native spelling of it
    // to read off, so there is nothing to localise — that is a decision, not a gap.
    expect(unitsFor("imperial", "ru").speed).toBe("mph");
    expect(unitsFor("imperial", "uk").distance).toBe("mi");
  });
});

describe("speedUnit / distanceUnit / precipUnit / snowUnit", () => {
  it("gives every language the label its own prose uses", () => {
    expect(speedUnit("metric", "ru")).toBe("км/ч");
    expect(speedUnit("metric", "uk")).toBe("км/год");
    expect(speedUnit("metric", "bg")).toBe("км/ч");
    expect(speedUnit("metric", "da")).toBe("km/t");
    expect(speedUnit("metric", "nb")).toBe("km/t");
    expect(speedUnit("metric", "is")).toBe("km/klst");
  });
  it("falls back to the SI symbol for a language with no entry", () => {
    // Absence is the positive finding: Dutch prose reads km/h 46:1 over km/u, Greek
    // km/h 40:7 over χλμ/ώρα. Adding them would UNDO a reviewed decision.
    for (const l of ["de", "fr", "nl", "el", "ar", "ja", "en"]) {
      expect(speedUnit("metric", l)).toBe("km/h");
    }
    expect(speedUnit("metric")).toBe("km/h");
  });
  it("accepts a BCP-47 tag as well as a bare code", () => {
    // Call sites pass either: the SEO routes carry `lang` ("ru"), useLocale gives `tag`.
    expect(speedUnit("metric", "ru-RU")).toBe("км/ч");
    expect(speedUnit("metric", "RU")).toBe("км/ч");
  });
  it("localises length units only where the language localises them", () => {
    expect(precipUnit("metric", "ru")).toBe("мм");
    expect(snowUnit("metric", "uk")).toBe("см");
    expect(distanceUnit("metric", "bg")).toBe("км");
    // Danish/Norwegian/Icelandic write mm and cm, so only their speed differs.
    expect(precipUnit("metric", "da")).toBe("mm");
    expect(snowUnit("metric", "is")).toBe("cm");
    expect(precipUnit("imperial", "ru")).toBe("in");
    // Griechisch ist der Fall, an dem die Tabelle ihre Bauart beweist: je Einheit eine
    // eigene Antwort. Die Entfernung stimmt 32:24 fuer "χλμ.", die Geschwindigkeit 40:7
    // fuer "km/h" — beides gleichzeitig, und der Eintrag darf das eine nicht ans andere
    // koppeln. Steht hier, damit ein spaeteres `el: { speed: … }` sofort rot wird.
    expect(distanceUnit("metric", "el")).toBe("χλμ.");
    expect(speedUnit("metric", "el")).toBe("km/h");
    expect(precipUnit("metric", "el")).toBe("mm");
    expect(snowUnit("metric", "el")).toBe("cm");
  });

  it("die Laenge: vier Sprachen schreiben sie eigen, der Rest das SI-Zeichen", () => {
    // Das Feld ist am 27.09.2026 als behobener Fehler dazugekommen: die Ski-Kachel rendert
    // `${freezingLevelM} m` fest verdrahtet, waehrend die Vorlage daneben in ru, uk und fa
    // ihr eigenes Zeichen schreibt — dieselbe Zahl, zwei Einheiten, ein Bild.
    expect(lengthUnit("ru")).toBe("м");
    expect(lengthUnit("uk")).toBe("м");
    expect(lengthUnit("bg")).toBe("м");
    expect(lengthUnit("fa")).toBe("متر");
    // Die Gegenprobe ist genauso wichtig: diese vier stimmen im eigenen Korpus FUER das
    // SI-Zeichen (el 2:42, zh 11:23, ja 0:7, ar 12:17). Ein Eintrag hier waere ein Fehler.
    for (const l of ["en", "de", "el", "zh", "ja", "ar"]) {
      expect(lengthUnit(l), `${l} darf keinen Laengen-Eintrag haben`).toBe("m");
    }
    expect(lengthUnit()).toBe("m");
    // BCP-47-Tag wie bei den anderen Helfern
    expect(lengthUnit("ru-RU")).toBe("м");
  });
});

describe("toTemp / toSpeed / toDistance", () => {
  it("leaves metric values unchanged", () => {
    expect(toTemp(20, "metric")).toBe(20);
    expect(toSpeed(100, "metric")).toBe(100);
    expect(toDistance(50, "metric")).toBe(50);
  });
  it("converts °C to °F for imperial", () => {
    expect(toTemp(0, "imperial")).toBe(32);
    expect(toTemp(100, "imperial")).toBe(212);
    expect(toTemp(-40, "imperial")).toBe(-40);
  });
  it("converts km/h to mph for imperial", () => {
    expect(toSpeed(100, "imperial")).toBeCloseTo(62.1371, 3);
  });
  it("converts km to miles for imperial", () => {
    expect(toDistance(100, "imperial")).toBeCloseTo(62.1371, 3);
  });
});

describe("fmtNum", () => {
  it("rounds to integer and drops grouping for LTR locales by default", () => {
    expect(fmtNum(1234.7, "en")).toBe("1235");
    expect(fmtNum(1000000, "en")).toBe("1000000");
  });
  it("honors caller-supplied fraction-digit options", () => {
    expect(fmtNum(3.14159, "en", { maximumFractionDigits: 2 })).toBe("3.14");
  });
  it("renders Western digits for the ar locale (RTL forced to latn)", () => {
    expect(fmtNum(23, "ar")).toBe("23");
  });
  it("renders Western digits for the fa locale (RTL forced to latn)", () => {
    expect(fmtNum(23, "fa")).toBe("23");
  });
  it("keeps an explicit -u-nu- numbering-system tag untouched", () => {
    // A tag that already carries a numbering-system extension should be used
    // verbatim — withDigits must not append a second -u-nu-.
    expect(fmtNum(23, "ar-u-nu-latn")).toBe("23");
  });
});

describe("fmtTemp", () => {
  it("rounds and appends the degree sign by default", () => {
    expect(fmtTemp(20.4, "metric")).toBe("20°");
    expect(fmtTemp(20.6, "metric")).toBe("21°");
  });
  it("converts to Fahrenheit for imperial", () => {
    expect(fmtTemp(0, "imperial")).toBe("32°");
  });
  it("omits the degree sign when withDeg is false", () => {
    expect(fmtTemp(20, "metric", false)).toBe("20");
  });
  it("renders Western digits for an RTL locale tag (ar forced to latn)", () => {
    expect(fmtTemp(23, "metric", true, "ar")).toBe("23°");
  });
  it("uses the byte-identical Latin path when no tag is given", () => {
    expect(fmtTemp(-5, "metric", false)).toBe("-5");
  });
});

describe("fmtSpeed", () => {
  it("rounds the metric value with no tag", () => {
    expect(fmtSpeed(12.4, "metric")).toBe("12");
  });
  it("converts to mph for imperial", () => {
    expect(fmtSpeed(100, "imperial")).toBe("62");
  });
  it("renders Western digits for an RTL locale tag (ar forced to latn)", () => {
    expect(fmtSpeed(23, "metric", "ar")).toBe("23");
  });
});

describe("compass", () => {
  it("maps cardinal bearings to their abbreviations", () => {
    expect(compass(0)).toBe("N");
    expect(compass(90)).toBe("E");
    expect(compass(180)).toBe("S");
    expect(compass(270)).toBe("W");
  });
  it("wraps 360° back to N", () => {
    expect(compass(360)).toBe("N");
  });
  it("rounds to the nearest 22.5° sector", () => {
    expect(compass(22)).toBe("NNE");
    expect(compass(45)).toBe("NE");
  });
});

describe("dewPoint", () => {
  it("equals the temperature at full saturation", () => {
    expect(dewPoint(20, 100)).toBeCloseTo(20, 1);
  });
  it("is below temperature for sub-saturated air", () => {
    expect(dewPoint(20, 50)).toBeLessThan(20);
    expect(dewPoint(20, 50)).toBeCloseTo(9.27, 1);
  });
  it("returns the temperature when humidity is non-positive (guard)", () => {
    expect(dewPoint(15, 0)).toBe(15);
  });
});

describe("aqiBand", () => {
  it("buckets by US AQI breakpoints", () => {
    expect(aqiBand(50).label).toBe(aqiBand(0).label); // band 0 boundary inclusive
    expect(aqiBand(51).color).toBe("var(--color-mod)"); // band 1
    expect(aqiBand(150).color).toBe("var(--color-warn)"); // band 2 upper edge
    expect(aqiBand(200).color).toBe("var(--color-bad)"); // band 3 upper edge
    expect(aqiBand(300).color).toBe("var(--color-extreme)"); // band 4 upper edge
    expect(aqiBand(400).color).toBe("var(--color-hazard)"); // band 5 hazardous
  });
  it("localizes the label and falls back to English for unknown locales", () => {
    expect(aqiBand(10, "zzz").label).toBe(aqiBand(10, "en").label);
  });
});

describe("uvBand", () => {
  it("buckets by WHO UV breakpoints", () => {
    expect(uvBand(2).color).toBe("var(--color-good)"); // low edge
    expect(uvBand(5).color).toBe("var(--color-mod)"); // moderate edge
    expect(uvBand(7).color).toBe("var(--color-warn)"); // high edge
    expect(uvBand(10).color).toBe("var(--color-bad)"); // very high edge
    expect(uvBand(11).color).toBe("var(--color-extreme)"); // extreme
  });
});

describe("tempColor / tempRgb", () => {
  it("pins to the coolest stop at or below the low end", () => {
    expect(tempColor(-15)).toBe("rgb(124, 92, 255)");
    expect(tempColor(-100)).toBe("rgb(124, 92, 255)");
    expect(tempRgb(-100)).toEqual([124, 92, 255]);
  });
  it("pins to the warmest stop at or above the high end", () => {
    expect(tempColor(38)).toBe("rgb(255, 93, 108)");
    expect(tempColor(100)).toBe("rgb(255, 93, 108)");
    expect(tempRgb(100)).toEqual([255, 93, 108]);
  });
  it("interpolates between adjacent stops", () => {
    // Midway between -15 (#7c5cff = 124,92,255) and -5 (#4c7bff = 76,123,255).
    expect(tempColor(-10)).toBe("rgb(100, 108, 255)");
    expect(tempRgb(-10)).toEqual([100, 108, 255]);
  });
});

describe("inkOn", () => {
  it("returns light ink on dark (cool/violet) chips", () => {
    expect(inkOn(-15)).toBe("#f4f8ff");
  });
  it("returns dark ink on bright (warm/amber) chips", () => {
    expect(inkOn(24)).toBe("#06122a");
  });
});

describe("fmtClock — naive-local wall-clock formatting", () => {
  it("renders a 24h locale as HH:MM straight from the string", () => {
    expect(fmtClock("2026-06-19T22:00", "de")).toBe("22:00");
    expect(fmtClock("2026-06-19T07:05", "de")).toBe("07:05");
    expect(fmtClock("2026-06-19T00:00", "de")).toBe("00:00");
  });

  it("uses a 24-hour clock even for a 12h locale (en-US)", () => {
    // POLICY CHANGE: a place's local time is data, so it must read identically in every UI
    // language. Letting en-US render "10:00 PM" while de rendered "22:00" made the overview
    // look like it reported a different local time per language. See lib/intl-cache.clockOptions
    // and local-time-consistency.test.ts.
    const s = fmtClock("2026-06-19T22:00", "en-US");
    expect(s).toMatch(/22[:.]00/);
    expect(s.toUpperCase()).not.toContain("PM");
  });

  it("renders Western digits for ar (RTL forced to latn)", () => {
    // ar-SA defaults to a 12-hour clock ("02:00 م"), so assert the DIGIT SCRIPT,
    // not the clock convention: Western numerals present, no Arabic-Indic ones.
    const s = fmtClock("2026-06-19T14:00", "ar");
    expect(s).toMatch(/[0-9]/);
    expect(s).not.toMatch(/[٠-٩]/);
  });

  it("does NOT drift with the host timezone (UTC-pinned)", () => {
    // The input is already local to the place, so the label must echo its own
    // HH:MM regardless of the machine's zone — guards against a regression that
    // re-introduces a `new Date(str)` + `timeZone` round-trip.
    expect(fmtClock("2026-06-19T03:00", "de")).toBe("03:00");
    expect(fmtClock("2026-06-19T23:30", "de")).toBe("23:30");
  });

  it("returns an empty string for an unparseable input", () => {
    expect(fmtClock("not-a-time", "de")).toBe("");
    expect(fmtClock("", "de")).toBe("");
  });
});

describe("fmtZoned — cross-zone-correct forecast time/day formatting", () => {
  it("renders naive-local Open-Meteo strings VERBATIM, independent of any zone", () => {
    // The viewer's browser zone (the `tz` arg here) must NOT shift a naive-local
    // time — it is already the place's wall-clock. This is the bug the audit found.
    expect(fmtZoned("2026-06-21T14:00", "de", { hour: "2-digit", minute: "2-digit" }, "America/New_York")).toBe("14:00");
    expect(fmtZoned("2026-06-21T05:10", "de", { hour: "2-digit", minute: "2-digit" }, "Pacific/Auckland")).toBe("05:10");
  });

  it("renders absolute met.no UTC-Z instants in the LOCATION zone", () => {
    // 12:00Z in New York (EDT, UTC-4 on this date) is 08:00 local.
    expect(fmtZoned("2026-06-21T12:00Z", "de", { hour: "2-digit", minute: "2-digit" }, "America/New_York")).toBe("08:00");
  });

  it("renders a date-only string as that exact calendar day (no off-by-one)", () => {
    expect(fmtZoned("2026-06-21", "en", { weekday: "short" })).toBe("Sun"); // Jun 21 2026 is a Sunday
    expect(fmtZoned("2026-06-21", "en", { month: "short", day: "numeric" })).toBe("Jun 21");
  });

  it("returns empty for empty / unparseable input (callers keep their — fallback)", () => {
    expect(fmtZoned("", "en", { hour: "numeric" })).toBe("");
    expect(fmtZoned("nope", "en", { hour: "numeric" })).toBe("");
  });
});

describe("clockMinutes / minutesOfDayInZone", () => {
  it("clockMinutes pulls minutes-of-day from a naive string", () => {
    expect(clockMinutes("2026-06-21T05:10")).toBe(310);
    expect(clockMinutes("2026-06-21T00:00")).toBe(0);
    expect(clockMinutes("2026-06-21")).toBeNull();
  });

  it("minutesOfDayInZone reads the wall-clock minute in a given zone", () => {
    // 12:00Z → 14:00 in Berlin (CEST) = 840 minutes; → 08:00 in New York = 480.
    const epoch = Date.UTC(2026, 5, 21, 12, 0);
    expect(minutesOfDayInZone(epoch, "Europe/Berlin")).toBe(14 * 60);
    expect(minutesOfDayInZone(epoch, "America/New_York")).toBe(8 * 60);
  });
});

describe("compass rose per language", () => {
  it("names the west point O in French and W everywhere else", () => {
    // "vent 13 km/h WNW" was on the French Paris page in September 2026, in the on-page
    // summary and in the meta description. Météo-France writes O / SO / NO / OSO / ONO.
    expect(compass(270)).toBe("W");
    expect(compass(270, "fr")).toBe("O");
    expect(compass(292.5, "fr")).toBe("ONO");
    expect(compass(225, "fr")).toBe("SO");
    expect(compass(315, "fr")).toBe("NO");
    expect(compass(202.5, "fr")).toBe("SSO");
    // A BCP-47 tag names the same language.
    expect(compass(270, "fr-FR")).toBe("O");
    // The points that carry no W are identical in both roses.
    for (const deg of [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180]) {
      expect(compass(deg, "fr")).toBe(compass(deg));
    }
    // Spanish shares the French array byte for byte: E for *este*, O for *oeste*. This line used
    // to assert compass(270, "es") === "W" under the comment "any other language keeps the
    // English abbreviation it had" — it encoded the old state of the table, not a Spanish fact,
    // and AEMET's own municipal forecast prints SO / O.
    expect(compass(270, "es")).toBe("O");
    expect(compassRose("es")).toEqual(compassRose("fr"));
    // German moves the EAST half only: Ost is O, but Süd and West are S and W as in English, so
    // the whole western half of the German rose is identical to the English one.
    expect(compass(270, "de")).toBe("W");
    expect(compass(112.5, "de")).toBe("OSO");
    expect(compass(90, "de")).toBe("O");
    for (const deg of [180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5]) {
      expect(compass(deg, "de")).toBe(compass(deg));
    }
  });
});

describe("compass — native roses where the English letters mislead", () => {
  it("keeps English letters by default and O for the French west point", () => {
    expect(compass(180)).toBe("S");
    expect(compass(270, "fr")).toBe("O");
    expect(compass(225, "fr-FR")).toBe("SO");
  });
  it("writes S for north and J for south in Czech, Slovak and Slovene", () => {
    for (const lang of ["cs", "sk", "sl"]) {
      expect(compass(0, lang)).toBe("S");
      expect(compass(180, lang)).toBe("J");
      expect(compass(90, lang)).toBe("V");
      expect(compass(270, lang)).toBe("Z");
      expect(compass(22.5, lang)).toBe("SSV");
      expect(compass(202.5, lang)).toBe("JJZ");
    }
  });
  it("writes I for the east point in Croatian", () => {
    expect(compass(0, "hr")).toBe("S");
    expect(compass(90, "hr")).toBe("I");
    expect(compass(135, "hr")).toBe("JI");
    expect(compass(315, "hr")).toBe("SZ");
  });
  it("has sixteen distinct points in every rose", () => {
    // Iterates the REGISTRY, not a hand-written list. This loop used to read
    // `[undefined, "fr", "cs", "hr"]`, so every rose added after it was written escaped the
    // check — the guard would have stayed green while an unchecked rose shipped.
    for (const lang of [undefined, ...Object.keys(COMPASS_BY_LANG)]) {
      const rose = compassRose(lang);
      expect(rose, `rose for ${lang ?? "(default)"}`).toHaveLength(16);
      expect(new Set(rose).size, `distinct points for ${lang ?? "(default)"}`).toBe(16);
    }
  });
});
