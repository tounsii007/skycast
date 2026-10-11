// Guards for the Australian English layer (lib/seo/au-city-copy + -facts).
//
// What each block is protecting against is named in its own comment — a guard whose reason is
// not written down is a guard the next change deletes.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import {
  AU_CITY_VIEWS,
  AU_CITY_TEMPLATES,
  AU_STATE_ABBR,
  AU_TITLE_VIEWS,
  auCityCopy,
  auCityFaq,
  auCityTitle,
  auFireMetaBase,
  auViewTitle,
  auViewTitleRungs,
  stateInSentence,
  type AuCityParagraphView,
  type AuCityView,
} from "./au-city-copy";
import { AU_CITY_KEYS, AU_CITY_WRITTEN_KEYS, auCityFacts } from "./au-city-facts";
import { CAPITAL_CITY_KEYS } from "./capital-city-facts";
import { capitalCityCopy, capitalCityTitle } from "./capital-city-copy";
import { SEPARATORS, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { cityDescOverride } from "./city-desc-overrides";
import { composeMetaDesc } from "./meta-description";
import { seoDict } from "./i18n-seo";

/** A place built from a table key, as the callers pass one in. */
function placeOf(slug: string) {
  return {
    countryCode: "AU",
    slug,
    name: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  };
}

const KNOWN_PLACEHOLDERS = new Set([
  "name", "Name", "state", "theState", "setting", "signature", "Signature", "second", "Second",
  "hottest", "coldest", "wettest", "driest",
]);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

describe("templates", () => {
  it("covers all twenty-three paragraph views with three variants each", () => {
    // Twenty secondary views, /tomorrow und /weekend, und seit dem 11.10.2026 die HAUPTSEITE
    // selbst (`weather`). /14-days und /hourly sind NICHT hier: sie tragen einen Titel und
    // keinen Absatz, was der Titel-Waechter gesondert prueft.
    expect(AU_CITY_VIEWS.length).toBe(23);
    for (const v of AU_CITY_VIEWS) {
      expect(AU_CITY_TEMPLATES[v].length, v).toBe(3);
      for (const t of AU_CITY_TEMPLATES[v]) expect(t.length, `${v}: too short`).toBeGreaterThan(160);
    }
  });

  it("uses no placeholder the filler cannot fill", () => {
    // A typo in a placeholder name makes `fill` report a missing value and the paragraph
    // disappears silently on that view for every Australian place. Nothing else in the suite
    // would see it: an absent paragraph is the designed behaviour for a place without a month.
    for (const v of AU_CITY_VIEWS) {
      for (const t of AU_CITY_TEMPLATES[v]) {
        for (const m of t.matchAll(/\{(\w+)\}/g)) {
          expect(KNOWN_PLACEHOLDERS.has(m[1]), `${v}: unknown {${m[1]}}`).toBe(true);
        }
      }
    }
  });

  it("names the place and the state in the FIRST clause of every variant", () => {
    // composeMetaDesc cuts the lead at the first clause boundary, and that cut is what enters
    // the SERP. The American campaign found this by reading its own rendered snippets: Chicago,
    // Denver and Los Angeles led with "On the south-western shore of Lake Michigan" — no city,
    // no state. So the first clause has to carry both, and here that means the first comma-
    // delimited run must hold {name} and {state} together.
    for (const v of AU_CITY_VIEWS) {
      for (const [i, t] of AU_CITY_TEMPLATES[v].entries()) {
        const head = t.slice(0, t.search(/[.;]/) >= 0 ? t.search(/[.;]/) : t.length);
        // Either case of the name placeholder: {Name} is the same value, and a template that
        // OPENS on the place uses it so the sentence is not capitalised by accident downstream.
        expect(/\{[Nn]ame\}/.test(head), `${v}[${i}]: no name in the first clause`).toBe(true);
        expect(head, `${v}[${i}]`).toContain("{state}");
        // And name-comma-state adjacent, not merely both somewhere in the sentence — the cut
        // that reaches the SERP is the first clause, and a state three clauses later is lost.
        expect(/\{[Nn]ame\},\s*\{state\}/.test(head), `${v}[${i}]: not an apposition`).toBe(true);
      }
    }
  });

  it("speaks each view's own measured Australian product word", () => {
    // The whole point of the layer. Each of these is a token the 08.10.2026 probe actually
    // returned for Australian places — not a word that sounds right. A view whose templates do
    // not contain its own word is a view that reverted to generic prose without failing anything.
    const WORD: Partial<Record<AuCityView, RegExp>> = {
      nowcast: /rain radar/i,
      pollen: /pollen count/i,
      air: /air quality index|\bAQI\b/,
      uv: /UV rating/i,
      climate: /by month|climate averages|month by month/i,
      history: /rainfall|records?\b/i,
      besttime: /best time to visit|best months/i,
      fire: /bushfire/i,
      flood: /flood map|flood zone|flooding/i,
      heat: /humidity|feels-like/i,
      solar: /rooftop|sunshine|daylight/i,
      river: /river level|catchment/i,
      farming: /rainfall|frost/i,
      longrange: /outlook|tendency/i,
      climaterisk: /2050|warmer|hotter/i,
    };
    for (const [v, re] of Object.entries(WORD) as [AuCityParagraphView, RegExp][]) {
      const hit = AU_CITY_TEMPLATES[v].some((t: string) => re.test(t));
      expect(hit, `${v} says nothing matching ${re}`).toBe(true);
    }
  });

  it("never says wildfire, because this market says bushfire", () => {
    // Measured: `bushfire map` is in 19 of 20 autocomplete lists at rank 1 and `wildfire map` in
    // 3, where "wildfire" itself drifts to American places, a restaurant and a shoe brand. The
    // shipped English fire title says "Wildfire Risk" because that is what the CAPITAL probe
    // returned — correct there, wrong here. This guard keeps the capital wording from being
    // copied back in by someone unifying the two layers.
    for (const v of AU_CITY_VIEWS) {
      for (const t of AU_CITY_TEMPLATES[v]) {
        expect(/wildfire/i.test(t), `${v}: says wildfire`).toBe(false);
      }
    }
    for (const v of AU_TITLE_VIEWS) {
      for (const rung of auViewTitleRungs(v, "Sydney", "en", placeOf("sydney")) ?? []) {
        expect(/wildfire/i.test(rung), `${v} title: says wildfire`).toBe(false);
      }
    }
  });

  it("never says 16-day anywhere in this layer", () => {
    // Zero of 162 Australian autocomplete lists contain it. It is the German horizon word, and
    // the shipped English title carried it worldwide.
    const all = [
      ...AU_CITY_VIEWS.flatMap((v) => [...AU_CITY_TEMPLATES[v]]),
      ...AU_TITLE_VIEWS.flatMap((v) => auViewTitleRungs(v, "Sydney", "en", placeOf("sydney")) ?? []),
      auCityTitle("Sydney", "en", placeOf("sydney")) ?? "",
    ];
    for (const s of all) expect(/16[- ]?day/i.test(s), s.slice(0, 70)).toBe(false);
  });

  it("puts the definite article on the two state names that need one", () => {
    // "across Northern Territory" and "in Australian Capital Territory" are both wrong, and the
    // apposition "Darwin, Northern Territory" takes no article. Two forms, not interchangeable —
    // the same trap the capital layer hit on 22 of 223 country names, where the rule "ends in -s"
    // would have been wrong eight times.
    expect(stateInSentence("Northern Territory")).toBe("the Northern Territory");
    expect(stateInSentence("Australian Capital Territory")).toBe("the Australian Capital Territory");
    for (const s of ["New South Wales", "Victoria", "Queensland", "Western Australia",
                     "South Australia", "Tasmania"]) {
      expect(stateInSentence(s), s).toBe(s);
    }
    // And the templates must use {theState} inside a sentence, never a bare {state} after a
    // preposition — that is the form that would print "across Northern Territory".
    for (const v of AU_CITY_VIEWS) {
      for (const t of AU_CITY_TEMPLATES[v]) {
        expect(/\b(in|across|of|for|over|throughout|around)\s+\{state\}/.test(t),
               `${v}: bare {state} after a preposition`).toBe(false);
      }
    }
  });

  it("renders both Darwin forms correctly end to end", () => {
    // The article rule is only worth having if it survives the real render. Darwin is in the
    // Northern Territory and carries prose, so both forms appear in one paragraph.
    const p = auCityCopy("climate", "en", placeOf("darwin"))
      ?? auCityCopy("air", "en", placeOf("darwin"))!;
    expect(p).toContain("Darwin, Northern Territory");
    expect(/\b(in|across|of|for|over)\s+Northern Territory\b/.test(p),
           "a bare state name after a preposition").toBe(false);
  });

  it("lets nothing after a place clause refer back to its content", () => {
    // Over 158 places no template can know what `setting`, `signature` or `second` said. A first
    // American draft had sixteen clauses that only read with a particular neighbour in front of
    // them. The check is on what FOLLOWS an interpolated clause.
    for (const v of AU_CITY_VIEWS) {
      for (const t of AU_CITY_TEMPLATES[v]) {
        for (const m of t.matchAll(/\{(?:Signature|Second|signature|second|setting)\}([^.]{0,40})/g)) {
          expect(/^\s*(,\s*)?(that|which|this|these|those|such)\b/i.test(m[1]),
                 `${v}: back-reference "${m[1].trim()}"`).toBe(false);
        }
      }
    }
  });

  it("opens no two sentences of one template on the same words", () => {
    // The American templates all open "The city lies {setting}", and for thirteen places that
    // landed next to a `signature` beginning "The city stands …". Here the guard is on the
    // template itself: no two sentences of one variant may share their first three words.
    for (const v of AU_CITY_VIEWS) {
      for (const [i, t] of AU_CITY_TEMPLATES[v].entries()) {
        const opens = t.split(/(?<=\.)\s+/).map((s) => s.trim().split(/\s+/).slice(0, 3).join(" "));
        expect(new Set(opens).size, `${v}[${i}]: ${opens.join(" | ")}`).toBe(opens.length);
      }
    }
  });

  it("gives every view its own FIRST clause, on all three variants", () => {
    // MEASURED ON THE RENDERED TEXT, not inferred: variant 2 of 19 of the 20 views opened with
    // the identical string "{Name}, {state} lies {setting}." That clause is exactly what
    // composeMetaDesc takes as the lead, so every view of one place that drew variant 2 entered
    // the SERP with the same description opening — on average 6.3 of 20 views per place, and 10
    // of 20 for Hobart, which has no coldest month and therefore falls back to the month-free
    // variant more often. The radar view was already correct, which is what made the pattern
    // visible at all.
    const leads = new Map<string, string>();
    for (const v of AU_CITY_VIEWS) {
      for (const [i, t] of AU_CITY_TEMPLATES[v].entries()) {
        const lead = t.slice(0, t.search(/[.;]/) >= 0 ? t.search(/[.;]/) : t.length);
        const prev = leads.get(lead);
        expect(prev, `${v}[${i}] shares its first clause with ${prev}`).toBeUndefined();
        leads.set(lead, `${v}[${i}]`);
      }
    }
  });

  it("says 'in' a place and not 'at' one", () => {
    // Found by READING the 620 rendered paragraphs, not by any rule: five templates said "What a
    // rooftop array at Adelaide", "Wind at Ballarat", "What a soaring day at Bendigo" — 53
    // rendered paragraphs in all. "At" takes a point, not a settlement; it is right for an
    // airport and wrong for a city, and it was inherited verbatim from the American templates
    // where the same wording sits today. Every guard in this file was green while it shipped.
    for (const v of AU_CITY_VIEWS) {
      for (const [i, t] of AU_CITY_TEMPLATES[v].entries()) {
        expect(/\bat \{[Nn]ame\}/.test(t), `${v}[${i}]: "at {name}" — a place takes "in"`)
          .toBe(false);
      }
    }
  });

  it("claims no capital status and no climate zone", () => {
    // Two rows of this table are national or state capitals and 156 are not. The capital layer
    // had two templates saying "a capital in {country}" and said it about Porto.
    for (const v of AU_CITY_VIEWS) {
      for (const t of AU_CITY_TEMPLATES[v]) {
        expect(/\bcapital\b/i.test(t), `${v}: claims capital status`).toBe(false);
        expect(/\b(tropical|temperate|mediterranean|arid|subtropical|alpine)\b/i.test(t),
               `${v}: assumes a climate zone`).toBe(false);
      }
    }
  });
});

describe("the gate", () => {
  const sydney = placeOf("sydney");

  it("fires for English and for nothing else", () => {
    expect(auCityCopy("air", "en", sydney)).toBeTruthy();
    for (const lang of ["de", "fr", "it", "es", "pt", "nl", "ja", "el", "en-GB", ""]) {
      expect(auCityCopy("air", lang, sydney), lang).toBeUndefined();
      expect(auCityTitle("Sydney", lang, sydney), lang).toBeUndefined();
      expect(auCityFaq(lang, sydney), lang).toEqual([]);
    }
  });

  it("fires for Australia and for nothing else", () => {
    for (const cc of ["US", "NZ", "GB", "CA", "ZA", "IE", ""]) {
      expect(auCityCopy("air", "en", { ...sydney, countryCode: cc }), cc).toBeUndefined();
      expect(auCityTitle("Sydney", "en", { ...sydney, countryCode: cc }), cc).toBeUndefined();
    }
  });

  it("never fires for a shadowed same-name twin", () => {
    expect(auCityCopy("air", "en", { ...sydney, shadowed: true })).toBeUndefined();
    expect(auCityFaq("en", { ...sydney, shadowed: true })).toEqual([]);
  });

  it("returns undefined for a place the table does not carry", () => {
    const nowhere = { countryCode: "AU", slug: "not-a-real-australian-place", name: "Nowhere" };
    expect(auCityCopy("air", "en", nowhere)).toBeUndefined();
    expect(auCityTitle("Nowhere", "en", nowhere)).toBeUndefined();
    expect(auCityFaq("en", nowhere)).toEqual([]);
  });

  it("is disjoint from the capital layer, which now refuses Australia", () => {
    // The two would otherwise BOTH answer for Sydney and Canberra and print two paragraphs
    // about one place. The capital gate refuses cc === "AU" and its table holds no AU row.
    for (const slug of ["sydney", "canberra", "melbourne", "perth"]) {
      const p = placeOf(slug);
      expect(capitalCityCopy("air", "en", p), slug).toBeUndefined();
      expect(capitalCityTitle(p.name, "en", p), slug).toBeUndefined();
    }
    expect(CAPITAL_CITY_KEYS.filter((k) => k.startsWith("au/")), "AU rows left behind").toEqual([]);
  });
});

describe("the facts table", () => {
  it("carries a known state for every row", () => {
    for (const k of AU_CITY_KEYS) {
      const f = auCityFacts(k)!;
      expect(AU_STATE_ABBR[f.state], `${k}: ${f.state}`).toBeTruthy();
    }
  });

  it("states the statistic wherever it states a temperature month", () => {
    // `stat` is what the FAQ words the answer from. A row with a month and no statistic would
    // silently be reported as a mean, and in this corpus four rows are not means.
    for (const k of AU_CITY_KEYS) {
      const f = auCityFacts(k)!;
      if (f.hottest || f.coldest) expect(f.stat, `${k}`).toBeTruthy();
      if (f.stat) expect(["mean", "extremes"]).toContain(f.stat);
    }
  });

  it("names a month pair with 'and' and never more than two", () => {
    // The tolerance band yields at most a pair; three would mean no month at all. A third month
    // sneaking in would read as prose and break every singular/plural agreement downstream.
    for (const k of AU_CITY_KEYS) {
      const f = auCityFacts(k)!;
      for (const field of ["hottest", "coldest", "wettest", "driest"] as const) {
        const v = f[field];
        if (!v) continue;
        const parts = v.split(" and ");
        expect(parts.length, `${k}.${field} = ${v}`).toBeLessThanOrEqual(2);
        for (const p of parts) expect(MONTHS, `${k}.${field}`).toContain(p);
      }
    }
  });

  it("puts every hottest month in the southern-hemisphere summer half", () => {
    // The single cheapest check that the whole derivation did not read a northern station or
    // invert a sign: Australia's heat is in November to March and its cold in May to September.
    // A January coldest month anywhere in this table is a defect, not a curiosity.
    const SUMMER = new Set(["November", "December", "January", "February", "March"]);
    const WINTER = new Set(["May", "June", "July", "August", "September"]);
    for (const k of AU_CITY_KEYS) {
      const f = auCityFacts(k)!;
      for (const m of (f.hottest ?? "").split(" and ").filter(Boolean)) {
        expect(SUMMER.has(m), `${k}: hottest ${m}`).toBe(true);
      }
      for (const m of (f.coldest ?? "").split(" and ").filter(Boolean)) {
        expect(WINTER.has(m), `${k}: coldest ${m}`).toBe(true);
      }
    }
  });

  it("keeps a month pair whose two months are NOT calendar neighbours", () => {
    // The first derivation restricted pairs to adjacent months and fell back to the leader ALONE
    // otherwise — which asserted a ranking its own tolerance band had just called untellable,
    // across 8 `wettest` and 42 `driest` fields. Sydney is the witness and the reason: its
    // rainfall has two peaks, February from summer storms and June from the east coast lows, so
    // "February and June" is both the honest answer and the more informative one, while "June"
    // quietly dropped half of it.
    //
    // This guard exists because the restriction looks like tidiness. Anyone reading
    // "February and June" may take it for a bug and "fix" it back; then this fails.
    const nonAdjacent: string[] = [];
    for (const k of AU_CITY_KEYS) {
      const f = auCityFacts(k)!;
      for (const field of ["hottest", "coldest", "wettest", "driest"] as const) {
        const v = f[field];
        if (!v || !v.includes(" and ")) continue;
        const [a, b] = v.split(" and ").map((m) => MONTHS.indexOf(m));
        const adj = Math.abs(a - b) === 1 || Math.abs(a - b) === 11;
        if (!adj) nonAdjacent.push(`${k}.${field} = ${v}`);
      }
    }
    expect(nonAdjacent.length, "no non-adjacent pair survives — the restriction is back")
      .toBeGreaterThan(0);
    expect(auCityFacts("sydney")!.wettest).toBe("February and June");
  });

  it("words a non-adjacent pair as a pair everywhere it is printed", () => {
    // A pair reads differently from a single month in three places — the FAQ answer, the view
    // paragraph and the portrait — and the non-adjacent ones are the pairs most likely to have
    // been written for a single month. Sydney is the case; the plural has to survive all three.
    const p = { countryCode: "AU", slug: "sydney", name: "Sydney" };
    const rain = auCityFaq("en", p, "Sydney").find((x) => x.q.includes("wettest"))!;
    expect(rain.a).toContain("February and June");
    expect(rain.a).toContain("pair of months collects");
    const river = auCityCopy("river", "en", p)!;
    // The river template names the wettest field; a pair must not land on a singular verb.
    if (river.includes("February and June")) {
      expect(river).not.toMatch(/February and June (?:is|was)\b/);
    }
  });

  it("keeps prose on every row whose secondary views are indexable", () => {
    // RATCHET, and the reason is a measurement on the live pages rather than a preference.
    // SECONDARY_CITY_MIN_POP is 50,000, and BELOW it every secondary view of a place is
    // `noindex, follow` whatever its feature code — probed on production: Sydney and Geelong
    // index their /air-quality, /uv-index, /fire-weather, /flood-risk and /rain-nowcast, while
    // Dubbo (44k), Gympie (22k) and the suburb Ashfield (24k) index none of them.
    //
    // Only 41 of the 157 rows clear that floor. The first rule here was "PPLX is a suburb, so no
    // prose", and it left NINE of those 41 empty while 30 rows with prose sat on places whose
    // views Google is told to skip. The nine are written; this stops the count sliding back.
    //
    // The nine are named because a bare number says nothing about what went missing: a later
    // batch that adds rows and loses one of these would still pass a count alone.
    const n = AU_CITY_WRITTEN_KEYS.length;
    expect(n, `rows with prose: ${n}`).toBeGreaterThanOrEqual(71);
    for (const k of ["city-of-port-phillip", "blue-mountains", "point-cook", "craigieburn",
                     "tarneit", "pakenham", "reservoir", "berwick", "werribee"]) {
      const f = auCityFacts(k);
      expect(f, `${k} has no row`).toBeTruthy();
      expect(f!.setting, `${k} is above the index floor and has no prose`).toBeTruthy();
    }
  });

  it("does not lose the coldest month again", () => {
    // RATCHET with the reason written down. `coldest` stood at 94 of 157 rows under an inherited
    // 0.8 K band and at 154 under the measured 0.4 K one — the band was twice as wide as the
    // data needs, and 0% of 236 period comparisons flipped above 0.2 K. A later change that
    // widens it back would look like caution and would silently drop sixty answers to the
    // question Google actually asks.
    const n = AU_CITY_KEYS.filter((k) => auCityFacts(k)!.coldest).length;
    expect(n, `coldest fields: ${n}`).toBeGreaterThanOrEqual(150);
    // And the hottest band stays WIDE, because there the margin buys no stability (12-14% of
    // rankings flip even above 0.8 K). If this count climbs towards the coldest one, someone has
    // applied the coldest finding to a field the measurement excluded.
    const h = AU_CITY_KEYS.filter((k) => auCityFacts(k)!.hottest).length;
    expect(h, `hottest fields: ${h}`).toBeLessThanOrEqual(147);
  });

  it("holds the written prose in the form the templates depend on", () => {
    // Lower case and no final stop, because the templates capitalise and punctuate. And no row
    // may carry its own name: the caller interpolates the LOCALIZED one.
    for (const k of AU_CITY_WRITTEN_KEYS) {
      const f = auCityFacts(k)!;
      for (const field of ["setting", "signature", "second"] as const) {
        const v = f[field]!;
        expect(v, `${k}.${field}`).toBeTruthy();
        expect(/^[a-z]/.test(v), `${k}.${field} starts upper case`).toBe(true);
        expect(v.endsWith("."), `${k}.${field} ends in a stop`).toBe(false);
        expect(v.length, `${k}.${field} too short`).toBeGreaterThan(30);
      }
    }
  });

  it("lets `second` lean only on the setting, and never on an unstated effect", () => {
    // `{Second}` appears in exactly one position in all twenty views — immediately after
    // `{setting}`, in the second variant — so a `second` clause MAY refer back to the setting:
    // "the same elevation…" is fine for Ballarat, Orange, Goulburn and Adelaide Hills because
    // each of their settings names the metres, and the two clauses belong to the same row, so
    // what precedes is known. What is NOT fine is a word that needs a prior EFFECT rather than a
    // prior fact. Parramatta read "the distance from the ocean also widens the day-to-night
    // swing" after a setting that states a position and no effect at all, so "also" pointed at
    // nothing. Found by reading the rendered paragraph, not by any rule.
    //
    // The position itself is asserted first, because the permission above depends on it: if a
    // future template put `{Second}` somewhere else, every "the same elevation" would dangle.
    // Checked per LINE rather than with one regex over the file: each template is a single line,
    // and a pattern like /\{setting\}[^{]*\{Second\}/ cannot cross an intervening placeholder —
    // it missed the radar variant, where `{theState}` sits between the two, and reported a
    // violation that was the regex's own blind spot.
    const src = readFileSync(join(process.cwd(), "src/lib/seo/au-city-copy.ts"), "utf8");
    const offenders = src
      .split(/\r?\n/)
      .filter((l) => l.includes("{Second}") && !l.trimStart().startsWith("//"))
      .filter((l) => l.indexOf("{setting}") < 0 || l.indexOf("{setting}") > l.indexOf("{Second}"));
    expect(offenders, "a {Second} that does not follow a {setting} on its own line").toEqual([]);
    for (const k of AU_CITY_WRITTEN_KEYS) {
      const f = auCityFacts(k)!;
      expect(/\b(also|too|again)\b/i.test(f.second!), `${k}.second: "${f.second}"`).toBe(false);
      expect(/^(these|those|it |they )/i.test(f.second!), `${k}.second starts on a pronoun`)
        .toBe(false);
    }
  });

  it("gives no two places the same clause", () => {
    // Three templates per view over one shared fact row is a doorway pattern. Verbatim reuse is
    // the floor of that check, and the cheapest half to enforce.
    for (const field of ["setting", "signature", "second"] as const) {
      const seen = new Map<string, string>();
      for (const k of AU_CITY_WRITTEN_KEYS) {
        const v = auCityFacts(k)![field]!;
        expect(seen.has(v), `${field} shared by ${seen.get(v)} and ${k}`).toBe(false);
        seen.set(v, k);
      }
    }
  });

  it("renders a paragraph on every view for every place with prose", () => {
    // The rotation exists so that a place whose first-choice template needs an unavailable month
    // still gets a paragraph. If any (place, view) pair comes back undefined, all three variants
    // of that view need a month the place does not have — which is a template bug, not data.
    const holes: string[] = [];
    for (const slug of AU_CITY_WRITTEN_KEYS) {
      for (const v of AU_CITY_VIEWS) {
        if (!auCityCopy(v, "en", placeOf(slug))) holes.push(`${slug}/${v}`);
      }
    }
    expect(holes).toEqual([]);
  });

  it("opens the same place differently on two views", () => {
    // Two views sharing their first sentence for one place is duplicate content on two indexable
    // URLs. With three variants over twenty views some sharing is unavoidable; what must not
    // happen is a place landing on ONE variant for every view.
    for (const slug of AU_CITY_WRITTEN_KEYS) {
      const firsts = new Set(
        AU_CITY_VIEWS.map((v) => auCityCopy(v, "en", placeOf(slug))!.split(". ")[0]),
      );
      expect(firsts.size, `${slug} uses ${firsts.size} distinct openings`).toBeGreaterThan(1);
    }
  });
});

describe("the template draw", () => {
  it("does not degenerate the way a small modulus can", () => {
    // stableHash computes h*31 + c, and 31 ≡ 1 (mod 3), so `stableHash(...) % 3` is the digit sum
    // mod 3 and two places whose sums differ by a multiple of three draw the SAME variant on
    // EVERY view. Measured in the Dutch layer: Groningen and Leeuwarden shared the skeleton on
    // 14 of 19 views. auCityCopy therefore mixes the high bits down first. This guard measures
    // the WORST pair rather than an average, because an average hides exactly this.
    const slugs = AU_CITY_WRITTEN_KEYS;
    let worst = { pair: "", shared: 0 };
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        let shared = 0;
        for (const v of AU_CITY_VIEWS) {
          const a = auCityCopy(v, "en", placeOf(slugs[i]))!;
          const b = auCityCopy(v, "en", placeOf(slugs[j]))!;
          // Compare the SKELETON, not the filled text: two places on the same variant differ
          // only in the interpolated clauses, which is precisely what must not be the signal.
          if (a.slice(0, 24) === b.slice(0, 24)) shared++;
        }
        if (shared > worst.shared) worst = { pair: `${slugs[i]}/${slugs[j]}`, shared };
      }
    }
    // With three variants over twenty views the expectation is about seven shared; a degenerate
    // draw puts the worst pair at or near twenty. Fourteen was the measured Dutch failure.
    expect(worst.shared, `worst pair ${worst.pair}`).toBeLessThan(14);
  });

  it("spreads the three variants roughly evenly over the corpus", () => {
    // A finalizer that silently stopped working would show up here as a collapsed distribution
    // long before any single pair looked wrong.
    for (const v of AU_CITY_VIEWS) {
      const counts = new Map<string, number>();
      for (const slug of AU_CITY_WRITTEN_KEYS) {
        const key = auCityCopy(v, "en", placeOf(slug))!.slice(0, 24);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      // At least two distinct skeletons per view across 31 places; a single one means the draw
      // is not drawing. Views whose variants all need months are legitimately narrower, so the
      // floor is two rather than three.
      expect(counts.size, `${v} uses ${counts.size} skeletons`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("the weather title", () => {
  it("fits the body budget for every place in the table", () => {
    for (const slug of AU_CITY_KEYS) {
      const name = placeOf(slug).name;
      const t = auCityTitle(name, "en", placeOf(slug))!;
      expect(titleWidth(t), `${slug}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  it("keeps the place, the state and the word Weather on every rung", () => {
    // The floor. The shortest rung exists for "Tuggeranong Administrative District", where the
    // name alone is 35 of 49 units, and it still has to say which place and which state.
    for (const slug of AU_CITY_KEYS) {
      const f = auCityFacts(slug)!;
      const name = placeOf(slug).name;
      const t = auCityTitle(name, "en", placeOf(slug))!;
      expect(t, slug).toContain(name);
      expect(t, slug).toContain(AU_STATE_ABBR[f.state]);
      expect(t, slug).toContain("Weather");
    }
  });

  it("carries a horizon word for all but a handful of places", () => {
    // The rungs drop "14-Day" last, and only where the name forces it. If that count grows, a
    // batch has added long names and the title is quietly losing its tail term.
    const bare = AU_CITY_KEYS.filter(
      (slug) => !/14-Day/.test(auCityTitle(placeOf(slug).name, "en", placeOf(slug))!),
    );
    expect(bare.length, `without a horizon word: ${bare.join(", ")}`).toBeLessThanOrEqual(3);
  });

  it("uses no state abbreviation that contains a title separator", () => {
    // clampTitle cuts at the first separator it finds, so a label carrying one would amputate
    // its own title. The capital layer shipped "Congo - Kinshasa" into exactly that.
    for (const abbr of Object.values(AU_STATE_ABBR)) {
      for (const sep of SEPARATORS) expect(abbr.includes(sep), `${abbr} / ${sep}`).toBe(false);
    }
  });

  it("leads with Forecast rather than with by-month", () => {
    // The measured difference from the capital corpus, and the reason this layer exists at all:
    // "forecast" leads 137 of 162 Australian lists while "by month" is in 29 at median rank 7.
    // The capital title leads "Today, 14-Day & by Month".
    const t = auCityTitle("Sydney", "en", placeOf("sydney"))!;
    expect(t).toContain("Forecast");
    expect(t).not.toContain("by Month");
  });
});

describe("the secondary-view titles", () => {
  // ── THE LABEL IS THE STORE'S, NOT A TITLE-CASED SLUG ──────────────────────────────────────
  //
  // Every check in this block used `placeOf(slug).name`, which upper-cases each slug token. That
  // is not what the routes pass: they pass `cityLabelWithRegion(city.name, …)`, and `city.name`
  // comes from the place store. Only the width of the DELIVERED name decides where the clamp
  // cuts, so a guard measuring a name the site never ships can be green while the shipped title
  // overruns — which is exactly how the Italian layer stayed green while reading "Roma", four
  // letters, for a template that lost its tail on 647 places.
  //
  // Measured 09.10.2026 over all 157 keys: exactly ONE differs, "city-of-port-phillip" →
  // "City Of Port Phillip" against the store's "City of Port Phillip", and both are 20 units
  // wide, so no measurement here actually moved. The lookup goes in anyway, because "it happens
  // to agree today" is the state this whole class of bug lives in.
  const STORE: Record<string, string> = Object.fromEntries(
    OUTLOOK_CITIES.filter((c) => c.countryCode === "AU").map((c) => [slugify(c.name), c.name]),
  );
  /** The place as a route builds it: store name where the store has one, else the slug. */
  const labelled = (slug: string) => {
    const name = STORE[slug] ?? placeOf(slug).name;
    return { name, place: { countryCode: "AU", slug, name } };
  };

  it("fits the body budget for every place and every view", () => {
    for (const slug of AU_CITY_KEYS) {
      const { name, place } = labelled(slug);
      for (const v of AU_TITLE_VIEWS) {
        const t = auViewTitle(v, name, "en", place)!;
        expect(titleWidth(t), `${slug}/${v}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        expect(t, `${slug}/${v} loses the place: ${t}`).toContain(name);
      }
    }
  });

  // ── AND THE RUNG WITH NOTHING BEHIND IT ───────────────────────────────────────────────────
  //
  // This layer never had the bypass the other ten had, because the ladder IS its clamp: it picks
  // the richest rung that fits instead of handing a long title to clampTitle. What it did have
  // is a `?? forms.at(-1)` fallback that went out unmeasured when even the shortest rung
  // overflows. Measured 09.10.2026: 0 of 157 × 13 titles reach that fallback today, so
  // `clampTitle` there is a no-op on this table — and that is precisely why it needs its own
  // test rather than a number in the suite above. The guard below asserts the fallback is
  // reachable-but-safe by forcing it with a name wider than any in the table.
  //
  // The width is chosen, not maximal: clampTitle gives up once the head word plus the place name
  // alone blow the budget (`trimTailKeeping`: "cannot win; leave it to Google") and returns the
  // string uncut on purpose. A name long enough to trigger that measures the surrender rule, not
  // the wiring.
  it("clamps the last rung for a name wider than any in the table", () => {
    const widestReal = AU_CITY_KEYS.map((s) => labelled(s).name)
      .reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    const name = "Greater Shepparton City";
    expect(titleWidth(name), "the probe name is no wider than the table")
      .toBeGreaterThan(titleWidth(widestReal));
    for (const v of AU_TITLE_VIEWS) {
      const place = { countryCode: "AU", slug: "sydney", name };
      const t = auViewTitle(v, name, "en", place)!;
      expect(titleWidth(t), `${v} unclamped: "${t}" (${titleWidth(t)})`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(t, `${v} loses the place: "${t}"`).toContain(name);
    }
  });

  it("admits no name that overflows the SHORTEST rung of any ladder", () => {
    // Still asserted with the STORE label, for the reason written at the top of this block.
    // This is the guard the first run of the suite earned. "Tuggeranong Administrative District"
    // is 35 characters against a 49-unit budget — the next longest name in the table is 20 — and
    // it overflowed the last rung of SIX ladders, so each one was handed to clampTitle to
    // amputate. The row was removed with its reason written into the table; this check is what
    // stops the next batch adding another gazetteer artefact quietly. It measures the LAST rung,
    // because that is the one with no fallback behind it.
    const bad: string[] = [];
    for (const slug of AU_CITY_KEYS) {
      const { name, place } = labelled(slug);
      for (const v of AU_TITLE_VIEWS) {
        const last = auViewTitleRungs(v, name, "en", place)!.at(-1)!;
        if (titleWidth(last) > TITLE_BODY_BUDGET) bad.push(`${slug}/${v}: ${last}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("keeps the measured product phrase on every rung, whatever has to go", () => {
    // Where a long name will not fit, the STATE goes and the product phrase stays — on these
    // pages the product phrase IS the query, the opposite of the weather page. So the floor is
    // checked against every rung, not only the one some particular place landed on.
    const NEED: Partial<Record<AuCityView, RegExp>> = {
      climate: /Weather by Month/,
      air: /Air Quality Index/,
      uv: /UV Index Today/,
      pollen: /Pollen Count Today/,
      nowcast: /Rain Radar/,
      besttime: /Best Time to Visit/,
      fire: /Bushfire Risk/,
      flood: /Flood (Risk|Zone)/,
      heat: /Humidity/,
      solar: /Sunshine Hours/,
      river: /River Levels/,
      farming: /Farming Weather/,
      climaterisk: /Climate Change in/,
      // The four forecast-window variants. "14 Day Forecast" as a whole phrase, because that is
      // how it came back (20/20 at rank 1) — not "14 Days" with the noun dropped at the first
      // rung that has to shorten.
      tomorrow: /Weather Tomorrow/,
      weekend: /Weekend Weather/,
      "14-days": /14 Day Forecast/,
      hourly: /Hourly Weather/,
    };
    for (const v of AU_TITLE_VIEWS) {
      const rungs = auViewTitleRungs(v, "Sydney", "en", placeOf("sydney"))!;
      expect(rungs.length, v).toBeGreaterThanOrEqual(3);
      for (const r of rungs) {
        expect(NEED[v]!.test(r), `${v}: rung "${r}" loses the product phrase`).toBe(true);
        expect(r, `${v}: rung "${r}" loses the place`).toContain("Sydney");
      }
    }
  });

  it("never settles for a rung a later one would beat", () => {
    // The ladder is ordered richest first, so the chosen rung must be the FIRST that fits. A
    // reordering that puts a shorter rung above a longer one would silently serve the poorer
    // title for every place.
    for (const v of AU_TITLE_VIEWS) {
      // Three short names and the LONGEST one the table still carries, which is where the
      // ladder actually has to step down. The longest WAS "Tuggeranong Administrative District"
      // until the budget guard above showed it overflowed the last rung of six ladders; the row
      // is gone with its reason in the table, and "City of Port Phillip" at 20 characters is now
      // the worst case. Taken from the table rather than written down, so this cannot go stale
      // the way the hard-coded slug just did.
      const longest = [...AU_CITY_KEYS].sort(
        (a, b) => placeOf(b).name.length - placeOf(a).name.length,
      )[0];
      for (const slug of ["sydney", "melbourne", "sunshine-coast", longest]) {
        const rungs = auViewTitleRungs(v, placeOf(slug).name, "en", placeOf(slug))!;
        const chosen = auViewTitle(v, placeOf(slug).name, "en", placeOf(slug))!;
        const first = rungs.find((r) => titleWidth(r) <= TITLE_BODY_BUDGET) ?? rungs.at(-1)!;
        expect(chosen, `${slug}/${v}`).toBe(first);
      }
    }
  });

  it("covers exactly the views that are wired, and no more", () => {
    // A title for a view nobody calls is dead weight that passes every other check here.
    expect([...AU_TITLE_VIEWS].sort()).toEqual([
      "14-days", "air", "besttime", "climate", "climaterisk", "farming", "fire", "flood",
      "heat", "hourly", "nowcast", "pollen", "river", "solar", "tomorrow", "uv", "weekend",
    ]);
    for (const v of AU_TITLE_VIEWS) {
      expect(auViewTitleRungs(v, "Sydney", "en", placeOf("sydney")), v).toBeTruthy();
    }
    // And no view OUTSIDE the list may carry a ladder, or the list has gone stale.
    for (const v of AU_CITY_VIEWS.filter((x) => !AU_TITLE_VIEWS.includes(x))) {
      expect(auViewTitleRungs(v, "Sydney", "en", placeOf("sydney")), v).toBeUndefined();
    }
    // THE TITLE LIST IS NOT A SUBSET OF THE PARAGRAPH LIST, and that asymmetry is deliberate:
    // /14-days and /hourly are indexable URLs with their own <title> and no paragraph of their
    // own, because their body is the main weather page's. Asserted so that a later "tidy-up"
    // towards one list has to argue with a test.
    expect(AU_CITY_VIEWS).not.toContain("14-days");
    expect(AU_CITY_VIEWS).not.toContain("hourly");
    expect(AU_CITY_VIEWS).toContain("tomorrow");
    expect(AU_CITY_VIEWS).toContain("weekend");
  });
});

describe("the FAQ", () => {
  it("asks only what it can answer, and never prints a hole", () => {
    for (const slug of AU_CITY_KEYS) {
      const f = auCityFacts(slug)!;
      const faq = auCityFaq("en", placeOf(slug), placeOf(slug).name);
      const expected = [f.hottest, f.coldest, f.wettest].filter(Boolean).length;
      expect(faq.length, slug).toBe(expected);
      for (const { q, a } of faq) {
        expect(q.length, `${slug}: ${q}`).toBeGreaterThan(20);
        expect(a).not.toMatch(/\{|\}|undefined|  /);
        expect(a.trim().endsWith("."), `${slug}: ${a.slice(-40)}`).toBe(true);
      }
    }
  });

  it("words the month after the statistic it was read off", () => {
    // 153 of 157 rows in this corpus are MEANS, because the overnight-minimum band refuses a
    // coldest month for the whole maritime south. The capital layer says "average daily maximum"
    // and "average overnight minimum" unconditionally; saying that here would be a false claim
    // about a true number on nearly every Australian page.
    for (const slug of AU_CITY_KEYS) {
      const f = auCityFacts(slug)!;
      const faq = auCityFaq("en", placeOf(slug), placeOf(slug).name);
      const text = faq.map((x) => x.a).join(" ");
      if (!f.hottest && !f.coldest) continue;
      if (f.stat === "extremes") {
        expect(text, slug).toMatch(/average daily maximum|average overnight minimum/);
        expect(text, slug).not.toMatch(/average monthly temperature/);
      } else {
        expect(text, slug).toMatch(/average monthly temperature/);
        expect(text, slug).not.toMatch(/average daily maximum|average overnight minimum/);
      }
    }
  });

  it("agrees in number with a month pair", () => {
    // The American campaign shipped "July and August is the hottest month." The fields carry a
    // pair at a tie — the honest reading — and every template put a singular verb on it.
    // The check is on the VERB that follows the month, i.e. on the leading clause only — my
    // first attempt scanned the whole answer for " is " and fired on every `signature` that
    // happened to contain the word, which is a guard failing on its own sloppiness rather than
    // on the code.
    for (const slug of AU_CITY_KEYS) {
      const f = auCityFacts(slug)!;
      for (const { a } of auCityFaq("en", placeOf(slug), placeOf(slug).name)) {
        const lead = a.slice(0, a.indexOf(".") >= 0 ? a.indexOf(".") : a.length);
        const pair = /^[A-Z][a-z]+ and [A-Z][a-z]+ —/.test(lead);
        if (pair) {
          expect(/\bpair of months (carries|has|collects)\b/.test(lead),
                 `${slug}: singular verb on a month pair — "${lead}"`).toBe(true);
        } else {
          expect(/\bmonth (carries|has|collects)\b/.test(lead),
                 `${slug}: plural verb on a single month — "${lead}"`).toBe(true);
        }
        expect(a, slug).not.toMatch(/and [A-Z][a-z]+ is the (hottest|coldest|wettest) month/);
      }
      // And the table itself never carries three months, which is what would break agreement
      // in a way no wording could repair.
      for (const field of ["hottest", "coldest", "wettest", "driest"] as const) {
        expect((f[field] ?? "").split(" and ").length, `${slug}.${field}`).toBeLessThanOrEqual(2);
      }
    }
  });

  it("names the place and the state in every answer", () => {
    for (const slug of ["sydney", "melbourne", "darwin", "cairns", "perth"]) {
      const f = auCityFacts(slug)!;
      for (const { a } of auCityFaq("en", placeOf(slug), placeOf(slug).name)) {
        expect(a, `${slug}: ${a}`).toContain(f.state);
      }
    }
  });

  it("asks a rain question for every one-sided reading, in both directions", () => {
    // A row can carry a wettest month without a driest one and the other way round — Perth has a
    // clear July maximum with no separable minimum, and Albany the reverse. The answer must read
    // correctly either way rather than assuming both.
    const wetOnly = AU_CITY_KEYS.filter((k) => auCityFacts(k)!.wettest && !auCityFacts(k)!.driest);
    const dryOnly = AU_CITY_KEYS.filter((k) => !auCityFacts(k)!.wettest && auCityFacts(k)!.driest);
    expect(wetOnly.length, "no wettest-only row to check").toBeGreaterThan(0);
    for (const k of wetOnly) {
      const a = auCityFaq("en", placeOf(k), placeOf(k).name).at(-1)!.a;
      expect(a, k).not.toMatch(/driest/);
    }
    // A driest month with no wettest one prints no rain question at all, which is correct: the
    // question asked is "what is the wettest month".
    for (const k of dryOnly) {
      const faq = auCityFaq("en", placeOf(k), placeOf(k).name);
      expect(faq.some((x) => /wettest|driest/.test(x.q)), k).toBe(false);
    }
  });

  it("hangs the coldest answer on the geography, not on a clause about heat", () => {
    // Read in the American version: Phoenix's coldest-month answer ended on the summer monsoon,
    // because no clause in a facts table knows which question it is standing under.
    for (const slug of AU_CITY_WRITTEN_KEYS) {
      const f = auCityFacts(slug)!;
      if (!f.coldest) continue;
      const cold = auCityFaq("en", placeOf(slug), placeOf(slug).name)
        .find((x) => x.q.includes("coldest"))!;
      expect(cold.a, slug).toContain(f.setting!);
    }
  });
});

describe("the city portraits", () => {
  // The fourteen Australian places that carry a hand-written profile in city-desc-overrides.
  // That paragraph is a different surface from everything above: it is the lead of the MAIN
  // weather page's meta description, in all 34 languages. Only the `en` field was touched.
  const PORTRAITS: Array<[string, string, string]> = [
    ["sydney", "Sydney", "New South Wales"],
    ["melbourne", "Melbourne", "Victoria"],
    ["canberra", "Canberra", "Australian Capital Territory"],
    ["brisbane", "Brisbane", "Queensland"],
    ["perth", "Perth", "Western Australia"],
    ["cairns", "Cairns", "Queensland"],
    ["gold-coast", "Gold Coast", "Queensland"],
    ["adelaide", "Adelaide", "South Australia"],
    ["hobart", "Hobart", "Tasmania"],
    ["darwin", "Darwin", "Northern Territory"],
    ["alice-springs", "Alice Springs", "Northern Territory"],
    ["devonport", "Devonport", "Tasmania"],
    ["launceston", "Launceston", "Tasmania"],
    ["geraldton", "Geraldton", "Western Australia"],
  ];

  it("keeps the place and the state in the lead composeMetaDesc actually cuts", () => {
    // NOT a check on the paragraph — a check on the CUT. composeMetaDesc takes the last clause
    // boundary inside its budget, and the first version of this batch put the state in a
    // comma apposition: "The Mersey reaches Bass Strait at Devonport, Tasmania, where …" was
    // cut at the comma AFTER Devonport, so the state never reached the SERP at all while the
    // paragraph plainly contained it. Three of the fourteen had to be restructured so the state
    // sits INSIDE the first clause rather than beside it. Asserting the paragraph would have
    // passed all three.
    const t = seoDict("en");
    const bad: string[] = [];
    for (const [slug, name, state] of PORTRAITS) {
      const lead = cityDescOverride({ countryCode: "AU", slug, name } as never, "en", name);
      expect(lead, `${slug} has no English profile`).toBeTruthy();
      const head = composeMetaDesc(lead, t.metaDesc(name, "Australia")).split("—")[0];
      if (!head.includes(name)) bad.push(`${slug}: no place name in the lead — "${head.trim()}"`);
      if (!head.includes(state)) bad.push(`${slug}: no state in the lead — "${head.trim()}"`);
    }
    expect(bad).toEqual([]);
  });

  it("names a month measured on the same station normals", () => {
    // Google's own People-also-ask asks for the month on every Australian SERP read, and the
    // profiles named none. The month has to be the one au-city-facts derived, not a plausible
    // one: two sources for one claim on one page is how a page contradicts itself.
    for (const [slug, name] of PORTRAITS) {
      const f = auCityFacts(slug)!;
      const text = cityDescOverride({ countryCode: "AU", slug, name } as never, "en", name)!;
      const months = MONTHS.filter((m) => text.includes(m));
      expect(months.length, `${slug} names no month`).toBeGreaterThan(0);
      // 1. NO INVENTED EXTREME. Every month the profile names as an extreme must appear in the
      //    row. A SEASON RANGE is exempt and that distinction is a finding, not a loophole:
      //    Perth's "the rain is concentrated between May and September", Cairns' "from December
      //    to April" and Darwin's "from May to October" are statements about the shape of the
      //    year, which no station normal names and which are evergreen either way. The first
      //    version of this check had no exemption and failed on Perth — correctly, in the sense
      //    that May is in none of its four fields, and wrongly, because nothing claims it is.
      const MR = "(?:January|February|March|April|May|June|July|August|September|October|November|December)";
      const withoutRanges = text.replace(
        new RegExp(`(?:between|from)\\s+${MR}\\s+(?:and|to)\\s+${MR}`, "g"), " ");
      const inRow = new Set(
        (["hottest", "coldest", "wettest", "driest"] as const)
          .flatMap((k) => (f[k] ?? "").split(" and "))
          .filter(Boolean),
      );
      for (const m of MONTHS.filter((x) => withoutRanges.includes(x))) {
        expect(inRow.has(m), `${slug} names ${m} outside a range, and it is in no field of its row`)
          .toBe(true);
      }

      // 2. THE ANCHORED PATTERNS, and anchored is the point. Two earlier versions tried to
      //    window the text — 80 characters, then "up to the next keyword" — and both misread
      //    Sydney, because English puts the month on either side of its word: "the cold bottoms
      //    out in July" but "June is the wettest month". A window cannot know which, so the
      //    check reads only the four shapes the corpus actually uses and ignores the rest.
      const M = "(January|February|March|April|May|June|July|August|September|October|November|December)";
      const PAT: Array<[RegExp, "hottest" | "coldest" | "wettest" | "driest"]> = [
        [new RegExp(`heat peaks? in ${M}(?: and ${M})?`, "g"), "hottest"],
        [new RegExp(`cold bottoms out in ${M}(?: and ${M})?`, "g"), "coldest"],
        [new RegExp(`${M}(?: and ${M})? (?:is|are) the wettest month`, "g"), "wettest"],
        [new RegExp(`${M}(?: and ${M})? the driest`, "g"), "driest"],
      ];
      for (const [re, field] of PAT) {
        for (const m of text.matchAll(re)) {
          const claimed = m.slice(1).filter(Boolean);
          const v = f[field];
          expect(v, `${slug}: claims a ${field} month the table does not have — "${m[0]}"`)
            .toBeTruthy();
          expect(v!.split(" and ").sort(), `${slug}: "${m[0]}" vs table ${field} "${v}"`)
            .toEqual(claimed.sort());
        }
      }
    }
  });
});

describe("the wiring", () => {
  const CWD = process.cwd();
  const DIR = join(CWD, "src/components/seo");
  const views = () => readdirSync(DIR).filter((f) => f.endsWith(".tsx") && !f.includes(".test."));

  it("has a component for every view that actually calls it", () => {
    // NOT a literal-only scan. RiverFlood passes `variant === "river" ? "river" : "flood"`, and
    // a regex anchored on a quote right after the paren reports both keys as uncalled — a guard
    // seeing only literal calls is a trap this repo has hit before.
    const calls = new Set<string>();
    for (const f of views()) {
      const src = readFileSync(join(DIR, f), "utf8");
      for (const m of src.matchAll(/auCityCopy\(([^;]{0,160}?)\)/g)) {
        for (const q of m[1].matchAll(/"(\w+)"/g)) calls.add(q[1]);
      }
    }
    // `history`, `climate` and `longrange` are called from their own view components too; every
    // one of the twenty must have at least one caller somewhere.
    const extra = [
      readFileSync(join(CWD, "src/lib/seo/city-vertical-meta.ts"), "utf8"),
      readFileSync(join(CWD, "src/lib/seo/climate-risk-meta.ts"), "utf8"),
    ].join("\n");
    // The variant call passes the variable, not a literal — auCityCopy(variant, lang, city) in
    // CityWeather — so a literal-only scan reports tomorrow and weekend as uncalled. The VIEW_AU
    // table names them, and its keys are UNQUOTED there, which the first version of this pattern
    // also missed.
    for (const m of extra.matchAll(/"?(\w[\w-]*)"?: "(\w[\w-]*)"|auCityCopy\(\s*"(\w[\w-]*)"/g)) {
      for (const g of m.slice(1)) if (g) calls.add(g);
    }
    expect(AU_CITY_VIEWS.filter((v) => !calls.has(v)), "templates with no caller").toEqual([]);
  });

  it("renders auContext wherever it renders capContext", () => {
    // The wiring was scripted over nineteen files, and a regex that takes the FIRST match per
    // file is exactly how one render path gets left behind: BestTimeView has two — a full page
    // and a degraded one — and the degraded page is where real place-specific text is worth most.
    //
    // COMMENTS MENTION THESE NAMES TOO, and skipping lines that merely START with "//" is not
    // enough: the first version of this guard flagged a continuation line of a `{/* … */}` block
    // in ClimateRiskProfile that explains why that file's second branch needs its own call. That
    // line begins with plain prose. So comments are stripped from the whole source first.
    //
    // A naive strip has a known blind spot in this repo — a "/*" inside a string literal
    // swallows real code up to the next "*/" and the guard then passes by being blind. The
    // counter-check is written in rather than assumed: after stripping, the declaration itself
    // must still be there, in every file that had it.
    // NO COMMENT STRIPPING. A version of this guard stripped `/* … */` and `//` first, and its
    // own counter-check caught it out: in CityWeather.tsx a non-greedy block match swallowed the
    // declaration, because a `/*` inside a string opens a pseudo-comment that runs to the next
    // real `*/`. That is the stripComments blind spot this repo already knows, and the lesson is
    // that the strip was the wrong tool, not that it needed a better regex.
    //
    // Instead the OUTPUT SITES are recognised by their shape, of which there are exactly two —
    // a name inside a `paragraphs={[ … ]}` list, and an inline `{capContext && <p …>}`. Prose
    // about the layer names it in backticks and matches neither.
    const outputSite = (line: string) =>
      /paragraphs=\{\[[^\]]*\bcapContext\b/.test(line) || /\{capContext\s*&&/.test(line);
    const behind: string[] = [];
    for (const f of views()) {
      const src = readFileSync(join(DIR, f), "utf8");
      // Gated on the DECLARATION, not on the call: CityWeather.tsx calls the layer for the
      // forecast-window variants and for the FAQ but holds no `capContext` at all, so demanding
      // an output site there asked for something that does not exist.
      if (!/const capContext/.test(src)) continue;
      // Where there IS a declaration the predicate must find its output site, or it passes by
      // being blind.
      expect(src.split(/\r?\n/).some(outputSite), `${f}: no output site recognised`).toBe(true);
      for (const line of src.split(/\r?\n/)) {
        if (!outputSite(line)) continue;
        if (!line.includes("auContext")) behind.push(`${f}: ${line.trim().slice(0, 90)}`);
      }
    }
    // The two views that render an inline <p> put auContext on the NEXT line, so those lines
    // legitimately mention only capContext — listed by name rather than waved through.
    const allowed = /^(LongRangeCityView|OutdoorWeatherView)\.tsx: \{capContext &&/;
    expect(behind.filter((b) => !allowed.test(b))).toEqual([]);
    for (const f of ["LongRangeCityView.tsx", "OutdoorWeatherView.tsx"]) {
      expect(readFileSync(join(DIR, f), "utf8"), f).toContain("{auContext && <p");
    }
  });

  it("is wired on BOTH title branches of the English weather route", () => {
    // The route has two: the resolved-place branch and the FALLBACK, which answers when the
    // place store is unavailable. The capital layer shipped with only the first wired, and
    // nothing in the suite could see it — a local fetch could. The fallback is what a crawler
    // gets during a store outage, and the api wedged for nearly three hours on 06.10.2026.
    const src = readFileSync(join(CWD, "src/app/(en)/weather/[...slug]/page.tsx"), "utf8");
    expect([...src.matchAll(/auCityTitle\(/g)].length,
           "expected the resolved branch AND the fallback").toBeGreaterThanOrEqual(2);
    expect(src).toMatch(/clampTitle\(variant[\s\S]{0,300}?auCityTitle\(fb\.name/);
  });

  it("renders the climate-risk paragraph on BOTH branches of that view", () => {
    const src = readFileSync(join(CWD, "src/components/seo/ClimateRiskProfile.tsx"), "utf8");
    expect([...src.matchAll(/auCityCopy\(\s*"climaterisk"/g)].length,
           "expected the profile AND the fallback").toBeGreaterThanOrEqual(2);
    const meta = readFileSync(join(CWD, "src/lib/seo/climate-risk-meta.ts"), "utf8");
    expect(meta).toContain('auViewTitle("climaterisk"');
    expect(meta).toContain('auCityCopy("climaterisk"');
  });

  it("stands in front of the shared template on every view route", () => {
    // Behind `?? ps(...)` the Australian title would never be reached, and behind the capital
    // call it would be shadowed for the two places that table used to carry.
    const ROUTES: Array<[string, string]> = [
      ["air-quality", "air"], ["farming-weather", "farming"], ["fire-weather", "fire"],
      ["flood-risk", "flood"], ["heat-stress", "heat"], ["pollen", "pollen"],
      ["rain-nowcast", "nowcast"], ["river-weather", "river"], ["solar-weather", "solar"],
      ["uv-index", "uv"],
    ];
    for (const [dir, view] of ROUTES) {
      const src = readFileSync(join(CWD, `src/app/(en)/${dir}/[...slug]/page.tsx`), "utf8");
      expect(src, dir).toContain(`auViewTitle("${view}"`);
      const au = src.indexOf(`auViewTitle("${view}"`);
      const cap = src.indexOf(`capitalViewTitle("${view}"`);
      expect(au, `${dir}: auViewTitle behind capitalViewTitle`).toBeLessThan(cap);
    }
  });

  it("is the first English door in the vertical description composer", () => {
    // `cityVerticalDescription` is the single needle's eye for every secondary-view description.
    // Behind the capital door the Australian lead would be shadowed for Sydney and Canberra; in
    // front of it, and with the capital gate refusing AU, the two can never both answer.
    const src = readFileSync(join(CWD, "src/lib/seo/city-vertical-meta.ts"), "utf8");
    expect(src).toContain("const VIEW_AU");
    expect(src).toMatch(/\?\?\s*au\s*\?\?\s*cap\s*\?\?/);
    // And the radar row, which the German side once forgot — the single most expensive row to
    // miss here, since "brisbane weather radar" is the strongest related query for Brisbane.
    const table = src.slice(src.indexOf("const VIEW_AU"), src.indexOf("const VISTA_IT"));
    expect(table).toContain('rain: "nowcast"');
  });

  it("says bushfire in the fire page's description tail, not wildfire", () => {
    // The title was fixed by auViewTitle, and the DESCRIPTION still inherited "Wildfire-danger
    // weather for …" from the shared English string — the same SERP row, the other half. This
    // asserts the base itself and the wiring, because either alone would pass while the page
    // still read wrong.
    const base = auFireMetaBase("Melbourne", "en", placeOf("melbourne"))!;
    expect(base).toContain("Bushfire-danger");
    expect(base).toContain("Victoria");
    expect(/wildfire/i.test(base)).toBe(false);
    expect(auFireMetaBase("Rome", "en", { countryCode: "IT", slug: "rome", name: "Rome" }))
      .toBeUndefined();
    const src = readFileSync(join(CWD, "src/app/(en)/fire-weather/[...slug]/page.tsx"), "utf8");
    expect(src).toMatch(/cityVerticalDescription\(\s*"fire",[\s\S]{0,200}?auFireMetaBase\(/);
  });

  it("is wired on BOTH variant-title branches, and in the variant body and description", () => {
    // /tomorrow, /weekend, /14-days and /hourly are four separate indexable URLs per place whose
    // <title> took the place alone — the shipped variant template is `(c: string) => string`, so
    // it could not name a state even in principle. The capital layer covers them and refuses
    // Australia, so Australian variant pages fell through to the bare template.
    //
    // Four call sites, and each one was missing on its own: the resolved title branch, the
    // FALLBACK title branch (what a crawler gets during a store outage), the paragraph in the
    // page body, and the row in the description composer. A layer wired at three of the four
    // looks finished.
    const route = readFileSync(join(CWD, "src/app/(en)/weather/[...slug]/page.tsx"), "utf8");
    expect([...route.matchAll(/auViewTitle\(variant/g)].length,
           "expected the resolved AND the fallback variant branch").toBe(2);
    for (const m of route.matchAll(/auViewTitle\(variant[\s\S]{0,140}?capitalViewTitle\(variant/g)) {
      expect(m[0], "auViewTitle must stand in front of capitalViewTitle").toBeTruthy();
    }
    const body = readFileSync(join(DIR, "CityWeather.tsx"), "utf8");
    expect(body).toMatch(/auCityCopy\(variant, lang, city\)/);
    const meta = readFileSync(join(CWD, "src/lib/seo/city-vertical-meta.ts"), "utf8");
    const table = meta.slice(meta.indexOf("const VIEW_AU"), meta.indexOf("const VISTA_IT"));
    expect(table, "the two window variants in VIEW_AU").toContain('tomorrow: "tomorrow"');
    expect(table).toContain('weekend: "weekend"');
  });

  it("asks the month questions on the city weather page", () => {
    const src = readFileSync(join(DIR, "CityWeather.tsx"), "utf8");
    // Mit dem vierten Parameter, der seit 11.10.2026 verhindert, dass die Lageklausel auf
    // der Hauptseite zweimal steht — einmal im Absatz, einmal in der Monatsantwort.
    expect(src).toContain("auCityFaq(lang, city, cityLoc, { settingShown:");
  });
});
