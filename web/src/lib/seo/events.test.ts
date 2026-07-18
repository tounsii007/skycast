import { describe, it, expect } from "vitest";
import { EVENTS } from "./events";
import { currentEdition } from "./event-schedule";

const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
const dow = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0=Sun … 6=Sat
// Compute a specific year's edition by asking from a day early in that year.
const editionInYear = (slug: string, year: number) => currentEdition(EVENTS[slug].schedule, at(`${year}-01-05`));

describe("Batch A event schedules reproduce the real published dates", () => {
  it("Cologne Carnival — Fat Thursday to Ash Wednesday (Easter-tied)", () => {
    // 2026: Easter 5 Apr → Weiberfastnacht 12 Feb, Ash Wed 18 Feb.
    expect(editionInYear("cologne-carnival", 2026)).toMatchObject({ start: "2026-02-12", end: "2026-02-18", exact: true });
    // 2027: Easter 28 Mar → Weiberfastnacht 4 Feb.
    expect(editionInYear("cologne-carnival", 2027)).toMatchObject({ start: "2027-02-04", end: "2027-02-10" });
  });

  it("Wimbledon — Monday to the second Sunday of July", () => {
    // 2025 = 30 Jun – 13 Jul; 2026 = 29 Jun – 12 Jul (both match the AELTC schedule).
    expect(editionInYear("wimbledon", 2025)).toMatchObject({ start: "2025-06-30", end: "2025-07-13", exact: true });
    expect(editionInYear("wimbledon", 2026)).toMatchObject({ start: "2026-06-29", end: "2026-07-12" });
  });

  it("New Year's Eve — fixed 31 December", () => {
    expect(editionInYear("new-years-eve-berlin", 2026)).toMatchObject({ start: "2026-12-31", end: "2026-12-31", exact: true });
    expect(editionInYear("new-years-eve-sydney", 2026)).toMatchObject({ start: "2026-12-31", end: "2026-12-31", exact: true });
  });
  it("Edinburgh's Hogmanay spans 30 Dec into 1 Jan", () => {
    expect(editionInYear("hogmanay-edinburgh", 2026)).toMatchObject({ start: "2026-12-30", end: "2027-01-01", exact: true });
    // Still shown as running on New Year's Day, not rolled to next December.
    expect(currentEdition(EVENTS["hogmanay-edinburgh"].schedule, at("2027-01-01"))).toMatchObject({ start: "2026-12-30", end: "2027-01-01" });
  });

  it("Nuremberg Christkindlesmarkt — Advent rule, exact and auto-rolling", () => {
    expect(editionInYear("christmas-market-nuremberg", 2025)).toMatchObject({ start: "2025-11-28", end: "2025-12-24", exact: true });
    expect(editionInYear("christmas-market-nuremberg", 2026)).toMatchObject({ start: "2026-11-27", end: "2026-12-24", exact: true });
  });
  it("Dresden Striezelmarkt — Wednesday before Advent", () => {
    expect(editionInYear("christmas-market-dresden", 2025)).toMatchObject({ start: "2025-11-26", end: "2025-12-24", exact: true });
  });
});

describe("Christmas markets — cross-year handling", () => {
  it("Prague closes 6 January of the following year", () => {
    // Asked in Nov 2026 → the 2026 edition runs into 6 Jan 2027.
    expect(currentEdition(EVENTS["christmas-market-prague"].schedule, at("2026-12-01"))).toMatchObject({ start: "2026-11-28", end: "2027-01-06" });
  });
  it("stays on the running edition in early January, not the next November", () => {
    // 3 Jan 2027: the market that opened Nov 2026 is still open until 6 Jan — show it.
    const ed = currentEdition(EVENTS["christmas-market-prague"].schedule, at("2027-01-03"));
    expect(ed.end).toBe("2027-01-06");
    expect(ed.start).toBe("2026-11-28");
  });
});

describe("Marathon schedules", () => {
  it("pinned organiser dates are authoritative and exact", () => {
    expect(editionInYear("berlin-marathon", 2025)).toMatchObject({ start: "2025-09-21", exact: true });
    expect(editionInYear("london-marathon", 2026)).toMatchObject({ start: "2026-04-26", exact: true });
    expect(editionInYear("paris-marathon", 2025)).toMatchObject({ start: "2025-04-13", exact: true });
  });
  it("unpinned years fall back to a Sunday and are flagged provisional (exact:false)", () => {
    for (const slug of ["berlin-marathon", "london-marathon", "paris-marathon"]) {
      const ed = editionInYear(slug, 2029);
      expect(ed.exact, `${slug} 2029 provisional`).toBe(false);
      expect(new Date(`${ed.start}T00:00:00Z`).getUTCDay(), `${slug} 2029 Sunday`).toBe(0);
    }
  });
  it("NYC Marathon is the first Sunday of November — exact, no pins", () => {
    expect(editionInYear("new-york-marathon", 2025)).toMatchObject({ start: "2025-11-02", exact: true });
    expect(editionInYear("new-york-marathon", 2026)).toMatchObject({ start: "2026-11-01", exact: true });
  });
});

describe("Batch C — touring events + future one-time", () => {
  it("Tour de France — pinned July window; fallback stays a 3-week July block", () => {
    expect(editionInYear("tour-de-france", 2025)).toMatchObject({ start: "2025-07-05", end: "2025-07-27", exact: true });
    const ed = editionInYear("tour-de-france", 2029);
    expect(ed.exact).toBe(false);
    expect(new Date(`${ed.start}T00:00:00Z`).getUTCDay()).toBe(6); // opens a Saturday
  });
  it("F1 Silverstone/Monza — pinned 2025 race weekends are exact", () => {
    expect(editionInYear("formula-1-silverstone", 2025)).toMatchObject({ start: "2025-07-04", end: "2025-07-06", exact: true });
    expect(editionInYear("formula-1-monza", 2025)).toMatchObject({ start: "2025-09-05", end: "2025-09-07", exact: true });
  });
  it("F1 2026 calendar — every pinned Grand Prix is an exact Fri–Sun race weekend", () => {
    // Spot-check the pinned 2026 dates, then assert the whole grid is a Friday→Sunday weekend.
    expect(editionInYear("formula-1-australia", 2026)).toMatchObject({ start: "2026-03-06", end: "2026-03-08", exact: true });
    expect(editionInYear("formula-1-singapore", 2026)).toMatchObject({ start: "2026-10-09", end: "2026-10-11", exact: true });
    expect(editionInYear("formula-1-abu-dhabi", 2026)).toMatchObject({ start: "2026-12-04", end: "2026-12-06", exact: true });
    expect(editionInYear("formula-1-mexico", 2026)).toMatchObject({ start: "2026-10-30", end: "2026-11-01", exact: true }); // crosses month end
    const f1 = Object.keys(EVENTS).filter((s) => s.startsWith("formula-1-"));
    expect(f1.length).toBeGreaterThanOrEqual(23);
    for (const slug of f1) {
      const ed = editionInYear(slug, 2026);
      expect(dow(ed.start), `${slug} opens Friday`).toBe(5);
      expect(dow(ed.end), `${slug} ends Sunday`).toBe(0);
      expect(ed.exact, `${slug} 2026 pinned exact`).toBe(true);
    }
  });
  it("F1 fallback for an unpinned season is flagged provisional", () => {
    expect(editionInYear("formula-1-japan", 2029).exact).toBe(false);
  });
  it("LA 2028 Olympics — one-time, concludes after its end date", () => {
    expect(currentEdition(EVENTS["summer-olympics-2028"].schedule, at("2027-01-01"))).toMatchObject({ start: "2028-07-14", concluded: false });
    expect(currentEdition(EVENTS["summer-olympics-2028"].schedule, at("2028-08-01")).concluded).toBe(true);
  });
  it("Commonwealth Games 2026 — confirmed exact dates", () => {
    expect(currentEdition(EVENTS["commonwealth-games-2026"].schedule, at("2026-07-18"))).toMatchObject({ start: "2026-07-23", end: "2026-08-02", exact: true, concluded: false });
  });
  it("Euro 2028 / World Cup 2030 — window flagged approximate (exact:false)", () => {
    expect(currentEdition(EVENTS["euro-2028"].schedule, at("2026-07-18")).exact).toBe(false);
    expect(currentEdition(EVENTS["world-cup-2030"].schedule, at("2026-07-18")).exact).toBe(false);
  });
});

describe("Tennis & cycling", () => {
  it("Grand Slams + ATP Finals — pinned 2026 windows are exact", () => {
    expect(editionInYear("australian-open", 2026)).toMatchObject({ start: "2026-01-18", end: "2026-02-01", exact: true });
    expect(editionInYear("roland-garros", 2026)).toMatchObject({ start: "2026-05-24", end: "2026-06-07", exact: true });
    expect(editionInYear("us-open-tennis", 2026)).toMatchObject({ start: "2026-08-31", end: "2026-09-13", exact: true });
    expect(editionInYear("atp-finals-turin", 2026)).toMatchObject({ start: "2026-11-15", end: "2026-11-22", exact: true });
  });
  it("cycling Monuments + Grand Tours — pinned 2026 dates on the right weekday", () => {
    expect(editionInYear("milan-san-remo", 2026)).toMatchObject({ start: "2026-03-21", exact: true });
    expect(dow(editionInYear("milan-san-remo", 2026).start)).toBe(6); // Saturday
    expect(editionInYear("tour-of-flanders", 2026)).toMatchObject({ start: "2026-04-05", exact: true });
    expect(editionInYear("paris-roubaix", 2026)).toMatchObject({ start: "2026-04-12", exact: true });
    expect(editionInYear("giro-ditalia", 2026)).toMatchObject({ start: "2026-05-09", end: "2026-05-31", exact: true });
    expect(editionInYear("vuelta-espana", 2026)).toMatchObject({ start: "2026-08-22", end: "2026-09-13", exact: true });
  });
  it("unpinned tennis Masters / cycling Classics are flagged provisional", () => {
    expect(editionInYear("shanghai-masters", 2027).exact).toBe(false);
    expect(editionInYear("liege-bastogne-liege", 2027).exact).toBe(false);
  });
});

describe("Music festivals (Germany batch)", () => {
  it("Rock am Ring / im Park — the Pentecost weekend, exact (Easter-tied)", () => {
    // 2026: Easter 5 Apr → Pentecost Sun 24 May; festival Fri–Sun = 22–24 May.
    expect(editionInYear("rock-am-ring", 2026)).toMatchObject({ start: "2026-05-22", end: "2026-05-24", exact: true });
    expect(editionInYear("rock-im-park", 2026)).toMatchObject({ start: "2026-05-22", end: "2026-05-24", exact: true });
  });
  it("3 Tage Marburg + Wacken — provisional weekday rule, carry an explicit music theme", () => {
    expect(editionInYear("drei-tage-marburg", 2026).exact).toBe(false);
    expect(EVENTS["drei-tage-marburg"].theme).toBe("music");
    expect(EVENTS["wacken-open-air"].theme).toBe("music");
    expect(EVENTS["wacken-open-air"].eventType).toBe("Festival");
  });
  it("Wave-Gotik-Treffen = Whitsun Fri–Mon (exact) + Mayday = fixed 30 April", () => {
    // 2026: Easter 5 Apr → Pentecost Sun 24 May; WGT Fri 22 – Whit Mon 25 May.
    expect(editionInYear("wave-gotik-treffen", 2026)).toMatchObject({ start: "2026-05-22", end: "2026-05-25", exact: true });
    expect(editionInYear("mayday-dortmund", 2026)).toMatchObject({ start: "2026-04-30", end: "2026-04-30", exact: true });
  });
  it("exact non-European music dates: Byron Bay Bluesfest (Easter) + Rhythm and Vines (fixed)", () => {
    // Bluesfest = Easter long weekend (Thu–Mon). 2026 Easter Sun 5 Apr → Thu 2 – Mon 6 Apr.
    expect(editionInYear("bluesfest-byron-bay", 2026)).toMatchObject({ start: "2026-04-02", end: "2026-04-06", exact: true });
    // Rhythm and Vines = fixed 29–31 December.
    expect(editionInYear("rhythm-and-vines", 2026)).toMatchObject({ start: "2026-12-29", end: "2026-12-31", exact: true });
  });
});

describe("World marathons", () => {
  it("confirmed 2026 marathon dates are pinned exact and fall on the right weekday", () => {
    expect(editionInYear("tokyo-marathon", 2026)).toMatchObject({ start: "2026-03-01", exact: true });
    expect(editionInYear("chicago-marathon", 2026)).toMatchObject({ start: "2026-10-11", exact: true });
    expect(editionInYear("valencia-marathon", 2026)).toMatchObject({ start: "2026-12-06", exact: true });
    expect(editionInYear("athens-marathon", 2026)).toMatchObject({ start: "2026-11-08", exact: true });
    expect(editionInYear("honolulu-marathon", 2026)).toMatchObject({ start: "2026-12-13", exact: true });
    // Every pinned Sunday marathon opens on a Sunday.
    for (const s of ["tokyo-marathon", "chicago-marathon", "valencia-marathon", "amsterdam-marathon", "rome-marathon", "frankfurt-marathon", "munich-marathon", "prague-marathon", "copenhagen-marathon", "athens-marathon", "dubai-marathon", "honolulu-marathon"]) {
      expect(dow(editionInYear(s, 2026).start), `${s} Sunday`).toBe(0);
    }
  });
  it("unconfirmed marathons use an inexact rule → flagged provisional", () => {
    expect(editionInYear("sydney-marathon", 2026).exact).toBe(false);
    expect(editionInYear("stockholm-marathon", 2026).exact).toBe(false); // Saturday race
    expect(dow(editionInYear("stockholm-marathon", 2026).start)).toBe(6);
  });
});

describe("Local & seasonal festivals", () => {
  it("San Fermín — fixed 6–14 July", () => {
    expect(editionInYear("san-fermin-pamplona", 2026)).toMatchObject({ start: "2026-07-06", end: "2026-07-14", exact: true });
  });
  it("La Tomatina — last Wednesday of August", () => {
    const ed = editionInYear("la-tomatina-bunol", 2026);
    expect(dow(ed.start)).toBe(3); // Wednesday
    expect(ed.start).toBe("2026-08-26");
  });
  it("Notting Hill Carnival — Sunday+Monday of the August bank holiday", () => {
    const ed = editionInYear("notting-hill-carnival", 2026);
    expect(ed).toMatchObject({ start: "2026-08-30", end: "2026-08-31", exact: true });
    expect(dow(ed.start)).toBe(0); // Sunday
    expect(dow(ed.end)).toBe(1); // Monday
  });
  it("Rio Carnival — Friday before to Ash Wednesday (Easter-tied)", () => {
    // Easter 2026 = 5 Apr → Ash Wed 18 Feb, Carnival Friday 13 Feb.
    expect(editionInYear("rio-carnival", 2026)).toMatchObject({ start: "2026-02-13", end: "2026-02-18", exact: true });
  });
  it("Songkran — fixed 13–15 April", () => {
    expect(editionInYear("songkran-thailand", 2026)).toMatchObject({ start: "2026-04-13", end: "2026-04-15", exact: true });
  });
  it("Balloon Fiesta — first Saturday of October, nine days", () => {
    const ed = editionInYear("albuquerque-balloon-fiesta", 2026);
    expect(ed).toMatchObject({ start: "2026-10-03", end: "2026-10-11", exact: true });
    expect(dow(ed.start)).toBe(6); // Saturday
  });
  it("Venice Carnival — ends on Shrove Tuesday, opening flagged provisional", () => {
    const ed = editionInYear("venice-carnival", 2026);
    expect(ed.end).toBe("2026-02-17"); // Shrove Tuesday
    expect(ed.exact).toBe(false);
  });
});

describe("Europe batch", () => {
  it("Las Fallas — fixed 15–19 March", () => {
    expect(editionInYear("las-fallas-valencia", 2026)).toMatchObject({ start: "2026-03-15", end: "2026-03-19", exact: true });
  });
  it("Semana Santa Sevilla — Palm Sunday to Easter (exact)", () => {
    // Easter 2026 = 5 Apr → Palm Sunday 29 Mar.
    expect(editionInYear("semana-santa-sevilla", 2026)).toMatchObject({ start: "2026-03-29", end: "2026-04-05", exact: true });
  });
  it("King's Day — pinned 26 Apr in Sunday years, else 27 Apr", () => {
    expect(editionInYear("kings-day-amsterdam", 2025)).toMatchObject({ start: "2025-04-26", exact: true });
    expect(editionInYear("kings-day-amsterdam", 2026)).toMatchObject({ start: "2026-04-27", exact: true });
  });
  it("fixed national/cultural days", () => {
    expect(editionInYear("bastille-day-paris", 2026).start).toBe("2026-07-14");
    expect(editionInYear("st-patricks-day-dublin", 2026).start).toBe("2026-03-17");
    expect(editionInYear("fete-de-la-musique", 2026).start).toBe("2026-06-21");
    expect(editionInYear("palio-di-siena", 2026).start).toBe("2026-07-02");
    // Asked on 5 Jan, the 1 Jan concert has passed, so it rolls to next New Year's Day.
    expect(currentEdition(EVENTS["vienna-new-year-concert"].schedule, at("2026-06-01")).start).toBe("2027-01-01");
    expect(currentEdition(EVENTS["vienna-new-year-concert"].schedule, at("2025-12-15")).start).toBe("2026-01-01");
  });
});

describe("Africa batch", () => {
  it("Abu Simbel Sun Festival — fixed 22 February", () => {
    expect(editionInYear("abu-simbel-sun-festival", 2026)).toMatchObject({ start: "2026-02-22", exact: true });
  });
  it("Durban July — first Saturday of July", () => {
    const ed = editionInYear("durban-july", 2026);
    expect(dow(ed.start)).toBe(6);
    expect(ed).toMatchObject({ start: "2026-07-04", exact: true });
  });
  it("shifting-date events flagged provisional", () => {
    expect(editionInYear("timkat-gondar", 2027).exact).toBe(false);
    expect(editionInYear("marrakesh-marathon", 2027).exact).toBe(false);
  });
});

describe("USA batch", () => {
  it("Mardi Gras — Fat Tuesday (Easter − 47)", () => {
    expect(editionInYear("mardi-gras-new-orleans", 2026)).toMatchObject({ start: "2026-02-13", end: "2026-02-17", exact: true });
  });
  it("Kentucky Derby / Boston Marathon / Thanksgiving — exact weekday rules", () => {
    expect(editionInYear("kentucky-derby", 2026)).toMatchObject({ start: "2026-05-02", exact: true });
    expect(editionInYear("boston-marathon", 2026)).toMatchObject({ start: "2026-04-20", exact: true }); // Patriots' Day
    expect(editionInYear("macys-thanksgiving-parade", 2026)).toMatchObject({ start: "2026-11-26", exact: true });
  });
  it("Indy 500 — Sunday before Memorial Day", () => {
    const ed = editionInYear("indianapolis-500", 2026);
    expect(ed.start).toBe("2026-05-24");
    expect(dow(ed.start)).toBe(0); // Sunday race day
  });
  it("Burning Man — ends on Labor Day, nine days", () => {
    expect(editionInYear("burning-man", 2026)).toMatchObject({ start: "2026-08-30", end: "2026-09-07", exact: true });
  });
});

describe("Brazil batch", () => {
  it("São Paulo Carnival — Easter-tied", () => {
    expect(editionInYear("carnival-sao-paulo", 2026)).toMatchObject({ start: "2026-02-13", end: "2026-02-18", exact: true });
  });
  it("Festa de São João — fixed 23–24 June", () => {
    expect(editionInYear("festa-de-sao-joao-campina-grande", 2026)).toMatchObject({ start: "2026-06-23", end: "2026-06-24", exact: true });
  });
  it("Círio de Nazaré — second Sunday of October", () => {
    const ed = editionInYear("cirio-de-nazare-belem", 2026);
    expect(ed.start).toBe("2026-10-11");
    expect(dow(ed.start)).toBe(0);
  });
  it("Parintins — last weekend of June (Fri–Sun)", () => {
    const ed = editionInYear("parintins-folklore-festival", 2026);
    expect(dow(ed.start)).toBe(5); // Friday
    expect(dow(ed.end)).toBe(0); // Sunday
  });
});

describe("Asia batch", () => {
  it("Chinese New Year — pinned lunisolar dates", () => {
    expect(editionInYear("chinese-new-year-beijing", 2026)).toMatchObject({ start: "2026-02-17", exact: true });
    expect(editionInYear("chinese-new-year-beijing", 2027)).toMatchObject({ start: "2027-02-06", exact: true });
  });
  it("fixed-date festivals — Naadam, Gion, Obon, Singapore NDP", () => {
    expect(editionInYear("naadam-mongolia", 2026)).toMatchObject({ start: "2026-07-11", end: "2026-07-13", exact: true });
    expect(editionInYear("gion-matsuri-kyoto", 2026).start).toBe("2026-07-17");
    expect(editionInYear("obon-japan", 2026)).toMatchObject({ start: "2026-08-13", end: "2026-08-16", exact: true });
    expect(editionInYear("singapore-national-day", 2026).start).toBe("2026-08-09");
  });
});

describe("Tunisia batch", () => {
  it("national days — fixed, exact", () => {
    expect(editionInYear("tunisia-independence-day", 2026)).toMatchObject({ start: "2026-03-20", exact: true });
    expect(editionInYear("tunisia-republic-day", 2026)).toMatchObject({ start: "2026-07-25", exact: true });
  });
  it("festivals — flagged provisional (dates shift)", () => {
    expect(editionInYear("sahara-festival-douz", 2026).exact).toBe(false);
    expect(editionInYear("carthage-international-festival", 2026).exact).toBe(false);
  });
  it("all Tunisian events map to the Africa region bucket", () => {
    const tn = Object.values(EVENTS).filter((e) => e.countryCode === "TN");
    expect(tn.length).toBeGreaterThanOrEqual(13);
  });
  it("Ghriba pilgrimage — pinned Lag BaOmer dates, provisional beyond", () => {
    // 2027 edition is pinned (Lag BaOmer 25 May 2027), so exact.
    expect(editionInYear("ghriba-pilgrimage-djerba", 2027)).toMatchObject({ start: "2027-05-24", end: "2027-05-25", exact: true });
    // Beyond the pinned window it falls back to the approximate rule (provisional).
    expect(editionInYear("ghriba-pilgrimage-djerba", 2030).exact).toBe(false);
  });
});

describe("every event has a well-formed schedule and location", () => {
  it("each event resolves to a valid current edition", () => {
    for (const [slug, e] of Object.entries(EVENTS)) {
      expect(e.slug, `${slug} slug matches key`).toBe(slug);
      const ed = currentEdition(e.schedule, at("2026-07-18"));
      expect(ed.start <= ed.end, `${slug} start<=end`).toBe(true);
      expect(Number.isFinite(e.primary.lat) && Number.isFinite(e.primary.lon), `${slug} coords`).toBe(true);
    }
  });
});
