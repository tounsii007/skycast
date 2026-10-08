// Guards for the English capital-city layer (lib/seo/capital-city-copy + -facts).
//
// What each block is actually protecting against is named in its own comment — a guard whose
// reason is not written down is a guard the next change deletes.
import { describe, it, expect } from "vitest";
import {
  CAPITAL_CITY_VIEWS,
  CAPITAL_CITY_TEMPLATES,
  CAPITAL_SEARCH_COUNTRY,
  capitalCityCopy,
  capitalCityTitle,
  capitalViewTitle,
  capitalViewTitleRungs,
  CAPITAL_TITLE_VIEWS,
  capitalCityFaq,
  capitalCountryName,
  capitalCountryPhrase,
  type CapitalCityView,
} from "./capital-city-copy";
import {
  capitalCityFacts,
  CAPITAL_CITY_KEYS,
  CAPITAL_CITY_WRITTEN_KEYS,
} from "./capital-city-facts";
// For the conservation check on the two rows that moved to the Australian layer — a lowered
// ratchet has to be able to prove the difference between a move and a loss.
import { auCityFacts } from "./au-city-facts";
import { SEPARATORS, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** A place built from a table key, as the callers pass one in. */
function placeOf(key: string, name?: string) {
  const [cc, slug] = key.split("/");
  return {
    countryCode: cc.toUpperCase(),
    slug,
    name: name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  };
}

/**
 * A geographic FEATURE named after the city is not the city name.
 *
 * The rule the prose follows is that no field may carry the bare city name, because the caller
 * interpolates the localized one — a name written into the table would survive into the Japanese
 * page of a European capital. But "at the head of Tokyo Bay" and "between the Gulf of Tunis and
 * the hills behind it" name a bay and a gulf, and those are proper nouns in their own right that
 * stay in English on every page. So the named features come out before the check, and only a
 * loose remaining mention of the city counts.
 */
const FEATURE = "Bay|Gulf|Strait|Sea|Lake|River|Plain|Basin|Delta|Valley|Island|Islands|Sound|Harbour|Harbor|Canal|Peninsula|Estuary|Bight|Lagoon";
function withoutNamedFeatures(text: string, city: string): string {
  const c = city.replace(/[^a-z0-9 ]/gi, " ").trim();
  return text
    .toLowerCase()
    .replace(new RegExp(`(?:${FEATURE})\\s+of\\s+${c}`, "gi"), " ")
    .replace(new RegExp(`${c}\\s+(?:${FEATURE})`, "gi"), " ");
}

const KNOWN_PLACEHOLDERS = new Set([
  "name", "country", "setting", "signature", "Signature", "second", "Second",
  "hottest", "coldest", "wettest", "driest",
]);

describe("templates", () => {
  it("covers all twenty views with three variants each", () => {
    // Nineteen since 07.10.2026 (/climate-risk had no evergreen place paragraph from any layer
    // at all), twenty since `river` got its own: /river-weather and /flood-risk render the SAME
    // component with a variant, and a fixed key made both indexable families print one
    // paragraph.
    expect(CAPITAL_CITY_VIEWS).toHaveLength(20);
    for (const v of CAPITAL_CITY_VIEWS) expect(CAPITAL_CITY_TEMPLATES[v]).toHaveLength(3);
  });

  it("uses no placeholder the filler cannot fill", () => {
    // A typo in a placeholder name does not throw — `fill` just reports the value missing and
    // the whole template is skipped, silently, for every city. So the names are checked here.
    const bad: string[] = [];
    for (const v of CAPITAL_CITY_VIEWS) {
      for (const t of CAPITAL_CITY_TEMPLATES[v]) {
        for (const m of t.matchAll(/\{(\w+)\}/g)) {
          if (!KNOWN_PLACEHOLDERS.has(m[1])) bad.push(`${v}: {${m[1]}}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("names the country in every variant", () => {
    // The measured reason this layer exists: all ten competing titles on the "tunis weather"
    // SERP name the country and Trends ranks "portugal lisbon weather" at 100. A variant that
    // drops it is a variant that reverts the finding.
    for (const v of CAPITAL_CITY_VIEWS) {
      for (const [i, t] of CAPITAL_CITY_TEMPLATES[v].entries()) {
        expect(t, `${v}[${i}]`).toContain("{country}");
      }
    }
  });

  it("speaks each view's own measured English product word", () => {
    // Before this layer every one of these pages carried the same latitude-derived paragraph,
    // which contains none of these words. The pairs are the continuations the autocomplete
    // probe actually returned for `<city> <product> ` over 221 capitals.
    const WORDS: Partial<Record<CapitalCityView, string[]>> = {
      nowcast: ["rain radar", "raining", "radar"],
      pollen: ["pollen count"],
      air: ["air quality", "air pollution"],
      uv: ["uv index", "ultraviolet"],
      climate: ["by month", "year round"],
      history: ["historical data", "weather history", "archive"],
      besttime: ["best time to visit", "month by month", "which month"],
      longrange: ["30-day", "long-range", "weeks ahead"],
      heat: ["heat index", "how hot"],
      // The page's own name is its WEAKEST term here: `<city> climate risk ` draws suggestions
      // for 8 of 24 capitals and then as "climate risk map / assessment / jobs". The live
      // formulas are `climate change in <city>` (10/10), `<city> in 2050` (10/10) and
      // `is <city> getting hotter` (9/10), so those are the words that have to be present.
      climaterisk: ["climate change", "2050", "warmer"],
      river: ["river", "catchment", "upstream"],
    };
    for (const [view, words] of Object.entries(WORDS)) {
      const pool = CAPITAL_CITY_TEMPLATES[view as CapitalCityView].join(" ").toLowerCase();
      for (const w of words!) expect(pool, `${view} is missing "${w}"`).toContain(w);
    }
  });

  it("puts the definite article on the country names that need one", () => {
    // The first rendering said "the comfortable window in this part of United Arab Emirates" and
    // "across United Kingdom". Every template puts the country in a prepositional phrase, and
    // twenty-two of the 223 places are in a country that takes "the" — Dubai, Abu Dhabi, London,
    // Amsterdam, Manila among them, i.e. the most-searched end of the corpus. Rendered, not
    // asserted on the helper: the helper being right is no use if a call site takes the bare one.
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      const texts = [
        ...CAPITAL_CITY_VIEWS.map((v) => capitalCityCopy(v, "en", place)),
        ...capitalCityFaq("en", place).map((x) => x.a),
      ].filter(Boolean) as string[];
      const bare = capitalCountryName(place.countryCode);
      const phrase = capitalCountryPhrase(place.countryCode);
      if (bare === phrase) continue;
      for (const t of texts) {
        // The bare name may only appear where "the" already precedes it or after a comma.
        for (const m of t.matchAll(new RegExp(`(\\S+ )?${bare.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}`, "g"))) {
          const before = (m[1] ?? "").trim();
          if (before === "the" || before.endsWith(",")) continue;
          bad.push(`${key}: "…${before} ${bare}…"`);
        }
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);

    // AND THE GUARD CHECKS ITSELF, because it went green on its first run — the same run in
    // which the bug had just been fixed, which is exactly when a vacuous guard is indis-
    // tinguishable from a working one. These two strings are the before and after of the real
    // defect, and the matcher has to separate them.
    const flagged = (t: string, bare: string) => {
      for (const m of t.matchAll(new RegExp(`(\\S+ )?${bare}`, "g"))) {
        const before = (m[1] ?? "").trim();
        if (before !== "the" && !before.endsWith(",")) return true;
      }
      return false;
    };
    expect(flagged("the window in this part of United Arab Emirates is set", "United Arab Emirates")).toBe(true);
    expect(flagged("the window in this part of the United Arab Emirates is set", "United Arab Emirates")).toBe(false);
    expect(flagged("in Dubai, United Arab Emirates. The city lies", "United Arab Emirates")).toBe(false);
  });

  it("keeps the bare name in the title, where English drops the article", () => {
    // "Dubai, the United Arab Emirates Weather" is wrong in the other direction, and it would
    // also cost three units of a budget that is already tight for these names.
    for (const key of ["ae/dubai", "gb/london", "nl/amsterdam", "ph/manila"]) {
      const place = placeOf(key);
      const t = capitalCityTitle(place.name, "en", place)!;
      expect(t, key).toContain(`, ${capitalCountryName(place.countryCode)} Weather`);
      expect(t, key).not.toContain(", the ");
    }
  });

  it("never says a city state's name twice", () => {
    // "Monaco, Monaco Weather" shipped from v1.38.38, and with it "Singapore, Singapore",
    // "Hong Kong, Hong Kong", "Luxembourg, Luxembourg", "Djibouti, Djibouti", "Gibraltar,
    // Gibraltar", "San Marino, San Marino" and "Vatican City, Vatican City". Eight city states,
    // each saying its own name twice in the title AND in two FAQ answers. The German layer hit
    // the same shape with "Hamburg liegt in Hamburg".
    //
    // Checked on the RENDERED strings over the whole table, and the near misses have to survive
    // it: "Mexico City, Mexico", "Kuwait City, Kuwait", "Guatemala City, Guatemala", "Panama
    // City, Panama", "Andorra la Vella, Andorra", "Bissau, Guinea-Bissau" and "Tunis, Tunisia"
    // are all correct English.
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      const country = capitalCountryName(place.countryCode);
      const texts = [
        capitalCityTitle(place.name, "en", place),
        ...CAPITAL_TITLE_VIEWS.map((v) => capitalViewTitle(v, place.name, "en", place)),
        ...capitalCityFaq("en", place).map((x) => x.a),
      ].filter(Boolean) as string[];
      for (const t of texts) {
        if (t.includes(`${place.name}, ${country}`) && place.name.toLowerCase().replace(/[^a-z]/g, "") === country.toLowerCase().replace(/[^a-z]/g, "")) {
          bad.push(`${key}: ${t}`);
        }
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);

    // And the seven that LOOK like tautologies must still carry their country, or this guard
    // has quietly eaten the finding it exists to protect.
    for (const [key, name] of [["mx/mexico-city", "Mexico City"], ["kw/kuwait-city", "Kuwait City"],
      ["tn/tunis", "Tunis"], ["gw/bissau", "Bissau"], ["pa/panama-city", "Panama City"]] as const) {
      const [cc, slug] = key.split("/");
      const place = { countryCode: cc.toUpperCase(), slug, name };
      const t = capitalCityTitle(name, "en", place);
      expect(t, key).toContain(`, ${capitalCountryName(cc.toUpperCase())}`);
    }
  });

  it("assumes no climate zone", () => {
    // A besttime variant read "the same month that is too hot for walking a city all day", and
    // nobody noticed until Nuuk, Saint-Pierre, Reykjavik, Torshavn and Longyearbyen were in the
    // table: on the Arctic Circle there is no such month and the sentence read as nonsense. The
    // templates are shared by 241 places from 78 degrees north to 41 degrees south, so a phrase
    // that presumes heat, cold, snow or a monsoon belongs in a per-city clause, not here.
    // Written as plain substrings, not regexes: the first version used word anchors and the
    // patch that wrote them turned every one into a literal U+0008 BACKSPACE. The typography
    // guard caught it — the second time a control character has reached a file here through
    // an escape that looked like a regex and was not.
    const PRESUMES = [
      "too hot", "too cold", "every city here",
      "the snow", "the monsoon season", "the hurricane season",
    ];
    const bad: string[] = [];
    for (const v of CAPITAL_CITY_VIEWS) {
      for (const [i, t] of CAPITAL_CITY_TEMPLATES[v].entries()) {
        for (const w of PRESUMES) if (t.toLowerCase().includes(w)) bad.push(`${v}[${i}]: "${w}"`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("never claims the place is a capital", () => {
    // The table carries twelve world cities that are NOT capitals — Porto, Rio de Janeiro,
    // Istanbul, Barcelona, Milan, Munich, Dubai, Casablanca, Marrakesh, Cape Town, São Paulo,
    // Sydney — because the measured search behaviour is identical for them. Two templates
    // shipped "one district of a capital in {country}" and said it over Porto before this
    // guard existed. The file name says capital; no sentence a reader sees may.
    for (const v of CAPITAL_CITY_VIEWS) {
      for (const [i, t] of CAPITAL_CITY_TEMPLATES[v].entries()) {
        expect(t.toLowerCase(), `${v}[${i}]`).not.toMatch(/\b(a|the|this) capital\b/);
        expect(t.toLowerCase(), `${v}[${i}]`).not.toContain("capital city");
      }
    }
  });

  it("makes no sea-level claim on the climate-risk view", () => {
    // "will <city> be underwater" is a real query (7 of 10 capitals, and the first suggestion
    // for London and Bangkok) and it is the one this layer must not answer: a sea-level
    // statement needs the local projection, the coastal defences and a scenario, and the
    // gazetteer elevation beside each entry is nowhere near enough. A guess would read exactly
    // like a finding.
    const pool = CAPITAL_CITY_TEMPLATES.climaterisk.join(" ").toLowerCase();
    for (const w of ["underwater", "sea level", "sea-level", "metres of sea", "submerged", "inundat"]) {
      expect(pool, `climaterisk must not mention "${w}"`).not.toContain(w);
    }
  });

  it("never says 16-day anywhere in this layer", () => {
    // Zero of 221 capitals' autocomplete lists contain it; it is the German horizon word. The
    // whole point of the title here is that it stopped saying it.
    const all = CAPITAL_CITY_VIEWS.map((v) => CAPITAL_CITY_TEMPLATES[v].join(" ")).join(" ");
    expect(all.toLowerCase()).not.toContain("16-day");
    expect(all.toLowerCase()).not.toContain("16 day");
  });
});

describe("the gate", () => {
  const key = CAPITAL_CITY_WRITTEN_KEYS[0];

  it("fires for English and for nothing else", () => {
    expect(capitalCityCopy("climate", "en", placeOf(key))).toBeTruthy();
    for (const lang of ["de", "fr", "es", "ja", "ar"]) {
      expect(capitalCityCopy("climate", lang, placeOf(key))).toBeUndefined();
      expect(capitalCityTitle("X", lang, placeOf(key))).toBeUndefined();
      expect(capitalCityFaq(lang, placeOf(key))).toEqual([]);
    }
  });

  it("never fires for a US place, because us-city-copy already owns those", () => {
    // Washington is a capital and would otherwise collect two paragraphs about itself.
    const dc = { countryCode: "US", slug: "washington", name: "Washington" };
    expect(capitalCityCopy("climate", "en", dc)).toBeUndefined();
    expect(capitalCityTitle("Washington", "en", dc)).toBeUndefined();
    expect(capitalCityFaq("en", dc)).toEqual([]);
  });

  it("never fires for a shadowed same-name twin", () => {
    expect(capitalCityCopy("climate", "en", { ...placeOf(key), shadowed: true })).toBeUndefined();
    expect(capitalCityFaq("en", { ...placeOf(key), shadowed: true })).toEqual([]);
  });

  it("returns undefined for a place the table does not carry", () => {
    const nowhere = { countryCode: "DE", slug: "kleinkleckersdorf", name: "Kleinkleckersdorf" };
    expect(capitalCityCopy("climate", "en", nowhere)).toBeUndefined();
    expect(capitalCityTitle("Kleinkleckersdorf", "en", nowhere)).toBeUndefined();
  });
});

describe("the written prose", () => {
  it("covers every row in the table", () => {
    // RATCHET, not an equality. Since 07.10.2026 every one of the 241 places carries the three
    // written clauses, so the layer no longer has a tier that gets only a title and an FAQ. The
    // bound is the floor rather than "all", deliberately: a newly found capital should be able
    // to land as a derived row and have its prose written in the next batch, without failing the
    // build in between. What this catches is prose going BACKWARDS — a row losing its clauses in
    // a merge, which is exactly how a hand-edited table of this size degrades.
    //
    // LOWERED BY EXACTLY TWO ON 08.10.2026, from 241 to 239, and the reason is a MOVE rather
    // than a loss: au/sydney and au/canberra left this table for au-city-facts when the
    // Australian layer was built, because the Australian measurement is a different one
    // ("forecast" leads 137 of 162 Australian autocomplete lists where "by month" leads 91 of
    // 221 here, and the state rather than the country is the query modifier). Lowering a ratchet
    // is indistinguishable from weakening it unless the move is PROVED, so it is proved: the
    // check below asserts both places still carry their three clauses and their coldest month,
    // in the table they moved to. A real loss would fail there.
    expect(CAPITAL_CITY_WRITTEN_KEYS.length).toBeGreaterThanOrEqual(239);
    for (const slug of ["sydney", "canberra"]) {
      const f = auCityFacts(slug);
      expect(f, `${slug} left this table and did not arrive in au-city-facts`).toBeTruthy();
      for (const field of ["setting", "signature", "second", "coldest"] as const) {
        expect(f![field], `${slug}.${field} was lost in the move`).toBeTruthy();
      }
    }
    // And a new row must not quietly sit without prose for long: the gap is reported, not failed.
    const bare = CAPITAL_CITY_KEYS.filter((k) => !CAPITAL_CITY_WRITTEN_KEYS.includes(k));
    expect(bare.length, `rows still without prose: ${bare.join(" ")}`).toBeLessThanOrEqual(3);
  });

  it("does not lose climate months, and keeps the four misfiled stations", () => {
    // The derived months come from a station walk, so they move whenever the walk's rule moves —
    // and the rule has been corrected four times. Three of those corrections LOST months as well
    // as gaining them, which is right (a reading from the wrong station is worse than none), but
    // it means a regression here looks exactly like a correction. So the floor is a ratchet with
    // the distance written down: on 08.10.2026 the count was 110 hottest, 113 coldest, 157
    // wettest, 52 driest, and 51 of 242 places with no month at all.
    // The witnesses come FIRST, and the order is the finding. These four are the places whose own
    // station is filed under a foreign country code or a different transliteration, and each is
    // the only witness its rule has: Torshavn for the 2 km no-name rule (its station is
    // "Thorshavn" under DK, 800 m out), the other three for the content-word territory rule.
    // Emptying any of them also pushes the month-less count up by one, so the totals below would
    // fail too — but they fail with a list of 52 keys, and the name of the one that moved is
    // buried in it. Checked here, the loss is reported by name. And the case where the totals
    // CANNOT see it is the ordinary one: the fourth run changed 0, lost 0 and gained 7, which is
    // to say a rule change can move individual rows while the aggregate barely stirs.
    for (const key of ["fo/torshavn", "sj/longyearbyen", "sx/philipsburg", "wf/mata-utu"]) {
      const f = capitalCityFacts(key);
      const any = f?.hottest || f?.coldest || f?.wettest || f?.driest;
      expect(any, `${key} lost its months — the foreign-code gate narrowed`).toBeTruthy();
    }
    // Longyearbyen's coldest month is February AND March, not January: the polar-night lag is
    // real, it is what the station measures, and it is the kind of value a plausibility edit
    // would "fix" into January. Pinned so that edit has to argue with a test.
    expect(capitalCityFacts("sj/longyearbyen")?.coldest).toBe("February and March");

    const months = (f: "hottest" | "coldest" | "wettest" | "driest") =>
      CAPITAL_CITY_KEYS.filter((k) => capitalCityFacts(k)?.[f]).length;
    expect(months("hottest")).toBeGreaterThanOrEqual(110);
    // 113 -> 111 on 08.10.2026, the same move as above and the same two rows: Sydney and
    // Canberra both carried a coldest month, so the count fell from 114 to 112 and the floor
    // follows by exactly two. `hottest` needed no change — it was already at its floor of 110
    // with two to spare, which is the kind of coincidence that makes a ratchet look fine while
    // something has in fact gone; the conservation check above is what rules that out.
    expect(months("coldest")).toBeGreaterThanOrEqual(111);
    expect(months("wettest")).toBeGreaterThanOrEqual(157);
    expect(months("driest")).toBeGreaterThanOrEqual(52);
    const monthless = CAPITAL_CITY_KEYS.filter((k) => {
      const f = capitalCityFacts(k);
      return !f?.hottest && !f?.coldest && !f?.wettest && !f?.driest;
    });
    expect(monthless.length, `without any month: ${monthless.join(" ")}`).toBeLessThanOrEqual(51);
  });

  it("leaves no place without a paragraph, month or no month", () => {
    // 51 of the 242 places name no month at all, and that is a measured verdict rather than a
    // gap: at 33 of them no station within 60 km carries a complete twelve-month vector, and at
    // the rest the nearest complete station puts more than two months inside the tolerance band,
    // which is what a flat tropical year looks like. fill() drops a template as soon as ONE
    // placeholder is empty, so a month-bearing template silently vanishes for those places — and
    // if all three variants of a view carried a month, the place would lose the paragraph
    // outright. That is the failure this guards: every view must keep at least two month-free
    // variants. Measured on 08.10.2026: five views use a month in one variant (climate,
    // longrange, besttime, heat, farming), the other fifteen in none, and no place on any view
    // comes back empty.
    const MONTH = /\{(hottest|coldest|wettest|driest)\}/;
    for (const view of CAPITAL_CITY_VIEWS) {
      const variants = (CAPITAL_CITY_TEMPLATES as unknown as Record<string, string[]>)[view] ?? [];
      const free = variants.filter((t) => !MONTH.test(t));
      expect(free.length, `${view} has only ${free.length} month-free variants of ${variants.length}`)
        .toBeGreaterThanOrEqual(2);
    }
    const empty: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const [cc, slug] = key.split("/");
      if (cc === "us") continue; // us-city-copy owns those; this layer declines them by design
      const place = { countryCode: cc.toUpperCase(), slug, name: slug };
      for (const view of CAPITAL_CITY_VIEWS) {
        if (!capitalCityCopy(view, "en", place)) empty.push(`${key}/${view}`);
      }
    }
    expect(empty.length, `views with no paragraph: ${empty.slice(0, 20).join(" ")}`).toBe(0);
  });

  it("keeps the form the templates depend on", () => {
    // Each of these three was a shipped defect in a sibling table: a capitalised clause mid
    // sentence, a trailing stop that produced "..", and a baked-in city name that survived into
    // the Japanese page of a US city.
    const problems: string[] = [];
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      const f = capitalCityFacts(key)!;
      const city = key.split("/")[1].replace(/-/g, " ");
      for (const [field, v] of [["setting", f.setting], ["signature", f.signature], ["second", f.second]] as const) {
        if (!v) { problems.push(`${key}.${field} missing`); continue; }
        if (/^[A-Z]/.test(v)) problems.push(`${key}.${field} starts upper case`);
        if (/[.!?]$/.test(v)) problems.push(`${key}.${field} ends with a stop`);
        if (withoutNamedFeatures(v, city).includes(city)) {
          problems.push(`${key}.${field} contains the city name`);
        }
        if (/\s{2,}/.test(v)) problems.push(`${key}.${field} has a double space`);
      }
      if (f.setting && f.signature && f.setting === f.signature) problems.push(`${key} setting equals signature`);
      if (f.signature && f.second && f.signature === f.second) problems.push(`${key} signature equals second`);
    }
    expect(problems).toEqual([]);
  });

  it("lets no `second` lean on the signature", () => {
    // Twenty of the sixty templates print {Second} WITHOUT {Signature}. A `second` whose opening
    // demonstrative points at something only the signature established therefore dangles on
    // those twenty pages, and three did: Roseau's "that same spine" (the setting says
    // "mountains", never "spine"), Brazzaville's "that dry season" and Libreville's "what causes
    // that". `setting` precedes both clauses in all sixty templates, so leaning on THAT is safe
    // — which is what this check measures: the head noun after the demonstrative has to appear
    // in the setting.
    const problems: string[] = [];
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      const f = capitalCityFacts(key)!;
      const sec = f.second ?? "";
      const m = sec.match(/^(that|those|this|these|the same)\s+(?:same\s+)?([a-z]+)/);
      if (!m) continue;
      const noun = m[2];
      const stem = noun.replace(/(ies|es|s)$/, "");
      const setting = (f.setting ?? "").toLowerCase();
      if (!setting.includes(stem)) problems.push(`${key}: "${m[0]}…" but the setting never mentions "${stem}"`);
    }
    expect(problems).toEqual([]);
  });

  it("gives no two cities the same opening", () => {
    // Over a pool this size a repeated `setting` is what turns a quality tier into a doorway
    // pattern — the same rule city-desc-overrides enforces on its own English.
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      const s = capitalCityFacts(key)!.setting!;
      const head = s.split(/[,;]/)[0].trim().toLowerCase();
      const prev = seen.get(head);
      if (prev) dupes.push(`${prev} / ${key}: "${head}"`);
      else seen.set(head, key);
    }
    expect(dupes).toEqual([]);
  });

  it("renders a paragraph on every view for every written city", () => {
    const missing: string[] = [];
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      for (const v of CAPITAL_CITY_VIEWS) {
        const p = capitalCityCopy(v, "en", placeOf(key));
        if (!p) missing.push(`${key}/${v}`);
        else if (p.includes("{") || p.includes("undefined") || /\s{2,}/.test(p)) {
          missing.push(`${key}/${v}: malformed`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("opens the same city differently on two views", () => {
    // The template is drawn from slug AND view precisely so that a reader moving from the rain
    // radar to the pollen page does not meet the same sentence twice.
    const same: string[] = [];
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      const seen = new Set<string>();
      let repeats = 0;
      for (const v of CAPITAL_CITY_VIEWS) {
        const p = capitalCityCopy(v, "en", placeOf(key))!;
        const head = p.slice(0, 40);
        if (seen.has(head)) repeats++;
        seen.add(head);
      }
      // Eighteen views over three templates must repeat; what must not happen is a city that
      // uses only ONE of the three.
      if (seen.size < 3) same.push(`${key}: ${seen.size} distinct openings over 18 views (${repeats} repeats)`);
    }
    expect(same).toEqual([]);
  });
});

describe("the title", () => {
  it("fits the body budget for every place in the table", () => {
    // clampTitle cuts at the FIRST separator, so a title one unit over budget does not lose a
    // word — it loses its whole intent tail. The rungs exist to hand the clamp nothing to cut.
    const over: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      const t = capitalCityTitle(place.name, "en", place)!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) over.push(`${t} (${titleWidth(t)})`);
    }
    expect(over).toEqual([]);
  });

  it("keeps city, country and a horizon word on every rung", () => {
    const thin: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      const t = capitalCityTitle(place.name, "en", place)!;
      const country = capitalCountryName(place.countryCode);
      if (!t.includes(place.name)) thin.push(`${key}: no city`);
      if (!t.includes(country)) thin.push(`${key}: no country`);
      if (!/Weather/.test(t)) thin.push(`${key}: no intent word — ${t}`);
      // The horizon word may be absent only on the last rung, i.e. only where city + country +
      // "Weather" already fills the budget on its own. Anywhere else its absence means a rung
      // was dropped by accident.
      if (!/14-Day/.test(t) && titleWidth(`${t} — 14-Day`) <= TITLE_BODY_BUDGET) {
        thin.push(`${key}: horizon word dropped although it fits — ${t}`);
      }
    }
    expect(thin).toEqual([]);
  });

  it("drops the horizon word for only a handful of places", () => {
    // Six long country names ("Turks & Caicos Islands", "St. Vincent & Grenadines") push the
    // shortest rung past the budget. That is a handful by design; a jump here means the budget,
    // the rungs or the country table moved.
    const bare = CAPITAL_CITY_KEYS.filter((key) => {
      const place = placeOf(key);
      return !/14-Day/.test(capitalCityTitle(place.name, "en", place)!);
    });
    expect(bare.length, bare.join(" ")).toBeLessThanOrEqual(10);
  });

  it("uses no country name that contains a title separator", () => {
    // "Congo - Kinshasa" carries " - ", which IS in SEPARATORS: the clamp would cut the title
    // inside the country name and leave "Kinshasa, Congo". The override table exists for this,
    // and a CLDR update that introduces another such name has to be visible here.
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const cc = key.split("/")[0].toUpperCase();
      const n = capitalCountryName(cc);
      for (const s of SEPARATORS) if (n.includes(s)) bad.push(`${cc}=${n} contains "${s}"`);
    }
    expect(bad).toEqual([]);
  });

  it("spells Turkey the way the query does", () => {
    // Typing "turkiye weather" returns "turkey weather" as Google's own first suggestion.
    expect(capitalCountryName("TR")).toBe("Turkey");
    expect(CAPITAL_SEARCH_COUNTRY.TR).toBe("Turkey");
  });
});

describe("the template draw", () => {
  it("does not degenerate the way a small modulus can", () => {
    // `stableHash` multiplies by 31, and 31 is congruent to 1 modulo 3, so `stableHash(s) % 3` is
    // — for a SHORT seed — nothing but the sum of the character codes modulo 3. The seed here is
    // "<slug>|<view>" and the view half is identical for two cities, so under that arithmetic two
    // cities would share either EVERY view or NONE: the difference of their slug sums decides it
    // once and for all. The Dutch layer measured exactly that failure (Groningen and Leeuwarden
    // on the same skeleton for 14 of 19 views).
    //
    // Measured here it does not happen, and the reason is the 32-bit truncation: these seeds run
    // 11 to 25 characters and 31^n passes 2^32 at n = 7, which destroys the congruence. The
    // theory predicts 22 of 78 pairs sharing all eighteen views among the cities whose templates
    // never rotate; the actual count is zero. That is a measurement, not a design, so it is
    // ratcheted — a shorter seed or a different composition would quietly bring it back.
    const keys = [...CAPITAL_CITY_WRITTEN_KEYS];
    const skel: Record<string, string[]> = {};
    for (const k of keys) {
      const place = placeOf(k);
      skel[k] = CAPITAL_CITY_VIEWS.map((v) => {
        const p = capitalCityCopy(v, "en", place)!;
        return p.replace(new RegExp(place.name, "g"), "{name}").split(/\s+/).slice(0, 6).join(" ");
      });
    }
    const n = CAPITAL_CITY_VIEWS.length;
    let worst = 0, worstPair = "";
    let shared = 0, pairs = 0;
    for (let i = 0; i < keys.length; i++) {
      for (let j = i + 1; j < keys.length; j++) {
        let same = 0;
        for (let v = 0; v < n; v++) if (skel[keys[i]][v] === skel[keys[j]][v]) same++;
        shared += same; pairs++;
        if (same > worst) { worst = same; worstPair = `${keys[i]} / ${keys[j]}`; }
      }
    }
    const mean = shared / pairs;
    // The signature of the degeneracy is a pair that shares EVERY view. Allowing a couple short
    // of the full set leaves room for the honest collisions three templates must produce.
    expect(worst, `worst pair ${worstPair} shares ${worst} of ${n} views`).toBeLessThan(n - 2);
    // And the mean must stay at or under the 1-in-3 expectation. Above it, the draw is
    // correlated even if no single pair is maxed out.
    expect(mean, `mean shared views per pair: ${mean.toFixed(2)}`).toBeLessThanOrEqual(n / 3);
  });
});

describe("the secondary-view titles", () => {
  it("fits the body budget for every place and every view", () => {
    const over: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      for (const v of CAPITAL_TITLE_VIEWS) {
        const t = capitalViewTitle(v, place.name, "en", place);
        if (!t) { over.push(`${key}/${v}: no title`); continue; }
        if (titleWidth(t) > TITLE_BODY_BUDGET) over.push(`${key}/${v}: ${titleWidth(t)} — ${t}`);
      }
    }
    expect(over).toEqual([]);
  });

  it("keeps the measured product phrase on every rung, whatever has to go", () => {
    // On these pages the product phrase IS the query — "weather by month", "pollen count",
    // "rain radar" — which is the opposite of the weather page, where the country outranks the
    // horizon word. So the country may fall away for a long name and the phrase may not.
    const PHRASE: Record<string, RegExp> = {
      climate: /Weather by Month/,
      air: /Air Quality Today/,
      uv: /UV Index Today/,
      pollen: /Pollen Count Today/,
      nowcast: /Rain Radar/,
      besttime: /Best Time to Visit/,
      climaterisk: /Climate Change in/,
      // The four that change their phrase on evidence, and the two that keep theirs.
      solar: /Sunshine Hours/,
      heat: /Feels-Like/,
      fire: /Wildfire Risk/,
      flood: /Flood Risk/,
      farming: /Farming Weather/,
      river: /River Weather/,
    };
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      for (const v of CAPITAL_TITLE_VIEWS) {
        const t = capitalViewTitle(v, place.name, "en", place)!;
        if (!PHRASE[v].test(t)) bad.push(`${key}/${v}: ${t}`);
        if (!t.includes(place.name)) bad.push(`${key}/${v}: no city — ${t}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("never settles for a rung a later one would beat", () => {
    // The ladder is ordered by PREFERENCE, not by width — the country outranks the tail — so
    // `find` can stop on a rung that is shorter than a later one which also fits. That is a
    // missing middle rung, and it cost Cockburn Town its whole /farming-weather tail: the
    // shipped title clamped to 48 characters and the first version of this ladder replaced it
    // with a bare 29, because rung four missed the budget by two and rung five carried no tail.
    // Found mechanically here instead of by reading 223 x 13 rendered titles.
    const thin: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      for (const v of CAPITAL_TITLE_VIEWS) {
        const rungs = capitalViewTitleRungs(v, place.name, "en", place)!;
        const chosen = capitalViewTitle(v, place.name, "en", place)!;
        const w = titleWidth(chosen);
        // WITHIN THE SAME GROUP only. Across groups a shorter rung is often the right call and
        // the first version of this guard flagged exactly that: "Andorra La Vella, Andorra Rain
        // Radar — Live" (43) was reported as losing to "Andorra La Vella Rain Radar — Live, Next
        // 2 Hours" (48), when dropping the country to buy two more tail words is the trade this
        // ladder deliberately refuses. The country outranks the tail; the real defect is a gap
        // INSIDE the country group or inside the city-only group.
        const country = capitalCountryName(place.countryCode);
        const sameGroup = (t: string) => t.includes(`, ${country}`) === chosen.includes(`, ${country}`);
        const better = rungs.filter((r) => sameGroup(r) && titleWidth(r) <= TITLE_BODY_BUDGET && titleWidth(r) > w);
        if (better.length) thin.push(`${key}/${v}: chose "${chosen}" (${w}) over "${better[0]}" (${titleWidth(better[0])})`);
      }
    }
    expect(thin.slice(0, 6)).toEqual([]);
  });

  it("leaves no view wasting the budget it was given", () => {
    // THE GUARD ABOVE CHECKS THE WRONG THING ON ITS OWN, and that was worth finding out: it
    // catches a rung the ladder SKIPPED, while the real defect was a rung the ladder never had.
    // Cockburn Town's /farming-weather title clamped to 48 characters before this layer and the
    // first ladder replaced it with a bare 29, because the only two city-only rungs were 51
    // (over budget) and 29 — nothing in between. Removing that middle rung again leaves the
    // within-group guard GREEN, which is how a guard proves it is not the one you need.
    //
    // So this one measures what actually went wrong: how much of the 49-unit budget the chosen
    // title leaves on the table. After the middle rungs the narrowest title across all 223
    // places and 13 views is 33 and the means run 42.6 to 46.4, so a floor of 30 keeps three
    // units of distance and still catches a 29.
    const FLOOR = TITLE_BODY_BUDGET - 19;
    const thin: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      for (const v of CAPITAL_TITLE_VIEWS) {
        const t = capitalViewTitle(v, place.name, "en", place)!;
        if (titleWidth(t) < FLOOR) thin.push(`${key}/${v}: ${titleWidth(t)} — ${t}`);
      }
    }
    expect(thin.slice(0, 6)).toEqual([]);
  });

  it("names the country wherever it fits", () => {
    // The country is dropped only under length pressure. If it is missing on a title that would
    // still fit with it, a rung was lost.
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const place = placeOf(key);
      const country = capitalCountryName(place.countryCode);
      for (const v of CAPITAL_TITLE_VIEWS) {
        const t = capitalViewTitle(v, place.name, "en", place)!;
        if (t.includes(country)) continue;
        const withCountry = t.replace(place.name, `${place.name}, ${country}`);
        if (titleWidth(withCountry) <= TITLE_BODY_BUDGET) bad.push(`${key}/${v}: ${t}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("offers no title for a retired view", () => {
    // /weather-history, /long-range-forecast, /mountain-weather and the rest are noindex and out
    // of the sitemap. A better title there would be advertised to nobody, and a dead entry is
    // something the next reader has to rule out. The BODY paragraph still reaches those pages.
    for (const v of ["history", "longrange", "mountain", "outdoor", "wind", "soaring", "confidence"] as const) {
      expect(CAPITAL_TITLE_VIEWS, v).not.toContain(v);
      expect(capitalViewTitle(v, "Cairo", "en", placeOf("eg/cairo")), v).toBeUndefined();
    }
  });

  it("is wired at an English call site for each view it covers", () => {
    // A title nobody calls is the same dead weight as a template nobody renders, and here it is
    // harder to notice because the function returns a perfectly good string either way.
    const SITES: Record<string, string> = {
      climate: "src/components/seo/ClimateCityView.tsx",
      air: "src/app/(en)/air-quality/[...slug]/page.tsx",
      uv: "src/app/(en)/uv-index/[...slug]/page.tsx",
      pollen: "src/app/(en)/pollen/[...slug]/page.tsx",
      nowcast: "src/app/(en)/rain-nowcast/[...slug]/page.tsx",
      besttime: "src/components/seo/BestTimeView.tsx",
      climaterisk: "src/lib/seo/climate-risk-meta.ts",
      solar: "src/app/(en)/solar-weather/[...slug]/page.tsx",
      heat: "src/app/(en)/heat-stress/[...slug]/page.tsx",
      fire: "src/app/(en)/fire-weather/[...slug]/page.tsx",
      flood: "src/app/(en)/flood-risk/[...slug]/page.tsx",
      farming: "src/app/(en)/farming-weather/[...slug]/page.tsx",
      river: "src/app/(en)/river-weather/[...slug]/page.tsx",
    };
    for (const v of CAPITAL_TITLE_VIEWS) {
      const file = SITES[v];
      expect(file, `no call site recorded for ${v}`).toBeTruthy();
      const src = readFileSync(join(process.cwd(), file), "utf8");
      expect(src, `${file} does not call capitalViewTitle("${v}", …)`).toContain(`capitalViewTitle("${v}"`);
    }
  });

  it("stands in front of the shared template, not behind it", () => {
    // Where a title site DOES run clampTitle, the `??` chain has to sit inside the one call, and
    // finished-title-length.test.ts pins that for the weather page. These six sites do not clamp
    // at all — /climate ships `{city} Climate — Monthly Averages, Records & Trends` unclamped
    // today, which is a pre-existing state of the shared template and not something this layer
    // changes for the other 1.1M cities. What this layer guarantees instead is that its OWN
    // rungs never exceed the budget, which the first test in this block measures over all 223
    // places. So what is asserted here is only the precedence: the capital branch must be
    // evaluated BEFORE the shared template, or it never shows.
    const src = readFileSync(join(process.cwd(), "src/components/seo/ClimateCityView.tsx"), "utf8");
    const cap = src.indexOf('capitalViewTitle("climate"');
    const shared = src.indexOf('p("climate.city.metaTitle"');
    expect(cap).toBeGreaterThan(-1);
    expect(shared).toBeGreaterThan(-1);
    expect(cap).toBeLessThan(shared);
  });
});

describe("the FAQ", () => {
  it("asks only what it can answer, and never prints a hole", () => {
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(key)!;
      const place = placeOf(key);
      const faq = capitalCityFaq("en", place);
      const qs = faq.map((x) => x.q);
      expect(new Set(qs).size, `${key}: duplicate question`).toBe(qs.length);
      for (const { q, a } of faq) {
        if (/undefined|\{|\s{2,}|\s\./.test(a)) bad.push(`${key}: "${a}"`);
        if (!/[.!?]$/.test(a.trim())) bad.push(`${key}: answer has no final stop — "${a}"`);
        if (!q.endsWith("?")) bad.push(`${key}: question is not a question — "${q}"`);
      }
      // A city with no hottest month must not be asked about one. Rio de Janeiro and Singapore
      // are exactly this case, and it is the measurement rather than a gap.
      expect(qs.some((q) => q.includes("hottest")), `${key} hottest`).toBe(Boolean(f.hottest));
      expect(qs.some((q) => q.includes("coldest")), `${key} coldest`).toBe(Boolean(f.coldest));
      expect(qs.some((q) => q.includes("wettest")), `${key} wettest`).toBe(Boolean(f.wettest));
    }
    expect(bad).toEqual([]);
  });

  it("lets no answer refer back to one that was not printed", () => {
    // The coldest answer said "on the same normals", which assumes the hottest answer came
    // first. Five places have a coldest month and no hottest one — the tolerance band refuses
    // the warm end at Maputo, Suva, Addis Ababa, Pretoria and Sao Paulo — so on their pages
    // that was the FIRST answer and "the same" pointed at nothing. Seen by reading Maputo's
    // rendered FAQ, not by a guard.
    const bad: string[] = [];
    for (const key of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(key)!;
      const faq = capitalCityFaq("en", placeOf(key));
      const first = faq[0];
      // The PHRASE the defect used, not "the same" anywhere: a prose clause may legitimately say
      // "the same half of the year that brings most of the rain" (Avarua) or "the same month"
      // (the best-time answer), and the first version of this check flagged six of those.
      if (first && /on the same averages/.test(first.a)) {
        bad.push(`${key}: first answer leans on an earlier one — ${first.a.slice(0, 70)}`);
      }
      // And where there IS no hottest month, no answer may lean on one.
      if (!f.hottest) {
        for (const x of faq) if (/the same averages/.test(x.a)) bad.push(`${key}: "the same averages" without a hottest answer`);
      }
    }
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("calls the source by a name that is true on every path", () => {
    // "normals" is the name of a PUBLISHED product, and 34 of these rows read their months off
    // the monthly series because the normals carry no temperature at all. Saying "normals"
    // there names the wrong source — "long-run monthly averages" is true whichever path ran.
    for (const key of CAPITAL_CITY_KEYS) {
      for (const x of capitalCityFaq("en", placeOf(key))) {
        expect(x.a, `${key}: ${x.a.slice(0, 60)}`).not.toMatch(/\bnormals\b/);
      }
    }
  });

  it("words the month after the statistic it was read off", () => {
    // `stat: "mean"` means the average monthly temperature, not the average daily maximum.
    // Swapping the two would turn an honest reading into a false precise claim.
    for (const key of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(key)!;
      if (!f.hottest) continue;
      const a = capitalCityFaq("en", placeOf(key)).find((x) => x.q.includes("hottest"))!.a;
      if (f.stat === "mean") {
        expect(a, key).toContain("average monthly temperature");
        expect(a, key).not.toContain("average daily maximum");
      } else {
        expect(a, key).toContain("average daily maximum");
      }
    }
  });

  it("answers the best-month question only where the city has its own clauses", () => {
    // It is the dry season in one capital and the shoulder season in the next, so it cannot be
    // derived from the two temperature months — and in the tropics there often is no hottest
    // month to derive from.
    for (const key of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(key)!;
      const has = capitalCityFaq("en", placeOf(key)).some((x) => x.q.includes("best time"));
      expect(has, key).toBe(Boolean(f.setting && f.signature));
    }
  });
});

describe("the facts table", () => {
  it("carries a country code for every row", () => {
    const bad = CAPITAL_CITY_KEYS.filter((k) => {
      const f = capitalCityFacts(k)!;
      return !f.cc || f.cc !== k.split("/")[0].toUpperCase();
    });
    expect(bad).toEqual([]);
  });

  it("states the statistic wherever it states a temperature month", () => {
    // Without `stat` the FAQ would have to guess which reading it is holding.
    const bad = CAPITAL_CITY_KEYS.filter((k) => {
      const f = capitalCityFacts(k)!;
      return (f.hottest || f.coldest) && !f.stat;
    });
    expect(bad).toEqual([]);
  });

  it("names a month pair with 'and' and never more than two", () => {
    const bad: string[] = [];
    for (const k of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(k)!;
      for (const v of [f.hottest, f.coldest, f.wettest, f.driest]) {
        if (!v) continue;
        if (v.split(" and ").length > 2) bad.push(`${k}: ${v}`);
        if (/,/.test(v)) bad.push(`${k}: ${v} uses a comma`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("asks a rain question for every one-sided reading, in both directions", () => {
    // NEITHER direction can be ruled out, and assuming one could was wrong: a monsoon climate
    // has one unmistakable maximum and six equally dry months (62 capitals here), while Munich
    // is the mirror image — a clear February minimum under a summer maximum spread across three
    // months the band cannot separate. So the assertion is not co-presence but that the FAQ
    // answers whichever side exists.
    const bad: string[] = [];
    for (const k of CAPITAL_CITY_KEYS) {
      const f = capitalCityFacts(k)!;
      const faq = capitalCityFaq("en", placeOf(k));
      const rain = faq.filter((x) => /wettest|driest/.test(x.q));
      if (Boolean(f.wettest || f.driest) !== (rain.length === 1)) bad.push(k);
      if (rain.length && f.wettest && !rain[0].a.includes(f.wettest)) bad.push(`${k}: wettest not in answer`);
      if (rain.length && f.driest && !rain[0].a.includes(f.driest)) bad.push(`${k}: driest not in answer`);
    }
    expect(bad).toEqual([]);
  });

  it("carries no United States row at all", () => {
    // us-city-copy owns American places, Washington included. A row the gate can never read is
    // a trap for the next guard that iterates this table expecting every row to answer.
    expect(CAPITAL_CITY_KEYS.filter((k) => k.startsWith("us/"))).toEqual([]);
    for (const k of CAPITAL_CITY_KEYS) {
      expect(capitalCityFacts(k)!.cc, k).not.toBe("US");
    }
  });
});

describe("the wiring", () => {
  const DIR = join(process.cwd(), "src/components/seo");
  const views = () => readdirSync(DIR).filter((f) => f.endsWith(".tsx"));

  it("has a component for every view that actually calls it", () => {
    // A template nobody renders is dead weight that still passes every other check in this file.
    // NOT a literal-only scan. RiverFlood passes `variant === "river" ? "river" : "flood"`,
    // and a regex anchored on a quote right after the paren reported both keys as uncalled —
    // the guard seeing only literal calls is a trap this repo has hit before. So the match is
    // on the call and the keys are read out of its argument list.
    const calls = new Set<string>();
    for (const f of views()) {
      const src = readFileSync(join(DIR, f), "utf8");
      for (const m of src.matchAll(/capitalCityCopy\(([^;]{0,160}?)\)/g)) {
        for (const q of m[1].matchAll(/"(\w+)"/g)) calls.add(q[1]);
      }
    }
    expect(CAPITAL_CITY_VIEWS.filter((v) => !calls.has(v)), "templates with no caller").toEqual([]);
  });

  it("renders capContext wherever it renders usContext", () => {
    // The wiring was scripted over eighteen files, and a regex that takes the FIRST match per
    // file is exactly how one render path gets left behind: BestTimeView has two — a full page
    // and a degraded one — and only the degraded one was patched until this guard was written.
    // The degraded page is where a paragraph of real place-specific text is worth most.
    const behind: string[] = [];
    for (const f of views()) {
      const src = readFileSync(join(DIR, f), "utf8");
      if (!src.includes("usCityCopy")) continue;
      for (const line of src.split(/\r?\n/)) {
        if (!line.includes("usContext")) continue;
        if (/const usContext/.test(line)) continue;
        if (!line.includes("capContext")) behind.push(`${f}: ${line.trim().slice(0, 90)}`);
      }
    }
    // The two views that render an inline <p> put capContext on the NEXT line, so those lines
    // legitimately mention only usContext — they are listed by name rather than waved through.
    const allowed = /^(LongRangeCityView|OutdoorWeatherView)\.tsx: \{usContext &&/;
    expect(behind.filter((b) => !allowed.test(b))).toEqual([]);
    for (const f of ["LongRangeCityView.tsx", "OutdoorWeatherView.tsx"]) {
      expect(readFileSync(join(DIR, f), "utf8"), f).toContain("{capContext && <p");
    }
  });

  it("is wired on BOTH title branches of the English weather route", () => {
    // The route has two: the resolved-place branch and the FALLBACK, which answers when the
    // place store is unavailable. Only the first was wired, and nothing in the test suite could
    // see it — a local fetch could: /weather/egypt/cairo served the old title while
    // /air-quality/egypt/cairo beside it already carried the new one. The fallback is not just a
    // dev-environment detail, it is what a crawler gets during a store outage, and the api
    // wedged for two and three quarter hours on 06.10.2026.
    const src = readFileSync(join(process.cwd(), "src/app/(en)/weather/[...slug]/page.tsx"), "utf8");
    const hits = [...src.matchAll(/capitalCityTitle\(/g)].length;
    expect(hits, "expected the resolved branch AND the fallback branch").toBeGreaterThanOrEqual(2);
    // And in the fallback the chain has to sit inside the one clampTitle call, like the other.
    expect(src).toMatch(/clampTitle\(variant[\s\S]{0,260}?capitalCityTitle\(fb\.name/);
  });

  it("renders the climate-risk paragraph on BOTH branches of that view", () => {
    // The full profile and the data-less fallback. The fallback is a real indexable 200 with
    // its own canonical, and it is where a paragraph of real place-specific text is worth MOST
    // — the lesson the best-time view's degraded branch taught when the scripted wiring reached
    // only one of its two render paths.
    const src = readFileSync(join(process.cwd(), "src/components/seo/ClimateRiskProfile.tsx"), "utf8");
    const hits = [...src.matchAll(/capitalCityCopy\(\s*"climaterisk"/g)].length;
    expect(hits, "expected the profile AND the fallback").toBeGreaterThanOrEqual(2);
    // And the title plus the description lead, in the one shared metadata builder.
    const meta = readFileSync(join(process.cwd(), "src/lib/seo/climate-risk-meta.ts"), "utf8");
    expect(meta).toContain('capitalViewTitle("climaterisk"');
    expect(meta).toContain('capitalCityCopy("climaterisk"');
  });

  it("gives /river-weather and /flood-risk DIFFERENT paragraphs", () => {
    // One component, two indexable families, and the paragraph was keyed to the fixed "flood"
    // — so both printed the identical text. Two sitemap-advertised pages with the same unique
    // copy is the duplicate case this whole tier exists to avoid.
    const src = readFileSync(join(process.cwd(), "src/components/seo/RiverFlood.tsx"), "utf8");
    expect(src).toMatch(/capitalCityCopy\(variant === "river" \? "river" : "flood"/);
    for (const key of CAPITAL_CITY_WRITTEN_KEYS) {
      const place = placeOf(key);
      const a = capitalCityCopy("flood", "en", place)!;
      const b = capitalCityCopy("river", "en", place)!;
      expect(a, key).toBeTruthy();
      expect(b, key).toBeTruthy();
      expect(b, `${key}: river and flood print the same paragraph`).not.toBe(a);
    }
  });

  it("leaves the named-river branch of those two pages alone", () => {
    // A /flood-risk or /river-weather page whose subject is a NAMED RIVER (the flood-rivers
    // register) is not a city page, and it keeps the title that says so — the same shape as the
    // nowcast title's hasRadar gate.
    for (const f of ["flood-risk", "river-weather"]) {
      const src = readFileSync(join(process.cwd(), `src/app/(en)/${f}/[...slug]/page.tsx`), "utf8");
      expect(src, f).toContain("riverCity");
      // The CALL, not the import at the top of the file — comparing the import's position is
      // how this assertion first "found" the capital branch ahead of the river one at index
      // 1064 against 2612, which was nothing but the import line.
      const cap = src.indexOf('capitalViewTitle("');
      const riverBranch = src.indexOf("metaTitleRiver");
      expect(cap, `${f}: no capitalViewTitle CALL, only the import`).toBeGreaterThan(-1);
      expect(riverBranch, f).toBeGreaterThan(-1);
      expect(cap, `${f}: the capital branch must come AFTER the named-river one`).toBeGreaterThan(riverBranch);
    }
  });

  it("adds the FAQ to the city page", () => {
    const src = readFileSync(join(process.cwd(), "src/components/seo/CityWeather.tsx"), "utf8");
    expect(src).toContain("capitalCityFaq(lang, city, cityLoc)");
  });
});
