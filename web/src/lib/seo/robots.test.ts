import { describe, it, expect } from "vitest";
import { seoRobots, cityDataRobots, cityIndexRobots, microNicheRobots, microNicheGate, SECONDARY_CITY_MIN_POP, MICRO_NICHE_MIN_POP, LOCALIZED_SECONDARY_MIN_POP, ADMIN_LANG_SECONDARY_MIN_POP, primaryCityRobots, citySecondaryIndexable, isNumberedDistrictSlug } from "./robots";
import { PRIMARY_CITY_MIN_POP } from "./place-format";

describe("seoRobots — population-aware noindex gate", () => {
  it("returns undefined (indexable, inherits the site default) at/above the threshold", () => {
    // Gegen die KONSTANTE gemessen, nicht gegen eine getippte Zahl: als der Boden am 07.09.2026
    // von 2.000 auf 20.000 stieg, war dieser Test die einzige Stelle, die den alten Wert noch
    // als "indexierbar" behauptete — und sie haette es nach der naechsten Anhebung wieder getan.
    expect(seoRobots(PRIMARY_CITY_MIN_POP)).toBeUndefined();
    expect(seoRobots(PRIMARY_CITY_MIN_POP * 5)).toBeUndefined();
  });

  it("returns EXACTLY {index:false, follow:true} below the threshold", () => {
    // Guard against a catastrophic flip: index MUST stay false (don't flood the index
    // with thin pages) and follow MUST stay true (still crawl their internal links).
    expect(seoRobots(PRIMARY_CITY_MIN_POP - 1)).toEqual({ index: false, follow: true });
    expect(seoRobots(0)).toEqual({ index: false, follow: true });
  });

  it("treats the threshold as INCLUSIVE (>=)", () => {
    expect(seoRobots(500, 500)).toBeUndefined(); // exactly at → indexed
    expect(seoRobots(499, 500)).toEqual({ index: false, follow: true });
  });

  it("supports an explicit lower threshold for deliberately curated routes", () => {
    expect(seoRobots(1, 1)).toBeUndefined();
    expect(seoRobots(0, 1)).toEqual({ index: false, follow: true });
  });

  it("default threshold matches the primary city release floor", () => {
    expect(seoRobots(PRIMARY_CITY_MIN_POP)).toBeUndefined();
    expect(seoRobots(PRIMARY_CITY_MIN_POP - 1)).toEqual({ index: false, follow: true });
  });

  it("fails SAFE (noindex) for a NaN / negative population", () => {
    expect(seoRobots(Number.NaN)).toEqual({ index: false, follow: true });
    expect(seoRobots(-5)).toEqual({ index: false, follow: true });
  });
});

describe("cityIndexRobots — value-aware secondary-page gate (wires the Index Value Score)", () => {
  it("behaves EXACTLY like seoRobots for a NON-shadowed city (never de-indexes a normal city)", () => {
    // A big non-shadowed city indexes; a sub-threshold one is gated — same as the pop gate.
    expect(cityIndexRobots({ pop: 500_000 })).toBeUndefined();
    expect(SECONDARY_CITY_MIN_POP).toBe(50_000);
    expect(cityIndexRobots({ pop: 50_000 })).toBeUndefined();
    expect(cityIndexRobots({ pop: 49_999 })).toEqual({ index: false, follow: true });
  });

  it("keeps qualifying 50k+ cities indexable across the value-score calibration band", () => {
    for (const pop of [50_000, 75_000, 120_000]) {
      expect(cityIndexRobots({ pop }), `pop ${pop} must stay indexable`).toBeUndefined();
    }
  });

  it("forces noindex,follow for a SHADOWED near-duplicate place regardless of population", () => {
    // Shadowed → Index Value Score tier D → out of the index (its /weather page canonicalizes
    // to a region-qualified URL; the secondary near-duplicates must not multiply into the index).
    expect(cityIndexRobots({ pop: 1_000_000, shadowed: true })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ pop: 800, shadowed: true })).toEqual({ index: false, follow: true });
  });

  it("still gates a sub-threshold shadowed OR non-shadowed place (noindex)", () => {
    expect(cityIndexRobots({ pop: 100 })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ pop: 100, shadowed: true })).toEqual({ index: false, follow: true });
  });
});

describe("cityDataRobots — value plus substantive-data gate", () => {
  it("indexes only when both the city and its page data qualify", () => {
    expect(cityDataRobots({ pop: 50_000 }, true)).toBeUndefined();
    expect(cityDataRobots({ pop: 50_000 }, false)).toEqual({ index: false, follow: true });
  });

  it("cannot override a population or shadowed-place noindex", () => {
    expect(cityDataRobots({ pop: 499 }, true)).toEqual({ index: false, follow: true });
    expect(cityDataRobots({ pop: 50_000, shadowed: true }, true)).toEqual({ index: false, follow: true });
  });
});

describe("microNicheRobots — the family is retired (retired-views.ts, 16.09.2026)", () => {
  it("answers noindex,follow even for a top city with data, in every language", () => {
    for (const lang of ["en", "de", "ja"]) {
      expect(microNicheRobots({ pop: 5_000_000 }, true, lang)).toEqual({ index: false, follow: true });
    }
  });
});

describe("microNicheGate — hard crawl-budget floor for the thin-demand routes", () => {
  it("floor is much higher than the secondary route floor", () => {
    expect(MICRO_NICHE_MIN_POP).toBe(300_000);
    expect(MICRO_NICHE_MIN_POP).toBeGreaterThan(SECONDARY_CITY_MIN_POP);
  });

  it("indexes only a genuine top city that also has data", () => {
    expect(microNicheGate({ pop: 300_000 }, true)).toBeUndefined();
    expect(microNicheGate({ pop: 1_000_000 }, true)).toBeUndefined();
  });

  it("treats the population floor as INCLUSIVE (>=) and gates just below it", () => {
    expect(microNicheGate({ pop: 300_000 }, true)).toBeUndefined();
    expect(microNicheGate({ pop: 299_999 }, true)).toEqual({ index: false, follow: true });
  });

  it("holds a LOCALIZED twin to the same 500k floor as the secondary verticals", () => {
    // Until 21.08.2026 the micro-niche twins were gated at 300k in every language — a LOWER bar
    // than the 500k the far broader secondary verticals apply to theirs, which is backwards.
    const midsize = { pop: 350_000 };
    expect(microNicheGate(midsize, true, "en"), "English is unchanged").toBeUndefined();
    expect(microNicheGate(midsize, true, "de")).toEqual({ index: false, follow: true });
    expect(microNicheGate(midsize, true, "ja")).toEqual({ index: false, follow: true });
    // Above the localized floor every language indexes again.
    expect(microNicheGate({ pop: 500_000 }, true, "de")).toBeUndefined();
    // The default stays English, so an un-migrated caller cannot silently de-index itself.
    expect(microNicheGate(midsize, true)).toBeUndefined();
  });

  it("still applies the English floor first, whatever the language", () => {
    expect(microNicheGate({ pop: 200_000 }, true, "de")).toEqual({ index: false, follow: true });
    expect(microNicheGate({ pop: 200_000 }, true, "en")).toEqual({ index: false, follow: true });
  });

  it("gates a substantial 50k+ city that the secondary routes WOULD index", () => {
    // Deliberately stricter: a city big enough for /air-quality is still too small for a
    // micro-niche page, so crawl equity stays on the strong pages.
    expect(cityDataRobots({ pop: 120_000 }, true)).toBeUndefined();
    expect(microNicheGate({ pop: 120_000 }, true)).toEqual({ index: false, follow: true });
  });

  it("does NOT grant the admin-seat exemption — a tiny district capital stays noindex", () => {
    // cityIndexRobots would index this by administrative STATUS; the micro-niche gate must not.
    expect(microNicheGate({ pop: 5_000 }, true)).toEqual({ index: false, follow: true });
  });

  it("forces noindex for a shadowed place regardless of population", () => {
    expect(microNicheGate({ pop: 2_000_000, shadowed: true }, true)).toEqual({ index: false, follow: true });
  });

  it("noindexes a qualifying top city when its page data is unavailable", () => {
    expect(microNicheGate({ pop: 1_000_000 }, false)).toEqual({ index: false, follow: true });
  });

  it("fails SAFE (noindex) for a NaN population", () => {
    expect(microNicheGate({ pop: Number.NaN }, true)).toEqual({ index: false, follow: true });
  });
});

describe("generic district labels are not places", () => {
  const d = (over: Record<string, unknown> = {}) =>
    ({ pop: 127813, slug: "innenstadt", featureCode: "PPLX", ...over }) as Parameters<typeof cityIndexRobots>[0];

  it("noindexes a positional district label whatever its population", () => {
    // Frankfurt's centre carries 127,813 inhabitants and would clear every value check.
    expect(cityIndexRobots(d())).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(d({ slug: "stadtmitte", pop: 21841 }))).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(d({ slug: "sudstadt", pop: 40557 }))).toEqual({ index: false, follow: true });
  });

  it("requires the PPLX feature code — a real town of that name keeps its page", () => {
    // "Centro"/"Zentrum" exist as genuine settlements; only the district record is gated.
    expect(cityIndexRobots(d({ slug: "zentrum", featureCode: "PPL" }))).toBeUndefined();
    expect(cityIndexRobots(d({ slug: "altstadt", featureCode: "PPLA2" }))).toBeUndefined();
  });

  it("leaves other PPLX sections alone — Manhattan is PPLX too", () => {
    expect(cityIndexRobots(d({ slug: "manhattan", pop: 1_500_000 }))).toBeUndefined();
    // 20,000 would fail on the ordinary 50k secondary floor, which says nothing about this gate —
    // so the second case is checked above that floor.
    expect(cityIndexRobots(d({ slug: "bayswater", pop: 80000 }))).toBeUndefined();
  });
  it("noindexes a BARE ordinal district — it names no place and is not even unique", () => {
    // Bucharest's Sector 3 holds 385,439 people; the page would be titled "Weather in Sector 3".
    expect(cityIndexRobots(d({ slug: "sector-3", pop: 385439 }))).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(d({ slug: "15e-arrondissement", pop: 227746 }))).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(d({ slug: "stadtbezirk-3", pop: 122547 }))).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(d({ slug: "circoscrizione", pop: 60000 }))).toEqual({ index: false, follow: true });
  });

  it("keeps the QUALIFIED form of the same district — that one is a real query", () => {
    // The store holds both "13e Arrondissement" and "Paris 13e Arrondissement"; only the bare
    // one is dropped, so the page people actually search for survives the gate.
    expect(cityIndexRobots(d({ slug: "paris-13e-arrondissement", pop: 177833 }))).toBeUndefined();
    expect(cityIndexRobots(d({ slug: "marseille-13e-arrondissement", pop: 92261 }))).toBeUndefined();
    expect(cityIndexRobots(d({ slug: "sector-3-bucuresti", pop: 385439 }))).toBeUndefined();
  });

  it("does not catch real places whose name merely starts that way", () => {
    // District Heights (MD) and Districtville are settlements, not positional labels.
    expect(cityIndexRobots(d({ slug: "district-heights", pop: 60000 }))).toBeUndefined();
    expect(cityIndexRobots(d({ slug: "sectorul-agricol-ilfov", pop: 60000 }))).toBeUndefined();
  });

  it("catches a NUMBERED label even without a feature code — the bare-slug routes have none", () => {
    // /resolve-place carries no feature_code, so /best-time-to-visit/sector-3 was indexable while
    // the identical slug was noindexed on every country/city route (measured 06.09.2026).
    expect(cityIndexRobots({ pop: 385439, slug: "sector-3" })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ pop: 227746, slug: "15e-arrondissement" })).toEqual({ index: false, follow: true });
  });

  it("still needs the feature code for a NAMED label — those are real town names", () => {
    // Ciudad Vieja (Guatemala) and Old Town (Maine) are settlements; without PPLX they stay.
    expect(cityIndexRobots({ pop: 60000, slug: "ciudad-vieja" })).toBeUndefined();
    expect(cityIndexRobots({ pop: 60000, slug: "old-town" })).toBeUndefined();
  });

  it("requires a digit, so a place literally called Sector keeps its page", () => {
    // /weather/india/sector is a real settlement and answered indexable in the same sweep.
    expect(isNumberedDistrictSlug("sector")).toBe(false);
    expect(isNumberedDistrictSlug("district")).toBe(false);
    expect(isNumberedDistrictSlug("sector-3")).toBe(true);
    expect(isNumberedDistrictSlug("13e-arrondissement")).toBe(true);
    // Anchored at both ends: the qualified form is a real query and must not match.
    expect(isNumberedDistrictSlug("paris-13e-arrondissement")).toBe(false);
  });
});

describe("microNicheGate — the district rule reaches this family too", () => {
  it("noindexes a numbered district that clears the 300k floor", () => {
    // Bucharest Sector 3 (385,439) and Sector 6 (371,060) cleared MICRO_NICHE_MIN_POP and were
    // the only indexable district pages left on the site (measured 06.09.2026, 6 URLs).
    expect(microNicheGate({ pop: 385_439, slug: "sector-3" }, true)).toEqual({ index: false, follow: true });
    expect(microNicheGate({ pop: 371_060, slug: "sector-6", featureCode: "PPLX" }, true)).toEqual({ index: false, follow: true });
  });

  it("leaves an ordinary top city untouched", () => {
    expect(microNicheGate({ pop: 385_439, slug: "bucuresti" }, true)).toBeUndefined();
  });
});

describe("primaryCityRobots — a shadowed twin is a second town, not a duplicate", () => {
  const twin = (o: Partial<Parameters<typeof primaryCityRobots>[0]> = {}) =>
    ({ pop: 27484, shadowed: true, region: "hesse", featureCode: "PPLA3", ...o });

  it("indexes a substantial twin on its region-qualified page", () => {
    // Hesse's Friedberg (27,484) had no indexable page anywhere: the bare URL is Bavaria's,
    // and this one was noindex. The titles now differ, so they are not duplicates.
    expect(primaryCityRobots(twin(), true)).toBeUndefined();
  });

  it("still holds back a small twin — it lives on a query it cannot win", () => {
    expect(primaryCityRobots(twin({ pop: 9000 }), true)).toEqual({ index: false, follow: true });
  });

  it("needs a region: without one there is no page of its own to index", () => {
    expect(primaryCityRobots(twin({ region: undefined }), true)).toEqual({ index: false, follow: true });
  });

  it("still refuses when the forecast is missing", () => {
    expect(primaryCityRobots(twin(), false)).toEqual({ index: false, follow: true });
  });

  it("changes nothing for an ordinary city", () => {
    const city = { pop: 30000, shadowed: false, featureCode: "PPL" };
    expect(primaryCityRobots(city, true)).toEqual(cityDataRobots(city, true, PRIMARY_CITY_MIN_POP));
    const tiny = { pop: 500, shadowed: false, featureCode: "PPL" };
    expect(primaryCityRobots(tiny, true)).toEqual({ index: false, follow: true });
  });

  it("does NOT leak into the secondary verticals, where the twin really would multiply", () => {
    // ~16 near-duplicate pages per language is what the shadow rule exists to prevent.
    expect(cityDataRobots(twin(), true)).toEqual({ index: false, follow: true });
    expect(citySecondaryIndexable(twin())).toBe(false);
  });
});

/**
 * ── DIE RATSCHE AUF DEN BEIDEN LOKALISIERTEN SCHRANKEN (09.10.2026) ───────────────────────────
 *
 * Beide Kommentarkoepfe in robots.ts nennen das Senken ausdruecklich als vorgesehene
 * Stellschraube — `ADMIN_LANG_SECONDARY_MIN_POP` sogar wortwoertlich („auf 50.000 senken, sobald
 * das Crawl-Budget es traegt"). Diese Ratsche ist die andere Haelfte dieses Satzes: sie haelt
 * fest, was das Crawl-Budget zu dem Zeitpunkt, als zuletzt nachgesehen wurde, tatsaechlich getan
 * hat. Wer die Zahl senkt, muss diesen Test anfassen und liest dabei die Messung.
 *
 * GEMESSEN in der Search Console der Property, Bericht „Seitenindexierung":
 *
 *     02.10.2026    78.780 URLs „Gefunden – zurzeit nicht indexiert"
 *     09.10.2026   137.961 URLs „Gefunden – zurzeit nicht indexiert"     +75 % in SIEBEN TAGEN
 *
 * Daneben am 09.10.: 49.300 indexiert, 214.000 nicht indexiert, davon 70.151 „durch noindex-Tag
 * ausgeschlossen" und 5.531 „gecrawlt – zurzeit nicht indexiert". Die Crawling-Statistik der
 * gleichen Property nennt 856.000 Anfragen im 90-Tage-Fenster, davon 63 % HTML und 51 % zum
 * Zweck „Auffindbarkeit" — also rund 3.000 Entdeckungs-Abrufe am Tag gegen eine Warteschlange,
 * die in derselben Woche um rund 8.450 URLs am TAG gewachsen ist. Die Schlange wird schneller
 * laenger, als sie abgearbeitet wird.
 *
 * Die Bedingung des Kommentars ist damit nicht erfuellt, sondern deutlicher verfehlt als bei
 * seiner Niederschrift. UND der Schritt, den die Property noch vor sich hat, ist schon bezahlt:
 * `ADMIN_LANG_SECONDARY_MIN_POP` ist eingecheckt, aber nicht ausgeliefert — live (v1.39.60) gilt
 * im Maghreb noch die 500k-Schranke. Live gemessen am 09.10.2026 ueber alle 223 geschriebenen
 * Maghreb-Orte (`/fr/uv-index/<land>/<ort>`): 12 indexierbar, 211 auf `noindex, follow` — genau
 * die zwoelf Orte, die der Kommentar an der Konstante vorhersagt. Mit der 100.000er-Stufe werden
 * es 95, also +83 Orte und bei neunzehn Nebenansichten rund +1.600 URLs, die der Deploy ALLEIN
 * in diese Warteschlange legt. Auf 50.000 waeren es 221 Orte: noch einmal +126 und rund +2.400
 * URLs obendrauf.
 *
 * ── GEGENPROBE UEBER FUENF MAERKTE (10.10.2026) ──────────────────────────────────────────────
 *
 * Ein Boden, der nur in dem Markt stimmt, an dem er gemessen wurde, ist keine Regel. Die
 * Vorhersage dieses Modells — eine Nebenansicht ist genau fuer die Orte ab SECONDARY_CITY_MIN_POP
 * indexierbar, wenn die Sprache zum Land passt — wurde deshalb an zwei spaeter gelandeten
 * Schichten geprueft, die bei der ersten Messung noch nicht existierten:
 *
 *     Markt   Zeilen   Haupt index   >= 50k   Neben index   vorhergesagt
 *     SV          75           75        31            31             31
 *     PL          85           85        85            85             85
 *
 * Zweimal exakt. Dazu der Alpenraum (260/260 Haupt, 18 Neben = 18 Orte ab 50k), Nordafrika-EN
 * (283/286 Haupt, 180 Neben = 180 ab 50k) und der Maghreb (12 Neben = die zwoelf ab 500k, weil
 * die 100.000er-Stufe noch nicht ausgeliefert ist). Fuenf Maerkte, kein Widerspruch.
 *
 * WAS DER VERGLEICH ZUSAETZLICH ZEIGT: die Verwaltungssitz-Ausnahme ist NUR im Alpenraum
 * tragend. SV und PL haben NULL Zeilen unter 20.000 — diese Schichten wurden von Anfang an auf
 * der indexierbaren Flaeche geschrieben. Der Alpenraum ist der Ausnahmefall, weil er der einzige
 * ist, der unter den Boden greift (199 von 260 Zeilen), und genau dort traegt der Rang.
 *
 * Senken ist also nicht „dieselbe Regel, nur weiter", solange die erste Haelfte noch nicht
 * ausgeliefert und gemessen ist. Zuerst deployen, dann die Schlange nachmessen, dann entscheiden.
 */
describe("die lokalisierten Schranken stehen fest, bis das Crawl-Budget gemessen etwas anderes sagt", () => {
  it("LOCALIZED_SECONDARY_MIN_POP bleibt bei 500.000", () => {
    expect(LOCALIZED_SECONDARY_MIN_POP).toBe(500_000);
  });

  it("ADMIN_LANG_SECONDARY_MIN_POP bleibt bei 100.000 — die Stufe ist noch nicht ausgeliefert", () => {
    expect(ADMIN_LANG_SECONDARY_MIN_POP).toBe(100_000);
  });

  it("und sie bleibt eine STUFE: strenger als die Sprache vor Ort, milder als die fremde", () => {
    // Die Reihenfolge ist der eigentliche Gegenstand. Eine der drei Zahlen zu verschieben, ohne
    // die Stufung zu brechen, ist erlaubt; die Stufung selbst zu verlieren ist der Fehler, den
    // der Kommentar an der Konstante mit „nicht dadurch loesen, dass man die Stufe wieder
    // entfernt" benennt.
    expect(SECONDARY_CITY_MIN_POP).toBeLessThan(ADMIN_LANG_SECONDARY_MIN_POP);
    expect(ADMIN_LANG_SECONDARY_MIN_POP).toBeLessThan(LOCALIZED_SECONDARY_MIN_POP);
  });
});
