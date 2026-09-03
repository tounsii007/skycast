import { describe, it, expect } from "vitest";
import { localizedAirportName, airportLabel } from "./airport-label";
import { allAirports, airportByIata } from "./airports";

// The airport heading said "Flughafen Munich" in German and "Aeroporto di Vienna" in Italian for
// the one in Austria: the genus word had been translated into 34 languages for years, the NAME
// never. These tests pin both halves of the fix — that the translation happens, and that it
// happens only where it is safe.

describe("airport names carry the reader's language", () => {
  it("translates the city inside the name", () => {
    expect(localizedAirportName("Munich", "de", "DE")).toBe("München");
    expect(localizedAirportName("Munich", "it", "DE")).toBe("Monaco di Baviera");
    expect(localizedAirportName("Vienna", "de", "AT")).toBe("Wien");
    expect(localizedAirportName("Naples", "de", "IT")).toBe("Neapel");
    expect(localizedAirportName("Cairo", "de", "EG")).toBe("Kairo");
  });

  it("translates a leading city and leaves the rest of the name alone", () => {
    expect(localizedAirportName("Athens Eleftherios Venizelos", "de", "GR"))
      .toBe("Athen Eleftherios Venizelos");
    expect(localizedAirportName("Cologne Bonn", "de", "DE")).toBe("Köln Bonn");
    expect(localizedAirportName("Warsaw Chopin", "it", "PL")).toBe("Varsavia Chopin");
    // Longest prefix first, or "Mexico City …" degrades to "Mexiko City …".
    expect(localizedAirportName("Mexico City Benito Juárez", "de", "MX"))
      .toBe("Mexiko-Stadt Benito Juárez");
  });

  it("keeps the punctuation it was given", () => {
    // An early version joined the parts with a plain space and quietly edited the name:
    // "Florence, Peretola" lost its comma, "Whitehorse / Erik Nielsen" its slash.
    expect(localizedAirportName("Florence, Peretola", "de", "IT")).toBe("Florenz, Peretola");
    expect(localizedAirportName("Rome–Fiumicino Leonardo da Vinci", "de", "IT"))
      .toBe("Rom–Fiumicino Leonardo da Vinci");
    expect(localizedAirportName("Whitehorse / Erik Nielsen", "de", "CA"))
      .toBe("Whitehorse / Erik Nielsen");
  });

  it("leaves a same-named airport in another country alone", () => {
    // Each of these is a real page. Without the country the table hands every one of them the
    // exonym of its famous namesake.
    expect(localizedAirportName("Florence", "de", "US")).toBe("Florence");   // South Carolina
    expect(localizedAirportName("Alessandria", "de", "IT")).toBe("Alessandria"); // Piedmont
    expect(localizedAirportName("Cairo", "de", "US")).toBe("Cairo");         // Illinois
    expect(localizedAirportName("Roma", "de", "AU")).toBe("Roma");           // Queensland
    expect(localizedAirportName("Venice", "de", "US")).toBe("Venice");       // Florida
    expect(localizedAirportName("Berlin", "de", "US")).toBe("Berlin");       // New Hampshire
    expect(localizedAirportName("London", "it", "CA")).toBe("London");       // Ontario
    expect(localizedAirportName("Naples", "it", "US")).toBe("Naples");       // Florida
  });

  it("does not translate what it merely recognised", () => {
    // The lookup matches through ANY spelling and through a diacritic fold. That is right for a
    // city page and wrong here, because the airport register is English: a hit on a non-English
    // spelling is a coincidence. Four real ones it produced, one of which deleted half a name:
    expect(localizedAirportName("Madera", "de", "US")).toBe("Madera");        // es "Madera" = Madeira
    expect(localizedAirportName("Maurice Bishop", "de", "GD")).toBe("Maurice Bishop"); // fr = Mauritius
    expect(localizedAirportName("Beja", "de", "PT")).toBe("Beja");            // the fold found Béja, TN
    expect(localizedAirportName("Guemar–مطار قمار بالوادي", "de", "DZ"))
      .toBe("Guemar–مطار قمار بالوادي");                                       // the fold ate the Arabic
    // …and the re-transliterations that translate nothing:
    expect(localizedAirportName("Aligarh", "de", "IN")).toBe("Aligarh");
    expect(localizedAirportName("San José", "es", "GT")).toBe("San José");
  });

  it("never localises through the trailing part of a name", () => {
    // Measured: 14 suffix hits, 11 of them wrong. The path is not implemented, and these are the
    // headings that would otherwise be shipped.
    expect(localizedAirportName("Minsk 1", "de", "BY")).toBe("Minsk 1");
    expect(localizedAirportName("Pullman-Moscow", "de", "US")).toBe("Pullman-Moscow");
    expect(localizedAirportName("West Sale", "de", "AU")).toBe("West Sale");
    expect(localizedAirportName("Figari Sud-Corse", "de", "FR")).toBe("Figari Sud-Corse");
    expect(localizedAirportName("Grants-Milan", "de", "US")).toBe("Grants-Milan");
  });

  it("reaches the heading, which is the point of all of it", () => {
    const muc = airportByIata("MUC")!;
    expect(airportLabel(muc, "de")).toBe("München");
    expect(airportLabel(muc, "it")).toBe("Monaco di Baviera");
    expect(airportLabel(muc, "en")).toBe("Munich");
    // A row that carries a region label keeps it, and the label is localised too.
    const twins = allAirports().filter((a) => a.regionName);
    expect(twins.length).toBeGreaterThan(50);
    for (const a of twins.slice(0, 40)) expect(airportLabel(a, "de")).toContain("(");
  });

  it("changes a small, bounded share of the corpus", () => {
    // A guard that fires on everything is broken, and so is one that fires on nothing. Latin
    // scripts see the ~60 genuine European/Asian exonyms; the transliterating scripts see far
    // more, because in them almost every foreign name is written differently — and a
    // transliteration TRAVELS (モレリア is Morelia wherever Morelia is), so the wider reach there
    // is not a wider risk.
    const all = allAirports();
    const de = all.filter((a) => localizedAirportName(a.name, "de", a.countryCode) !== a.name);
    const ja = all.filter((a) => localizedAirportName(a.name, "ja", a.countryCode) !== a.name);
    const en = all.filter((a) => localizedAirportName(a.name, "en", a.countryCode) !== a.name);
    expect(de.length).toBeGreaterThan(40);
    expect(de.length).toBeLessThan(140);
    expect(ja.length).toBeGreaterThan(400);
    expect(en.length).toBe(0);      // English is the register the data is already in
  });
});
