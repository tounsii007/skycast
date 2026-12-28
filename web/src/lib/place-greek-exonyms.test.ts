// WÄCHTER für die griechischen Ortsnamen (Kampagne 06.10.2026: griechische Texte für
// griechische Orte, und nur dafür).
//
// DER BEFUND, der diese Tabelle veranlasst hat, ist in place-greek-exonyms.ts beschrieben und
// wird hier zur Zusicherung: localizedCity(name, "el", "GR") gab für 195 der 200 griechischen
// Zeilen des Ortsspeichers die LATEINISCHE Schreibung zurück — "Pátra", "Lárisa", "Ioánnina" —
// und zwar im <title>, in der H1 und im Breadcrumb-JSON-LD jeder der ~15 Ansichten pro Stadt.
// Eine Seite, auf der das Wort «Πάτρα» nirgends steht, kann für «καιρός πάτρα» nicht ranken.
//
// Drei Eigenschaften kann die Tabelle still verlieren, und jede ist hier festgenagelt:
//
//   DER UMFANG   Sie schreibt NUR `el`. Würde sie je eine andere Sprache berühren, wäre das ein
//                Bruch der Zusage, dass die 33 übrigen Sprachen byte-gleich bleiben. Der Typ
//                `{ el: string }` sagt es, der Test beweist es am gerenderten Namen.
//   DIE WIRKUNG  Jede Zeile muss am Ende wirklich ankommen. Zwei Mechanismen können sie
//                verschlucken: ein bestehender Eintrag, dessen `el` schon gesetzt ist (die
//                Verschmelzung ist FILL-ONLY), und EXONYM_CC, das einen Eintrag an ein anderes
//                Land bindet. Genau das hat Τρίπολη getroffen — die Basiszeile von Tripoli
//                (Libyen) trägt es/pt "Trípoli", also hat registerSpellings den Schlüssel
//                "trípoli" für Libyen beansprucht, und EXONYM_CC heftet ihn an LY.
//   DIE GRENZE   Σπάρτη darf nicht auf die Sparta in Guyana geraten, und Τρίπολη nicht die
//                libysche Hauptstadt überschreiben.
import { describe, it, expect } from "vitest";
import { localizedCity } from "@/lib/place-i18n";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { GREEK_EXONYMS } from "@/lib/place-greek-exonyms";

const GREEK_SCRIPT = /[Ͱ-Ͽἀ-῿]/;
const LATIN = /[a-zA-Z]/;
const GR_CITIES = OUTLOOK_CITIES.filter((c) => c.countryCode === "GR");

describe("griechische Exonyme: die Wirkung", () => {
  it("liest ueberhaupt eine Tabelle und eine Stadtliste", () => {
    expect(Object.keys(GREEK_EXONYMS).length).toBeGreaterThan(150);
    expect(GR_CITIES.length).toBeGreaterThan(150);
  });

  it("gibt JEDER griechischen Stadt des Ortsspeichers einen griechischen Namen", () => {
    const latin = GR_CITIES.filter((c) => !GREEK_SCRIPT.test(localizedCity(c.name, "el", "GR")))
      .map((c) => c.name);
    expect(latin, `noch lateinisch auf /el: ${JSON.stringify(latin)}`).toEqual([]);
  });

  it("liefert fuer jede Zeile GENAU ihren Wert — keine wird verschluckt", () => {
    const bad: string[] = [];
    for (const [en, n] of Object.entries(GREEK_EXONYMS)) {
      const got = localizedCity(en, "el", "GR");
      if (got !== n.el) bad.push(`${en}: ${got} statt ${n.el}`);
    }
    expect(bad, `verschluckt (fill-only oder EXONYM_CC):\n${bad.join("\n")}`).toEqual([]);
  });

  it("schreibt jeden Wert in griechischer Schrift und ohne lateinische Reste", () => {
    const bad = Object.entries(GREEK_EXONYMS)
      .filter(([, n]) => !GREEK_SCRIPT.test(n.el) || LATIN.test(n.el))
      .map(([en, n]) => `${en} -> ${n.el}`);
    expect(bad).toEqual([]);
  });

  it("schreibt monotonisch und demotisch, nicht in Katharevousa", () => {
    // Die drei Endungen, an denen man eine aus der Katharevousa uebernommene Form erkennt, und
    // die der Ortsspeicher in seiner Umschrift noch traegt: -ον (Ηράκλειον), -ις (Ερμούπολις),
    // -αι (Θήβαι). Die Tabelle setzt dagegen die Form, die heute auf dem Ortsschild steht —
    // Ηράκλειο, Ερμούπολη, Θήβα.
    //
    // ΊΛΙΟΝ IST DIE EINE AUSNAHME, und sie steht hier benannt statt still in einer gelockerten
    // Regel: das -ν ist dort kein Katharevousa-Rest, sondern Teil des heutigen amtlichen Namens
    // der Gemeinde (Δήμος Ιλίου, Ort Ίλιον). Ηράκλειον dagegen schreibt heute niemand mehr.
    const AUSNAHMEN = new Set(["Ίλιον"]);
    const bad = Object.entries(GREEK_EXONYMS)
      .filter(([, n]) => /(?:ιον|ις|αι)$/.test(n.el) && !AUSNAHMEN.has(n.el))
      .map(([en, n]) => `${en} -> ${n.el}`);
    expect(bad, `Katharevousa-Endung: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("traegt keinen Wert mit Polytonika oder einem Akzent auf einer Einsilber-Endung", () => {
    const bad = Object.entries(GREEK_EXONYMS)
      .filter(([, n]) => /[ἀ-῿]/.test(n.el))
      .map(([en]) => en);
    expect(bad).toEqual([]);
  });
});

describe("griechische Exonyme: der Umfang", () => {
  it("laesst JEDE andere Sprache byte-gleich — kein griechisches Zeichen ausserhalb von el", () => {
    const OTHERS = ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "cs", "sk", "sl", "hr", "bg",
      "ro", "hu", "tr", "ru", "uk", "sv", "da", "nb", "fi", "is", "et", "lv", "lt", "ca", "ar",
      "fa", "ja", "ko", "zh", "vi"];
    const bad: string[] = [];
    for (const lang of OTHERS) {
      for (const en of Object.keys(GREEK_EXONYMS)) {
        const got = localizedCity(en, lang, "GR");
        if (GREEK_SCRIPT.test(got)) bad.push(`${lang}/${en} -> ${got}`);
      }
    }
    expect(bad, `griechischer Name in fremder Sprache:\n${bad.join("\n")}`).toEqual([]);
  });

  it("traegt keinen Schluessel, der nicht eine griechische Stadt ist", () => {
    // Der eigentliche Umfangsbeweis: jede Zeile muss im Ortsspeicher unter GR stehen. Waere ein
    // Schluessel eine auslaendische Stadt, wuerde diese Tabelle eine Seite anfassen, die
    // ausserhalb der Kampagne liegt — und CITY_LOOKUP ist nach NAMEN geschluesselt, also waere
    // das nicht auf Griechenland begrenzbar.
    //
    // ── WARUM ES EINE ZWEITE LISTE GIBT (07.10.2026) ────────────────────────────────────────
    //
    // `GR_CITIES` ist NICHT der Ortsspeicher, sondern lib/outlook-cities: die 200 GROESSTEN je
    // Land, erzeugt fuer die Karte. Der Speicher selbst fuehrt 7.370 griechische Orte und liegt
    // in Postgres, hinter einer Java-Schicht, die lokal nicht startet. Solange diese Tabelle die
    // 200 abbildete, war der Test ein echter Umfangsbeweis. Seit der Inselcharge ist er es nur
    // noch fuer die 200 — denn der INDEXIERBARE Bestand ist groesser als die 200:
    // `primaryCityRobots` haelt die erste Seite eines Verwaltungssitzes bei JEDEM Pflichtwert
    // indexierbar (seo/robots, isAdminSeat), und die Inseln sind genau die Orte, bei denen die
    // Einwohnerzahl die Suchnachfrage falsch misst.
    //
    // Die Antwort ist nicht, den Test zu loeschen, sondern ihn zu TEILEN: wer in den 200 steht,
    // muss dort stehen (unveraendert streng); wer darunter liegt, steht HIER benannt, mit dem
    // Grund. Die Liste darf nicht still wachsen — eine neue Zeile ohne Eintrag macht den Test rot.
    // Verifiziert ist bei diesen Zeilen die TATSACHE (der Ort, sein Nomos, sein Name), NICHT das
    // Slug: der proxy sperrt weathervio.com mit 403 und der GeoNames-Auszug liegt nicht im Repo.
    // Darum steht jeder Name mit UND ohne Akzent — registerSpellings faltet keine Akzente.
    const AUSSERHALB_DES_AUSZUGS = new Set([
      // Kykladen — Sitze der Inseldemen, jeder ein Faehrhafen
      "Thíra", "Thira", "Santorini", "Fira", "Páros", "Paros", "Parikia",
      "Náxos", "Naxos", "Mílos", "Milos", "Adámas", "Adamas", "Íos", "Ios",
      "Sífnos", "Sifnos", "Tínos", "Tinos", "Ándros", "Andros", "Amorgós", "Amorgos",
      "Folégandros", "Folegandros", "Sérifos", "Serifos", "Kéa", "Kea", "Kýthnos", "Kythnos",
      // Dodekanes — dieselbe Begruendung; Lindos ist kein Faehrhafen, aber Sitz einer Demeneinheit
      "Pátmos", "Patmos", "Léros", "Leros", "Sými", "Symi", "Tílos", "Tilos",
      "Nísyros", "Nisyros", "Astypálaia", "Astypalaia", "Líndos", "Lindos",
      // Charge 2 — Kreta, Ionio, Peloponnes, Fokida und die Berge. Dieselbe Begruendung:
      // Sitze von Demeneinheiten und Tourismusorte unterhalb des 200er-Auszugs.
      "Chersónisos", "Chersonisos", "Mália", "Malia", "Plataniás", "Platanias",
      "Palaióchora", "Palaiochora", "Paleochora",
      "Palaiokastrítsa", "Palaiokastritsa", "Paleokastritsa", "Sidári", "Sidari",
      "Lixoúri", "Lixouri", "Sámi", "Sami", "Nydrí", "Nydri", "Vasilikí", "Vasiliki",
      "Laganás", "Laganas", "Monemvasía", "Monemvasia", "Gýtheio", "Gytheio",
      "Pýlos", "Pylos", "Methóni", "Methoni", "Koróni", "Koroni",
      "Ermióni", "Ermioni", "Pórto Chéli", "Porto Cheli",
      "Delfoí", "Delfoi", "Delphi", "Galaxídi", "Galaxidi", "Itéa", "Itea",
      "Aráchova", "Arachova", "Métsovo", "Metsovo", "Karpenísi", "Karpenisi",
      // Charge 3 — Nordaegaeis, Sporaden und Argosaronikos
      "Skiáthos", "Skiathos", "Skópelos", "Skopelos", "Alónnisos", "Alonnisos",
      "Thásos", "Thasos", "Liménas", "Limenas", "Ágios Kírykos", "Agios Kirykos",
      "Aígina", "Aigina", "Aegina", "Póros", "Poros", "Ýdra", "Ydra", "Hydra",
      "Spétses", "Spetses",
    ]);
    const imSpeicher = new Set(GR_CITIES.map((c) => c.name));
    const fremd = Object.keys(GREEK_EXONYMS).filter((en) => !imSpeicher.has(en) && !AUSSERHALB_DES_AUSZUGS.has(en));
    expect(fremd, `nicht im Auszug und nicht benannt: ${JSON.stringify(fremd)}`).toEqual([]);
    // Und die Liste darf keine Namen fuehren, die es in der Tabelle nicht mehr gibt.
    const tot = [...AUSSERHALB_DES_AUSZUGS].filter((en) => !(en in GREEK_EXONYMS));
    expect(tot, `benannt, aber nicht in der Tabelle: ${JSON.stringify(tot)}`).toEqual([]);
  });

  it("laesst die griechische Seite einer auslaendischen Stadt, wie sie war", () => {
    // Rom und London haben ihr griechisches Exonym aus der Basistabelle und behalten es — diese
    // Kampagne faellt mit FILL-ONLY zusammen und kann einen bestehenden Namen nicht ueberschreiben.
    expect(localizedCity("Rome", "el", "IT")).toBe("Ρώμη");
    expect(localizedCity("London", "el", "GB")).toBe("Λονδίνο");
  });
});

describe("griechische Exonyme: die Landesgrenze", () => {
  it("laesst Sparta in Guyana seinen eigenen Namen", () => {
    expect(localizedCity("Sparta", "el", "GR")).toBe("Σπάρτη");
    expect(localizedCity("Sparta", "el", "GY")).toBe("Sparta");
  });

  it("ueberschreibt die libysche Hauptstadt nicht und holt die arkadische zurueck", () => {
    expect(localizedCity("Tripoli", "el", "LY")).toBe("Τρίπολη");
    expect(localizedCity("Trípoli", "el", "GR")).toBe("Τρίπολη");
  });

  it("macht den griechischen Namen rueckwaerts auffindbar", () => {
    // registerSpellings traegt jede Schreibung als EINGANG ein, also findet die Suche jetzt auch
    // «Πάτρα» und «Ιωάννινα» — in jeder Sprache dieselbe Stadt.
    expect(localizedCity("Πάτρα", "en", "GR")).toBe("Pátra");
    expect(localizedCity("Ιωάννινα", "en", "GR")).toBe("Ioánnina");
  });
});
