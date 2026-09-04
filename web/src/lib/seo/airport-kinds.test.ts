import { describe, it, expect } from "vitest";
import RAW from "@/lib/airports.json";
import { airportByIata, airportsOf, nearbyAirports, allAirports, allAirportPaths, type AirportKind } from "./airports";
import { AIRPORT_EN, apKindStr, airportKindLabel, KIND_KEYS, NOUN_KINDS } from "./airport-locales";
import { airportLd, airportBreadcrumbLd } from "./jsonld";
import { localizedAirportName } from "./airport-label";
import { isTitleKey, isDescriptionKey } from "./title-clamp";
import { AIRPORT_ALIAS } from "./airport-alias";
import { AIRPORT_LOCALES } from "./airport-locales-data";
import { SEO_LANGS } from "./i18n-seo";
import { clampTitle } from "./title-clamp";
import { canonicalPath } from "./canonical-path";

// The page for QIZ read "Flughafen Bizerte-Sidi (QIZ): Wetter". It is Bizerte Sidi Ahmed AIR
// BASE — and it was not one mislabelled row: 8,606 entries carried no kind at all, so every
// air base, heliport, seaplane base and long-closed field on the site called itself an airport.
// These tests nail down the three things that fixed it, because all three can rot quietly:
// the data, the key lookup, and the promise that a defunct field is never recommended.

const raw = RAW as Record<string, { c: string; n: string; la: number; lo: number; k?: string; o?: string }>;
const KINDS: AirportKind[] = ["mil", "mixed", "heli", "sea", "closed"];
const PLACEHOLDER = /\{[a-zA-Z]+\}/g;
const tokens = (s: string) => (s.match(PLACEHOLDER) || []).sort().join(",");

describe("airport kinds — the dataset", () => {
  it("QIZ is an air base under its full official name", () => {
    const a = airportByIata("qiz")!;
    expect(a.kind).toBe("mil");
    expect(a.name).toBe("Bizerte Sidi Ahmed");
    expect(a.officialName).toBe("Bizerte Sidi Ahmed Air Base");
    // The bug in one line: the old name said nothing, so nothing downstream could.
    expect(a.name).not.toBe("Bizerte-Sidi");
  });

  it("uses only known kinds", () => {
    for (const [iata, e] of Object.entries(raw)) {
      if (e.k) expect(KINDS, `${iata} kind`).toContain(e.k);
    }
  });

  it("classifies a meaningful share and leaves civil airports alone", () => {
    const n = Object.values(raw).filter((e) => e.k).length;
    // 698 at the time of writing. The floor guards against a regenerated dataset silently
    // dropping the field; the ceiling against a widened pattern swallowing civil airports.
    expect(n).toBeGreaterThan(600);
    expect(n).toBeLessThan(1200);
    expect(Object.keys(raw).length - n).toBeGreaterThan(7000);
  });

  it("keeps the checked cases where the audit put them", () => {
    // Verified individually, each one an error class of its own.
    expect(airportByIata("adw")?.kind).toBe("mil"); // "Joint Base" — no "Air Force Base" in the name
    expect(airportByIata("vbg")?.kind).toBe("mil"); // Space Force Base — renamed out of the pattern
    expect(airportByIata("ngu")?.kind).toBe("mil"); // "Naval Station", not "Naval Air Station"
    expect(airportByIata("oka")?.kind).toBe("mixed"); // Naha: you can book a flight there
    expect(airportByIata("goi")?.kind).toBe("mixed"); // Goa / INS Hansa
    expect(airportByIata("kwa")?.kind).toBe("mixed"); // Bucholz AAF, but United serves it
    expect(airportByIata("ges")?.kind).toBeUndefined(); // General Santos — the pattern hit the 1996 predecessor
    expect(airportByIata("iko")?.kind).toBeUndefined(); // "Nikolski Air Station" is a village strip
    expect(airportByIata("tso")?.kind).toBe("heli");
    // A military heliport is both. Two reviewers split on EDG (Weide, Aberdeen Proving Ground),
    // one saying heli and one mil — the tie goes to mil, because "you cannot land here" outranks
    // "it has no runway", and the official name still carries the word Heliport.
    expect(airportByIata("edg")?.kind).toBe("mil");
    expect(airportByIata("hey")?.kind).toBe("mil"); // Hanchey Army Heliport, Fort Rucker
    expect(airportByIata("lor")?.kind).toBe("mil"); // Lowe Army Heliport, Fort Rucker
  });

  it("carries the official name only where it says more than the bare one", () => {
    let n = 0;
    for (const [iata, e] of Object.entries(raw)) {
      if (!e.o) continue;
      n++;
      expect(e.o.toLowerCase(), `${iata} official name is a duplicate`).not.toBe(e.n.toLowerCase());
      expect(e.o.length, `${iata} official name is shorter than the name`).toBeGreaterThanOrEqual(e.n.length);
    }
    // The field is carried by the whole dataset on every render, so it earns its bytes only
    // on the entries that need it: a kind, a name restored from the source, or one whose
    // category word had to come out of the middle ("Amsterdam Airport Schiphol"). ~870 today;
    // the ceiling is a tripwire against it quietly becoming a second copy of every name.
    expect(n).toBeLessThan(1100);
  });

  it("keeps every name free of stray punctuation and double spaces", () => {
    // Stripping the category word mid-string leaves debris: "Melbourne , Batman Park".
    for (const [iata, e] of Object.entries(raw)) {
      expect(e.n, `${iata}`).not.toMatch(/\s{2,}|\s[,;]|^[\s,;-]|[\s,;-]$/);
      expect(e.n.length, `${iata} name is too short to be a name`).toBeGreaterThan(1);
      // "Seoul Air Base (K-16" was truncated in the source data and never closed.
      const open = (e.n.match(/\(/g) || []).length;
      expect(open, `${iata} unbalanced parentheses`).toBe((e.n.match(/\)/g) || []).length);
    }
  });

  it("never ends a name on a half word", () => {
    // "Alessandria Air" is the tail of "Alessandria Airport". Twelve of these survived every
    // earlier sweep because the fragment still reads like a name — in German the page said
    // "Flughafen Alessandria Air". "Field" is deliberately NOT in this list: Bowman Field and
    // Brown Field are what those airports are actually called.
    for (const [iata, e] of Object.entries(raw)) {
      expect(e.n, `${iata}: "${e.n}"`).not.toMatch(/\s(Air|Intl?|Reg|Muni|Aero|Airp|Arpt|Apt)$/i);
    }
  });

  it("never leaves the category word inside a name that also gets a localized noun", () => {
    // "Militärflugplatz Bizerte Sidi Ahmed Air Base" is what happens when both carry it.
    for (const [iata, e] of Object.entries(raw)) {
      if (e.k === "mil" || e.k === "heli" || e.k === "sea") {
        expect(e.n, `${iata}`).not.toMatch(/\b(air ?base|air force base|air ?field|AAF|heliport|seaplane base)\b/i);
      }
    }
  });
});

describe("airport kinds — never recommend a field that is gone", () => {
  it("keeps closed fields out of nearby airports", () => {
    const closed = allAirports().filter((a) => a.kind === "closed");
    expect(closed.length).toBeGreaterThan(50);
    const c = closed[0];
    // Its own coordinates: it would otherwise be the top hit for its neighbours.
    const near = nearbyAirports(c.lat, c.lon, 8);
    expect(near.map((a) => a.iata)).not.toContain(c.iata);
    expect(near.every((a) => a.kind !== "closed")).toBe(true);
  });

  it("keeps closed fields off country hubs and leads with real airports", () => {
    for (const cc of ["US", "DE", "FR", "IN", "JP"]) {
      const list = airportsOf(cc, 6);
      expect(list.every((a) => a.kind !== "closed"), cc).toBe(true);
      expect(list.length, cc).toBeGreaterThan(0);
      expect(list[0].kind ?? "", `${cc} leads with a plain airport`).toBe("");
    }
  });
});

describe("airport kinds — the lookup", () => {
  it("has an English variant for every naming key and noun kind", () => {
    for (const kind of NOUN_KINDS) {
      for (const key of KIND_KEYS) {
        const v = AIRPORT_EN[`${key}_${kind}`];
        expect(v, `${key}_${kind}`).toBeTruthy();
        expect(tokens(v), `${key}_${kind} placeholders`).toBe(tokens(AIRPORT_EN[key]));
      }
    }
  });

  it("swaps the noun for mil, heli and sea", () => {
    const v = { airport: "Bizerte Sidi Ahmed", iata: "QIZ" };
    expect(apKindStr("en", "mil", "h1", v)).toBe("Bizerte Sidi Ahmed Air Base (QIZ) Weather");
    expect(apKindStr("en", "heli", "h1", v)).toContain("Heliport");
    expect(apKindStr("en", "sea", "h1", v)).toContain("Seaplane Base");
  });

  it("leaves mixed, closed and plain airports on the ordinary noun", () => {
    const v = { airport: "Naha", iata: "OKA" };
    // Deliberate: you can fly to Naha and to Goa. The badge carries the nuance instead.
    expect(apKindStr("en", "mixed", "h1", v)).toBe("Naha Airport (OKA) Weather");
    expect(apKindStr("en", "closed", "h1", v)).toBe("Naha Airport (OKA) Weather");
    expect(apKindStr("en", undefined, "h1", v)).toBe("Naha Airport (OKA) Weather");
  });

  it("never suffixes a key that has no variant", () => {
    // The failure this prevents: `catVFR_mil` does not exist, so a naive suffix renders "".
    for (const kind of NOUN_KINDS) {
      for (const key of Object.keys(AIRPORT_EN)) {
        if (KIND_KEYS.has(key) || /_(mil|heli|sea)$/.test(key)) continue;
        expect(apKindStr("en", kind, key), `${key} @ ${kind}`).toBe(AIRPORT_EN[key]);
      }
    }
  });

  it("labels every kind and explains the three that surprise a reader", () => {
    expect(airportKindLabel("en", undefined)).toBeNull();
    for (const kind of KINDS) {
      const l = airportKindLabel("en", kind)!;
      expect(l.label, kind).toBeTruthy();
    }
    for (const kind of ["mil", "mixed", "closed"] as AirportKind[]) {
      expect(airportKindLabel("en", kind)!.note, kind).toBeTruthy();
    }
  });
});

describe("airport kinds — the machine-readable claim", () => {
  it("stops calling an air base an Airport in structured data", () => {
    const qiz = airportByIata("qiz")!;
    const ld = airportLd(qiz) as Record<string, unknown>;
    expect(ld.name).toBe("Bizerte Sidi Ahmed Air Base");
    expect(ld.name).not.toMatch(/\bAirport\b/);
    expect(ld["@type"]).toBe("Place");
    // iataCode is defined on Airport, not on Place — the code moves rather than lying about type.
    expect(ld.iataCode).toBeUndefined();
    expect(ld.identifier).toEqual({ "@type": "PropertyValue", propertyID: "IATA", value: "QIZ" });
  });

  it("leaves real airports as Airport, joint fields included", () => {
    for (const code of ["fra", "oka", "goi"]) {
      const ld = airportLd(airportByIata(code)!) as Record<string, unknown>;
      expect(ld["@type"], code).toBe("Airport");
      expect(ld.iataCode, code).toBe(code.toUpperCase());
    }
  });

  it("carries the name the page shows, without giving up the one the entity is filed under", () => {
    // The German /de/airport-weather/muc reads "Flughafen München" in the title, the heading and
    // the breadcrumb — and its structured data said "Munich Airport", twice. Structured data is
    // read as a claim about the page, so the two contradicted each other.
    const muc = airportByIata("muc")!;
    const de = localizedAirportName(muc.name, "de", muc.countryCode);
    expect(de, "the German name has to differ, or this test proves nothing").not.toBe(muc.name);

    const ld = airportLd(muc, de) as Record<string, string>;
    expect(ld.alternateName).toBe(de);
    // …and `name` stays the one form all 34 twins agree on. Localizing IT would trade one
    // mismatch for 34 entities, which is what the LD_NOUN comment in jsonld.ts guards against.
    expect(ld.name).toBe((airportLd(muc) as Record<string, string>).name);
    expect(ld.name).not.toBe(de);

    // Rung 3 of the trail is the one a reader compares against the visible breadcrumb.
    const crumb = airportBreadcrumbLd(muc, "/de", { home: "Startseite", country: "Deutschland" }, de) as
      { itemListElement: Array<{ name: string }> };
    expect(crumb.itemListElement[2].name).toBe(`${de} (MUC)`);
  });

  it("stays silent where the localized name is the English one", () => {
    // An alternateName that repeats `name` is noise in every payload it rides along in. Frankfurt
    // is spelled the same in both, so nothing should be emitted for it.
    const fra = airportByIata("fra")!;
    const same = localizedAirportName(fra.name, "en", fra.countryCode);
    expect(airportLd(fra, same)).not.toHaveProperty("alternateName");
    expect(airportLd(fra)).not.toHaveProperty("alternateName");
  });

  it("names heliports and seaplane bases for what they are", () => {
    const heli = allAirports().find((a) => a.kind === "heli" && !a.officialName)!;
    expect((airportLd(heli) as Record<string, string>).name).toMatch(/Heliport$/);
    const sea = allAirports().find((a) => a.kind === "sea" && !a.officialName)!;
    expect((airportLd(sea) as Record<string, string>).name).toMatch(/Seaplane Base$/);
  });
});

describe("airport kinds — the clamp still applies", () => {
  it("treats kind-suffixed title and description keys as titles and descriptions", () => {
    // `/metaTitle$/` exempted every variant. They are the LONGEST titles on the site — the
    // category noun is longer than the plain one — so the exemption hit exactly the wrong rows.
    for (const kind of NOUN_KINDS) {
      expect(isTitleKey(`metaTitle_${kind}`), kind).toBe(true);
      expect(isDescriptionKey(`metaDesc_${kind}`), kind).toBe(true);
    }
    expect(isTitleKey("metaTitle")).toBe(true);
    expect(isDescriptionKey("metaDesc")).toBe(true);
    // Not everything that merely contains the word.
    expect(isTitleKey("metaTitleNote")).toBe(false);
    expect(isTitleKey("h1_mil")).toBe(false);
    expect(isDescriptionKey("metaDescLabel")).toBe(false);
  });
});

describe("airport names — the apostrophe class", () => {
  // Found twice, both times by accident. Somewhere upstream a name was split on the apostrophe
  // and only the tail survived: "Ta'izz" became "izz", "N'djili" became "djili", "Fua'amotu"
  // became "amotu", "Governor's Harbour" became "s Harbour". Three of those are international
  // airports, and the damage was invisible because the string was still a plausible word.
  it("no name starts with a lowercase letter", () => {
    for (const [iata, e] of Object.entries(raw)) {
      const first = e.n.trim()[0] ?? "";
      expect(first, `${iata}: "${e.n}"`).toBe(first.toLocaleUpperCase());
    }
  });

  it("no name is shouted in all caps", () => {
    // "SANLIURFA", "QUOIN HILL", "CHUNCHEON" went into <h1>, <title> and the OG card that way.
    for (const [iata, e] of Object.entries(raw)) {
      if (e.n.length <= 3) continue; // IATA-like short names are legitimately upper (MBS, RAF)
      expect(e.n === e.n.toLocaleUpperCase(), `${iata}: "${e.n}"`).toBe(false);
    }
  });

  it("no name is a bare category or rank word", () => {
    // "RAF", "General", "Lady", "Crows", "San", "Portos" were whole display names.
    // Past offenders only — a regression guard, not a blocklist of words. "Holt" is deliberately
    // absent: FLI really is Holt (BIHT, Iceland), and a guard that flags a real name is worse
    // than no guard, because the next person deletes it instead of trusting it.
    const bare = /^(raf|general|lady|crows|portos|joint|flugplatz|lotnisko|airport|airfield|aerodrome)$/i;
    for (const [iata, e] of Object.entries(raw)) {
      expect(bare.test(e.n.trim()), `${iata}: "${e.n}"`).toBe(false);
    }
  });

  it("no name carries a source status annotation", () => {
    // "[UNUSABLE]", "[IN-ACTIVE]", "(UNUSABLE)" are maintenance notes from the upstream dataset.
    for (const [iata, e] of Object.entries(raw)) {
      for (const s of [e.n, e.o ?? ""]) {
        expect(s, `${iata}`).not.toMatch(/\[(?:[^\]]*)\]|\((?:UNUSABLE|IN-ACTIVE|CLOSED)\)/i);
      }
    }
  });
});

describe("airport keys — ICAO idents that should have been IATA codes", () => {
  it("moves the world's busiest airports onto the code people search", () => {
    // Chicago O'Hare lived at /airport-weather/kord and called itself "Chicago (KORD)".
    // Ninety pages were keyed by ICAO ident; the same rows had also lost the text before an
    // apostrophe in their name, so both defects came from one upstream break.
    for (const [code, name] of [["ord", "Chicago O'Hare"], ["nce", "Nice-Côte d'Azur"],
                                ["ndj", "N'Djamena"], ["fih", "Ndjili"], ["szx", "Shenzhen Bao'an"]] as const) {
      const a = airportByIata(code);
      expect(a, code).toBeTruthy();
      expect(a!.name, code).toBe(name);
    }
  });

  it("keeps the old address alive as an alias, never as a second live page", () => {
    for (const [from, to] of Object.entries(AIRPORT_ALIAS)) {
      expect(from, "alias must not be its own target").not.toBe(to);
      // The old key must be GONE from the dataset — otherwise both URLs answer 200 and the
      // airport has two live pages, which is the duplicate shape the canonical work removed.
      expect(airportByIata(from), `${from} still resolves`).toBeNull();
      expect(airportByIata(to), `${to} missing`).toBeTruthy();
      expect(to.length, `${to} is not a 3-letter code`).toBe(3);
    }
  });

  it("makes every alias a real redirect, not a page that redirects itself", () => {
    // The alias existed for a day before anyone measured what it actually answered. It was 200:
    // app/(en)/loading.tsx wraps the group in a Suspense boundary, the shell flushes before the
    // page function runs, and a redirect thrown inside the route can only degrade into a
    // client-side hop. /de/airport-weather/kord served HTTP 200 with O'Hare's <title>, zero <h1>
    // and 1,770 characters of bare navigation — a soft 404 on all 96 alias URLs.
    //
    // canonicalPath is the one answer to "would the proxy redirect this?", so asserting it here
    // covers the 301 AND the sitemap guard that keeps the old address out of the index.
    for (const [from, to] of Object.entries(AIRPORT_ALIAS)) {
      expect(canonicalPath(`/airport-weather/${from}`), `${from} must redirect`).toBe(`/airport-weather/${to}`);
      // and never in two hops: an alias target that is itself an alias is a redirect chain.
      expect(canonicalPath(`/airport-weather/${to}`), `${to} redirects onward`).toBe(`/airport-weather/${to}`);
    }
  });

  it("follows the code where it has actually gone", () => {
    // This test used to assert the opposite: that ACF stays Brisbane Archerfield, because the
    // source putting iata_code ACF on the Aral Tarim row looked like a source error. It was not.
    // OurAirports lists Archerfield as YBAF with NO iata_code at all — the code has moved on, and
    // the same held for all eighteen conflicts: in every one, the source still carries OUR airport
    // but without the code. /airport-weather/isb had been Pakistan's old Nur Khan air base for the
    // eight years since Islamabad International took the code over.
    //
    // The earlier assertion was a memory of what ACF used to mean, written down as if it were a
    // measurement. The check that settles it is in the data, not in recall: does the source still
    // give our airport that code?
    expect(airportByIata("acf")?.name).toBe("Aral Tarim");
    expect(airportByIata("isb")?.name).toBe("Islamabad");
    // Moving them collided ORE onto LFOZ and ACF onto ZWAL — 31 km and 10,900 km apart before,
    // metres apart after. Both old keys are now 301s, never a second live page.
    expect(AIRPORT_ALIAS.zwal).toBe("acf");
    expect(AIRPORT_ALIAS.lfoz).toBe("ore");
  });

  it("has no key left that is not a 3-letter code, except the three with no IATA code at all", () => {
    // Eight of these survived the first migration. Five turned out to be re-keyable after all:
    // VI00 and VI25 had codes waiting for them (CWK, AYJ), and LFOZ/ZWAL/UT1N were duplicates of
    // ORE/ACF/KSQ sitting metres away once the coordinates were straightened out. The remaining
    // three genuinely carry no IATA code anywhere, so there is nothing to move them to.
    const odd = Object.keys(raw).filter((k) => k.length !== 3);
    expect(odd.sort().join(",")).toBe("KCSL,LIAP,MM57");
    for (const k of odd) expect(AIRPORT_ALIAS[k.toLowerCase()], `${k} should have moved`).toBeUndefined();
  });
});

describe("airport names — nothing the title clamp will cut at", () => {
  it("carries no separator that clampTitle treats as structural", () => {
    // The clamp cuts a long <title> at its FIRST separator, on the assumption that everything
    // before it is entity + intent. That assumption breaks when the ENTITY contains one:
    // "Flughafen Ezeiza – Ministro Pistarini (EZE): Wetter" shipped as "Flughafen Ezeiza" —
    // the IATA code, the word Wetter and the second half of the name all gone.
    //
    // 95 names carried such a separator, most of them long before the kind work. The fix is in
    // the DATA, not the clamp: a compound place name takes a tight en-dash ("Rome–Fiumicino",
    // which this dataset already wrote correctly elsewhere), and a tight dash is not a separator.
    const CLAMP_SEPARATORS = [" — ", " – ", " · ", " - ", ": "];
    for (const [iata, e] of Object.entries(raw)) {
      for (const sep of CLAMP_SEPARATORS) {
        expect(e.n.includes(sep), `${iata}: "${e.n}" contains "${sep}"`).toBe(false);
      }
    }
  });
});

describe("airport titles — the code always survives the clamp", () => {
  it("keeps the IATA code in every language, for every airport", () => {
    // The clamp cuts at the first separator because "entity + intent" is supposed to lead.
    // Eleven languages write the template the other way round — pl "Pogoda i kategoria lotu:
    // lotnisko {airport} ({iata})" — so the half that survived said nothing about the place.
    //
    // Measured 02.09.2026 BEFORE the fix: lv/lt/sl lost the code on 100 % of pages, hr 99.3 %,
    // uk 96 %, ru/sk 79 %, cs 69 %, bg/et/pl 60 %. About 78,000 <title>s that were a generic
    // phrase — every Latvian airport page carrying the same eight words. It looked like nothing
    // because each title was, by itself, a perfectly good sentence.
    const codes = Object.keys(raw);
    const sample = [
      ...codes.slice(0, 200),
      // The longest names are where the clamp actually bites.
      ...codes.sort((a, b) => raw[b].n.length - raw[a].n.length).slice(0, 200),
    ];
    for (const lang of ["en", ...SEO_LANGS]) {
      const tmpl = lang === "en"
        ? AIRPORT_EN.metaTitle
        : (AIRPORT_LOCALES as unknown as Record<string, Record<string, string>>)[lang]?.metaTitle;
      if (!tmpl) continue;
      for (const code of sample) {
        const filled = tmpl.replace(/\{airport\}/g, raw[code].n).replace(/\{iata\}/g, code);
        const out = clampTitle(filled, undefined, code);
        expect(out, `${lang}/${code}: "${out}"`).toContain(code);
      }
    }
  });

  it("clamps exactly as before when no token is protected", () => {
    // The `keep` argument must be additive: every other vertical still calls clampTitle with
    // two arguments and must be unaffected.
    const long = "Some Airport Name That Is Really Quite Long Indeed (XXX): Weather & Flight Category";
    expect(clampTitle(long)).toBe(clampTitle(long, undefined, undefined));
  });
});

describe("airport titles — the clamp leaves nothing hanging", () => {
  it("never ends a title on an unclosed bracket", () => {
    // Found live on /uk/airport-weather/bcn: "Аеропорт Josep Tarradellas Barcelona-El Prat (BCN"
    // — the tail trim cut immediately after the protected token, and the token sits inside the
    // brackets. A test could not have found this; the browser did.
    const raw2 = raw as Record<string, { n: string }>;
    const codes = Object.keys(raw2).sort((a, b) => raw2[b].n.length - raw2[a].n.length).slice(0, 120);
    for (const lang of ["en", ...SEO_LANGS]) {
      const tmpl = lang === "en"
        ? AIRPORT_EN.metaTitle
        : (AIRPORT_LOCALES as unknown as Record<string, Record<string, string>>)[lang]?.metaTitle;
      if (!tmpl) continue;
      for (const code of codes) {
        const out = clampTitle(
          tmpl.replace(/\{airport\}/g, raw2[code].n).replace(/\{iata\}/g, code),
          undefined,
          code,
        );
        const opens = (out.match(/\(/g) ?? []).length;
        const closes = (out.match(/\)/g) ?? []).length;
        expect(opens, `${lang}/${code}: "${out}"`).toBe(closes);
      }
    }
  });
});

describe("airport sitemap — never advertise an address that redirects", () => {
  it("lists the new key and never the alias", () => {
    // A sitemap URL that answers 301 lands in Search Console as "Page with redirect" and spends
    // crawl budget on a hop. The generator reads the dataset, so re-keying fixed this for free —
    // this test is what keeps it fixed if someone ever reintroduces the old keys as entries.
    const paths = new Set(allAirportPaths().map((p) => p.split("/").pop()!));
    expect(paths.size).toBe(Object.keys(raw).length);
    for (const [from, to] of Object.entries(AIRPORT_ALIAS)) {
      expect(paths.has(from), `sitemap offers the moved address /${from}`).toBe(false);
      expect(paths.has(to), `sitemap is missing /${to}`).toBe(true);
    }
  });
});

describe("airport names — nothing left over at the START either", () => {
  it("never begins a name with a category word", () => {
    // Found on the live country hub, not by a test: "Sea–Cuxhaven" — what remained after the
    // word "Airport" was cut out of the compound "Sea-Airport Cuxhaven/Nordholz". The earlier
    // guards looked at the END and the MIDDLE of a name; this is the third position.
    //
    // "Base de Aviação"/"Base Aeronaval" are deliberately covered too: they read as a Portuguese
    // or Spanish phrase, but the localized noun is already in front of them, so the page said
    // "Militärflugplatz Base Aeronaval de Tulum".
    for (const [iata, e] of Object.entries(raw)) {
      expect(e.n, `${iata}: "${e.n}"`).not.toMatch(
        /^(Sea|Air Force|Airbase|Air Base|Heliport|Naval|Army|Base(?=[\s–-])|RAAF|RAF|CFB)[\s–-]/i,
      );
    }
  });
});
