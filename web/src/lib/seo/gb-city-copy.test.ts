// GUARD for the English extra paragraph on UK city views (gb-city-copy + gb-city-facts).
//
// Modelled on us-city-copy.test.ts, and for the same reason: this paragraph goes onto 18 views
// times 476 places, so a defect is never one page. Five groups of checks:
//
//   THE GATE      — nothing may render in another language, for a place outside the UK, for a
//                   shadowed twin, or without a facts entry. And nothing for LONDON, which
//                   capital-city-copy owns; a facts key for it would put two evergreen
//                   paragraphs on the same view, and that is the one failure mode this layer
//                   can cause that the others cannot.
//   THE TEXT      — every placeholder filled, every view speaking its own BRITISH product word,
//                   the county or the nation named, no two places alike on one view, no place
//                   alike on two views, and the composition traps the US and German layers paid
//                   for: a lower-case clause opening a sentence, a clause after a place clause
//                   referring back to it, a singular verb on a tied month.
//   THE FLOOR     — rule D of gb-city-copy: the MIDDLE template of every view must be free of
//                   every OPTIONAL field, because nine cities have no `region` and many have no
//                   month. Without that rung the rotation can run out and a city gets nothing.
//                   This is the UK-specific invariant and it is why coverage is total.
//   THE PLACE     — a town is called a town and a city a city. The templates said "the city"
//                   outright, which was true of the 96 places the layer started with and false of
//                   most of the 381 added after them; see the {place} note in gb-city-copy. This
//                   is the group that exists because reading a rendered page found what forty
//                   structural guards could not.
//   THE HOUSE     — the English house style. english-house-style.guard.test.ts sweeps `en:`
//                   blocks and bare `const EN` tables; these two files are neither, so the same
//                   rules are applied here instead of being quietly exempt.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  gbCityCopy,
  gbCityTitle,
  gbCityFaq,
  GB_CITY_VIEWS,
  GB_CITY_TEMPLATES,
  type GbCityView,
} from "./gb-city-copy";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { GB_CITY_FACTS } from "./gb-city-facts";
import { CITY_DESC_OVERRIDE_KEYS } from "./city-desc-overrides";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** A place as the page supplies it. The NAME has to be title-cased: passing the raw slug makes
 *  the "lower case after a full stop" check fire on the probe's own input instead of the copy. */
const title = (slug: string) => slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const place = (slug: string) => ({ countryCode: "GB", name: title(slug), slug });
const SLUGS = Object.keys(GB_CITY_FACTS);

/** The four constituent countries — the facts table may carry nothing else as `nation`. */
const NATIONS = new Set(["England", "Scotland", "Wales", "Northern Ireland"]);

/** The city-regions whose council area is just the city's own name, so `region` is deliberately
 *  absent. A tenth entry appearing here is a data error, not a new exemption. */
const NO_REGION = new Set([
  "aberdeen", "belfast", "bristol", "cardiff", "dundee", "edinburgh", "glasgow", "newport",
  "swansea",
]);

/** One BRITISH product word per view — the word the searcher actually types, which for several
 *  views is NOT the American one. "rain radar" rather than bare "radar", "pollen count" rather
 *  than "pollen forecast", "air pollution" beside "air quality index", fourteen days rather
 *  than ten. A view whose templates contain none of its own words is interchangeable prose. */
const PRODUCT: Record<GbCityView, RegExp> = {
  // Die Hauptseite. „forecast" fuehrt im britischen Modell die Formel an (81 von 96 Orten auf
  // Platz 1) — hier als eigenes Wort zugelassen, anders als bei den Ansichten, wo ein loses
  // Wort zwei Ansichten nicht auseinanderhalten koennte. Ohne Tageszahl: das Raster darunter
  // hat sechzehn Zeilen, und 14 gehoert in den Titel, wo es ein Versprechen ist.
  // `forecast below` ist am 11.10.2026 aus dieser Liste GESTRICHEN, nicht nur aus den
  // Vorlagen: die Ratsche in city-intro-direction.guard verbietet Richtungsangaben auf
  // dieser Seite, und ein Produktwort, das eine anbietet, holt den Fehler zurueck.
  weather: /\bhourly forecast\b|\bforecast\b/i,
  nowcast: /\brain radar\b|\bradar\b|\braining\b/i,
  pollen: /\bpollen count\b|\bpollen\b|\bhay fever\b/i,
  air: /\bair pollution\b|\bair quality index\b|\bair quality\b/i,
  uv: /\bUV index\b|\bultraviolet\b/i,
  // "by month" is the long-tail formula (28/30 on its own prefix, see the note in gb-city-copy);
  // the measured word order for the single months is asserted separately by MONTH_ORDER below,
  // because it is a word ORDER rather than a word and a view can carry one without the other.
  climate: /\bby month\b|\bmonth by month\b|\bclimate\b|\byear round\b/i,
  history: /\bweather history\b|\bhistorical weather data\b|\barchives?\b/i,
  // NOT "14-day": that number belongs to the title, where it is a promise. In a paragraph it
  // would label a sixteen-row grid with a smaller number. See the label/promise test below.
  longrange: /\blong-range\b|\bsixteen days\b|\boutlook\b|\bfortnight\b/i,
  // visit(s|ors)? — the plural and the agent noun. \bvisit\b matches neither "visits" nor
  // "visitors", because the word boundary after "visit" fails against the following letter. The
  // same trap cost this file its wind check: \bwind speed\b does not match "wind speeds".
  besttime: /\bbest time to visit\b|\bbest months?\b|\bmonth by month\b|\bvisit(?:s|ors)?\b/i,
  // "heatwave" is the measured British term for this view (16/20 cities, first suggestion for
  // 9), NOT "heat-health alert" — I assumed the UKHSA term would lead and it measured 0/20. A
  // bare \bheat\b accepted either and so could not tell them apart.
  heat: /\bheatwave\b|\bheat warning\b/i,
  fire: /\bwildfire\b|\bfire risk\b/i,
  mountain: /\bmountain forecast\b|\bhill fog\b|\bhigh ground\b|\bwind chill\b/i,
  solar: /\bsolar\b|\bpanels?\b/i,
  // wind speed 20/20 and wind forecast 16/20 are the measured terms; "gust" is 0/20 in Britain,
  // so the guard must not accept it as this view's product word.
  // speeds? — the plural: \bwind speed\b does NOT match "wind speeds", because the boundary
  // after "speed" fails against the following "s". Two templates say the plural, and the first
  // version of this guard reported them as carrying no product word at all.
  wind: /\bwind speeds?\b|\bwind forecast\b|\bwind directions?\b/i,
  farming: /\bsoil temperature\b|\bsoil\b|\bharvest\b|\bseedbed\b/i,
  soaring: /\bsoaring\b|\bthermals?\b|\bcloudbase\b/i,
  confidence: /\bforecast confidence\b|\bforecast accuracy\b|\bforecast\b/i,
  // "flood map" is the measured leader (19/20 cities, first suggestion for 11), so it is named
  // explicitly rather than hidden inside \bflood\w*\b — a guard that accepts any word starting
  // with "flood" cannot tell the strongest term from the weakest.
  flood: /\bflood map\b|\bflood alert\b|\bflood defences\b|\bflood warning\b/i,
  river: /\briver level\b|\bcatchment\b/i,
  outdoor: /\boutdoors\b|\bunderfoot\b|\bdaylight\b/i,
};

/** The only facts fields that may be absent, and therefore the only ones that can gate a
 *  template. There is deliberately no {region} slot — {area} falls back to the nation — because
 *  a gating county emptied the first template of every view for the nine city-regions. */
const OPTIONAL = ["{hottest}", "{coldest}", "{wettest}", "{driest}"];

const MONTH = "January|February|March|April|May|June|July|August|September|October|November|December";

/** THE MEASURED WORD ORDER: "weather in <place> in <month>", never "<place> <month> weather".
 *
 *  Probed 09.10.2026 over 20 UK cities without a US twin (gl=gb). The two candidate orders share
 *  the prefix "<city> weather ", so neither can be ranked against the other inside one list;
 *  each was probed in its own narrower prefix space instead:
 *
 *    "<city> weather i"   the month form is rank 1 for 19 of 20 and fills the whole ten-item
 *                         list with months — september, august, october, december, july
 *    "<city> weather s"   "<city> weather september" is present for 20 of 20 but sits BEHIND
 *                         "weather saturday" and "weather sunday", at rank 2 or 3
 *
 *  So the preposition form owns its prefix and the bare form competes with the weekdays. Three
 *  views are written for it, and this asserts the order rather than the words: a month alone
 *  would pass a keyword check while "Leeds September weather" read like a machine. The month may
 *  be a literal (the demand months, which no station record names) or a facts field. */
const MONTH_ORDER = new RegExp(
  "weather in (?:\\{name\\} (?:in|is like in) )?" +
  "(?:\\{(?:hottest|coldest|wettest|driest)\\}|a given month|any given month|" + MONTH + ")",
  "i",
);

/** The views the month brief covers. `longrange` also names a month but is not written for this
 *  order — its subject is the fortnight ahead, not a calendar month. */
const MONTH_VIEWS: GbCityView[] = ["climate", "history", "besttime"];

describe("English extra paragraph for UK places — the gate", () => {
  it("renders nothing in any language other than English", () => {
    for (const lang of TRANSLATION_LANGS) {
      for (const view of GB_CITY_VIEWS) {
        expect(gbCityCopy(view, lang, place("leeds")), `${lang}/${view}`).toBeUndefined();
      }
    }
  });

  it("renders nothing for a place outside the United Kingdom", () => {
    for (const cc of ["US", "DE", "IE", "FR", "IT"]) {
      expect(gbCityCopy("climate", "en", { countryCode: cc, name: "Leeds", slug: "leeds" }), cc)
        .toBeUndefined();
    }
  });

  it("renders nothing for a shadowed twin and nothing without a facts entry", () => {
    expect(gbCityCopy("climate", "en", { ...place("leeds"), shadowed: true })).toBeUndefined();
    expect(gbCityCopy("climate", "en", place("no-such-place"))).toBeUndefined();
  });

  it("leaves London to capital-city-copy, so no view gets two evergreen paragraphs", () => {
    // ViewProse renders every non-undefined paragraph it is handed. capital-city-facts carries
    // gb/london, so a key here would double it up. The absence IS the mechanism.
    expect(GB_CITY_FACTS["london"]).toBeUndefined();
    for (const view of GB_CITY_VIEWS) {
      expect(gbCityCopy(view, "en", place("london")), view).toBeUndefined();
    }
  });

  it("renders a paragraph for EVERY UK place on EVERY view", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of GB_CITY_VIEWS) {
        if (!gbCityCopy(view, "en", place(slug))) bad.push(`${slug}/${view}`);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
    expect(SLUGS.length * GB_CITY_VIEWS.length).toBeGreaterThan(1600);
  });
});

describe("English extra paragraph for UK places — the floor that guarantees coverage", () => {
  it("confines the month fields to the THIRD template of every view", () => {
    // Rule D, and it is a spread rule rather than a coverage one. Every gating placeholder
    // narrows the pool, so a city with no station record falls onto whatever is left. With the
    // months in two of three forms, such a city served ONE template across all eighteen views.
    // Keeping them in the third leaves two always-fillable shapes.
    const bad: string[] = [];
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        const used = OPTIONAL.filter((o) => t.includes(o));
        if (i !== 2 && used.length) bad.push(`${view}[${i}] uses ${used.join("+")} outside the third form`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("has no {region} slot, because an empty one gates a whole template", () => {
    for (const view of GB_CITY_VIEWS) {
      for (const t of GB_CITY_TEMPLATES[view]) {
        expect(t, `${view}: use {area}, which falls back to the nation`).not.toContain("{region}");
      }
    }
  });

  it("spreads one city's views across the pool instead of leaning on one template", () => {
    // THE GUARD THE OTHER LANGUAGE LAYERS DO NOT HAVE, and the reason this one exists:
    // "never gives one place the same paragraph on two views" is an INEQUALITY check, and a
    // paragraph whose first two sentences are identical to twelve others still passes it. The
    // Dutch layer was caught this way — a percentage is an alarm, not a diagnosis, and only
    // decomposing the worst pair showed the lever was the draw and not the text.
    //
    // RE-MEASURED 09.10.2026 over all 476 places: the peak is 11 of 19 and the mode is 6; the
    // shipped US layer peaks at 13, not the 17 this comment used to claim — measured the same way
    // over all 1,944 places. It IMPROVED while the table grew five-fold, and the reason is
    // worth keeping: the middle template of every view is the same sentence pair, so a place's
    // worst share is simply how many views its draw sends to that one form. Filling months for
    // 136 more places gave those a third form to land on.
    //
    // The bar is ONE above the measured peak, not at it. A new entry is a new hash draw and can
    // land a 12 by itself, which would turn the suite red for nothing; a RE-GATED template costs
    // a whole form, i.e. +6 or more, and still fails. The floor on distinct openings is likewise
    // one below the measured minimum of 9.
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const heads = GB_CITY_VIEWS.map((v) => {
        const s = gbCityCopy(v, "en", place(slug))!;
        return s.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
      });
      const counts = new Map<string, number>();
      for (const h of heads) counts.set(h, (counts.get(h) ?? 0) + 1);
      const worst = Math.max(...counts.values());
      if (worst > 12) bad.push(`${slug}: one opening serves ${worst} of ${heads.length} views`);
      if (counts.size < 8) bad.push(`${slug}: only ${counts.size} distinct openings`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("still covers a city with no region and no month at all", () => {
    // The worst case the data can produce, constructed rather than waited for.
    const bare = { countryCode: "GB", name: "Testville", slug: "__bare__" };
    const facts = GB_CITY_FACTS as Record<string, unknown>;
    facts["__bare__"] = {
      nation: "England",
      setting: "on a plain with nothing much around it",
      signature: "the ground is flat in every direction",
      second: "the wind has nothing to slow it down",
    };
    try {
      for (const view of GB_CITY_VIEWS) {
        const s = gbCityCopy(view, "en", bare);
        expect(s, view).toBeTruthy();
        expect(s, view).not.toMatch(/\{\w+\}/);
      }
    } finally {
      delete facts["__bare__"];
    }
  });
});

describe("English extra paragraph for UK places — the text", () => {
  it("fills every placeholder and stays a short paragraph", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of GB_CITY_VIEWS) {
        const s = gbCityCopy(view, "en", place(slug))!;
        if (/\{\w+\}/.test(s)) bad.push(`${slug}/${view}: unfilled placeholder`);
        if (s.includes('"')) bad.push(`${slug}/${view}: ASCII double quote`);
        if (/\s{2,}/.test(s)) bad.push(`${slug}/${view}: doubled space`);
        if (/\s[.,;]/.test(s)) bad.push(`${slug}/${view}: space before punctuation`);
        if (s.length < 180 || s.length > 700) bad.push(`${slug}/${view}: length ${s.length}`);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });

  it("never gives two places the same paragraph on one view", () => {
    const bad: string[] = [];
    for (const view of GB_CITY_VIEWS) {
      const seen = new Map<string, string>();
      for (const slug of SLUGS) {
        const s = gbCityCopy(view, "en", place(slug))!;
        const prev = seen.get(s);
        if (prev) bad.push(`${view}: ${prev} == ${slug}`);
        else seen.set(s, slug);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("names no station month at all on a view whose component already computes one from ERA5", () => {
    // THE PAGE, NOT THE DATA, decides this. /climate/<place> states a wettest and a driest month
    // TWICE from ERA5 — the rain FAQ in ClimateCityView and climateCityParagraph, both fed
    // clim.monthlyPrecipNormal — and BestTimeView computes the same pair for its rain bands. Our
    // {wettest}/{driest} come from STATION normals, which is the better source for Britain and
    // the reason ERA5 was refused for the facts table. On those two pages it is nevertheless the
    // minority voice, and a reader saw two different months.
    //
    // Measured before changing anything, rebuilding lib/climate.ts' formula over ERA5 1991-2020:
    // of eight places the wettest month disagreed for five and the driest for five (Bedford
    // ERA5=July vs station October; Birmingham ERA5=June vs December). ERA5 overstates summer
    // convection over the UK — exactly the weakness the facts table refused it for. The stronger
    // number still had to go, because contradicting the FAQ beside it is the worse defect.
    //
    // The five views where nothing else speaks about rain keep the station months, and so does
    // gbCityFaq on the city page. If a future view starts rendering an ERA5 rain month, add it
    // here; if one stops, it may take {wettest} back.
    //
    // EXTENDED 09.10.2026 FROM RAIN TO ALL FOUR FIELDS, because the same two pages name a
    // TEMPERATURE month as well and that half had never been checked. ClimateCityView computes
    // `warmest`/`coolest` from clim.monthlyTempNormal and prints them THREE times — the summary
    // paragraph, the climateA answer and the hottestA answer, which is literally "what is the
    // hottest month in <city>" — and BestTimeView prints its own warmest and coolest month with
    // a temperature beside each. Neither template here has ever named {hottest}/{coldest}, so
    // this half of the assertion starts green; it is here to keep it that way, and because the
    // US layer DID name them on both views until this run. Measured there over seven cities:
    // the page names one month where the table names a pair for five of them, and at Denver the
    // lead month differs outright (page December, table "January and December"). The two are not
    // the same quantity either — the page ranks the monthly mean, the table the average daily
    // maximum.
    const ERA5_MONTH_VIEWS: GbCityView[] = ["climate", "besttime"];
    const bad: string[] = [];
    for (const view of ERA5_MONTH_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        for (const token of OPTIONAL) {
          if (t.includes(token)) bad.push(`${view}[${i}] names ${token}, but its page computes one from ERA5`);
        }
      });
    }
    expect(bad.join("\n")).toBe("");
    // And the other side of it: the station months must still be used SOMEWHERE, or this guard
    // has quietly deleted a measured field instead of relocating it.
    // PER FIELD, not a count of views, and the change is a sharpening rather than a relaxation.
    // The check used to require more than three views to carry a rain month. That number was the
    // measurement of the day it was written (four: farming, fire, flood, history — the comment
    // above it said six and was wrong), so it went red the moment history gave {driest} up for
    // the tie fix, while saying nothing about WHICH field had gone. What it means to assert is
    // that no field has been quietly deleted instead of relocated, and that is one assertion per
    // field. A count can be satisfied by four views all naming {wettest} while {driest} has
    // vanished; this cannot.
    const outside = GB_CITY_VIEWS.filter((v) => !ERA5_MONTH_VIEWS.includes(v));
    for (const token of OPTIONAL) {
      const users = outside.filter((v) => GB_CITY_TEMPLATES[v].some((t) => t.includes(token)));
      expect(users.length, `${token} is named by no view at all any more — deleted, not relocated`)
        .toBeGreaterThan(0);
    }
  });

  it("puts no indefinite article in front of a place placeholder", () => {
    // The same defect the US layer shipped ("how a {state} afternoon feels" → "a Arizona"). It
    // bites here too: England and Essex take "an", every other nation and most counties take
    // "a", and no template can know which. The phrasing has to avoid the position.
    const bad: string[] = [];
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        const m = /\b(?:a|an) \{(?:area|nation|name)\}/i.exec(t);
        if (m) bad.push(`${view}[${i}]: "${m[0]}" — the article cannot be right for every value`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("never opens the flood and river pages of one city the same way", () => {
    // These two views are rendered by ONE component (RiverFlood) from ONE dataset, over two
    // routes, and a visitor moving between /flood-risk and /river-weather sees both. Before the
    // variant was passed through they were character-identical; with independent draws a third
    // of the cities still opened them on the same template (Sheffield did). gbCityCopy therefore
    // offsets `river` against `flood`, and this asserts the offset actually holds — for every
    // city, on the first sentence, not merely on the paragraph as a whole.
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const f = gbCityCopy("flood", "en", place(slug))!;
      const r = gbCityCopy("river", "en", place(slug))!;
      const head = (s: string) => s.split(/(?<=\.)\s+/)[0];
      if (head(f) === head(r)) bad.push(`${slug}: flood and river open identically`);
      if (f === r) bad.push(`${slug}: flood and river are the same paragraph`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("never gives one place the same paragraph on two views", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const seen = new Map<string, string>();
      for (const view of GB_CITY_VIEWS) {
        const s = gbCityCopy(view, "en", place(slug))!;
        const prev = seen.get(s);
        if (prev) bad.push(`${slug}: ${prev} == ${view}`);
        else seen.set(s, view);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("speaks its own British product word on every view", () => {
    const bad: string[] = [];
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        if (!PRODUCT[view].test(t)) bad.push(`${view}[${i}] carries none of its own words`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("carries the measured month word order in every template of climate, history and besttime", () => {
    // Every template, not merely one per view: a place lands on exactly ONE of the three, so a
    // form without the order is a place that never sees it. That is also why two of the three
    // name a LITERAL month — 340 of the 476 places hold no station month, and a {hottest} here
    // would gate the only form that carried the wording.
    const bad: string[] = [];
    for (const view of MONTH_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        if (!MONTH_ORDER.test(t)) bad.push(`${view}[${i}] does not carry "weather in … in <month>"`);
      });
    }
    expect(bad.join("\n")).toBe("");
    // And the order is asserted the other way too: the reversed form must appear nowhere, in any
    // view. "Leeds September weather" is a live query but a worse sentence, and it is the shape a
    // later edit would drift into.
    const reversed = new RegExp("\\{name\\}\\s+(?:" + MONTH + ")\\s+weather", "i");
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        expect(reversed.test(t), `${view}[${i}] uses the reversed order "<place> <month> weather"`)
          .toBe(false);
      });
    }
  });

  it("names the county or the nation in every template of every view", () => {
    // Every competitor title carries one or the other — "Leeds (West Yorkshire)" at the Met
    // Office, "Bristol, England" at weather.com. Ours carried neither anywhere in running text.
    const bad: string[] = [];
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        if (!t.includes("{area}") && !t.includes("{nation}")) {
          bad.push(`${view}[${i}] names neither county nor nation`);
        }
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("actually prints the county for a city that has one, and the nation for a city-region", () => {
    // {area} is only worth having if it resolves to the richer value where one exists.
    const leeds = GB_CITY_VIEWS.map((v) => gbCityCopy(v, "en", place("leeds"))!).join(" ");
    expect(leeds).toContain("West Yorkshire");
    const glasgow = GB_CITY_VIEWS.map((v) => gbCityCopy(v, "en", place("glasgow"))!).join(" ");
    expect(glasgow).toContain("Scotland");
  });

  it("keeps the horizon number on the right side of the label/promise rule", () => {
    // TWO DIFFERENT NUMBERS, deliberately, and this is the rule rather than an inconsistency:
    //
    //   THE LABEL     A paragraph describes what is on THIS page. buildLongRange feeds the grid
    //                 `daily.slice(0, 16)`, so a reader can count sixteen rows — a paragraph
    //                 saying fourteen understates it, and one saying thirty overstates it.
    //   THE PROMISE   A title competes for a query. Fourteen days is what the British market
    //                 types (91 of 96 cities measured); sixteen is the German word (1 of 96) and
    //                 ten is the American one (14 of 96). Promising less than the page delivers
    //                 misleads nobody.
    //
    // The Spanish layer shipped "la previsión a 14 días" as a paragraph over a sixteen-row table
    // and had to take it back in v1.38.80. So: no horizon number in any TEMPLATE may undercut
    // sixteen, and the TITLE must carry fourteen.
    const all = GB_CITY_VIEWS.flatMap((v) => GB_CITY_TEMPLATES[v]);
    for (const t of all) {
      expect(t, `a paragraph must not undercut the sixteen rows on the page: ${t.slice(0, 50)}`)
        .not.toMatch(/\b(?:14|10|7|5)[- ]day\b|\bfourteen[- ]day\b/i);
      expect(t, `nor overstate it: ${t.slice(0, 50)}`).not.toMatch(/\b30[- ]day\b|\bthirty[- ]day\b/i);
    }
    // And the paragraph that does name the grid names it correctly.
    expect(GB_CITY_TEMPLATES.longrange.some((t) => /\bsixteen days\b/.test(t))).toBe(true);
    // The title, by contrast, must promise fourteen.
    for (const slug of ["leeds", "glasgow", "bristol"]) {
      expect(gbCityTitle(title(slug), "en", { countryCode: "GB", slug }), slug).toMatch(/14-Day/);
    }
  });

  it("names grass and birch rather than the American ragweed", () => {
    // Ragweed is not a British allergen; grass is the one that affects most British hay-fever
    // sufferers. us-city-copy's pollen template names ragweed, and copying it would have been
    // wrong in a way no structural guard would notice.
    const pollen = GB_CITY_TEMPLATES.pollen.join(" ");
    expect(pollen).not.toMatch(/\bragweed\b/i);
    expect(pollen).toMatch(/\bgrass\b/i);
    expect(pollen).toMatch(/\bbirch\b/i);
  });

  it("has three templates per view, each carrying the place name", () => {
    for (const view of GB_CITY_VIEWS) {
      const pool = GB_CITY_TEMPLATES[view];
      expect(pool.length, view).toBe(3);
      pool.forEach((t, i) => expect(t.includes("{name}"), `${view}[${i}]`).toBe(true));
    }
  });

  it("capitalises a place clause that opens a sentence", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of GB_CITY_VIEWS) {
        const s = gbCityCopy(view, "en", place(slug))!;
        const m = /[.!?]\s+([a-z])/.exec(s);
        if (m) bad.push(`${slug}/${view}: lower case after a full stop — "${m[1]}"`);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("does not open two sentences in a row with the same subject phrase", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of GB_CITY_VIEWS) {
        const s = gbCityCopy(view, "en", place(slug))!;
        // BOTH nouns: {Place} resolves to "The town" for most of the table and "The city" for
        // the entries that hold city status, so the clash this rule exists for can be either.
        const noun = (s.match(/\bThe (?:city|town)\b/g) ?? []);
        if (noun.length > 1) bad.push(`${slug}/${view}: "${noun[0]}" twice`);
        const openers = (s.match(/(?:^|[.!?]\s+)([A-Z][a-z]+ [a-z]+)/g) ?? [])
          .map((o) => o.replace(/^[.!?]\s+/, "").toLowerCase());
        for (let i = 1; i < openers.length; i++) {
          if (openers[i] === openers[i - 1]) bad.push(`${slug}/${view}: repeats opener "${openers[i]}"`);
        }
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("puts no singular word on a tied month, on EITHER side of it", () => {
    // THIS GUARD WAS GREEN WHILE THE DEFECT SHIPPED, and the blind spot is worth stating exactly
    // because it is the whole lesson of this run. It looked only for a singular verb AFTER the
    // pair — "July and August is …" — which is the shape the US run shipped and the shape I had
    // in mind when writing it. The live defect put the singular BEFORE the pair instead:
    //
    //   history[2]   "the coldest month is January and February and the driest March and April"
    //   longrange[2] "the warmest month is July and August and the coldest January and February"
    //
    // `coldest` is a tie for 60 of the 95 places that hold it, so that was most of them, on two
    // indexable views, and the rendered text also ran three "and"s together. Found by rendering
    // all 476 places and READING them — no rule here saw it, because the rule was aimed at the
    // other side of the phrase. Both templates are now phrased with the month closing its clause.
    //
    // So this checks three shapes: a singular verb after the pair, a singular noun phrase with a
    // copula before it, and a bare superlative adjective taking a pair as its noun.
    const bad: string[] = [];
    const ties = SLUGS.filter((s) => {
      const f = GB_CITY_FACTS[s];
      return [f.hottest, f.coldest, f.wettest, f.driest].some((m) => m?.includes(" and "));
    });
    expect(ties.length, "no tied months in the corpus — this guard would be vacuous").toBeGreaterThan(5);
    const PAIR = `(?:${MONTH}) and (?:${MONTH})`;
    const SHAPES: Array<[string, RegExp]> = [
      // "July and August is the hottest month"
      ["singular verb after the pair",
       new RegExp(`\\b${PAIR}\\b\\s+(?:is|was|has|carries|brings|falls|comes|sits|runs|stands|marks)\\b`)],
      // "the coldest month is January and February"
      ["singular noun before the pair",
       new RegExp(`\\b(?:month|week|stretch|period|time) (?:is|was) ${PAIR}\\b`)],
      // "and the driest March and April"
      ["superlative adjective taking the pair as its noun",
       new RegExp(`\\bthe (?:hottest|coldest|warmest|coolest|wettest|driest) ${PAIR}\\b`)],
    ];
    for (const slug of ties) {
      const strings = [
        ...GB_CITY_VIEWS.map((v) => [v, gbCityCopy(v, "en", place(slug))!] as const),
        ...gbCityFaq("en", place(slug)).map((f) => ["faq", f.a] as const),
      ];
      for (const [where, s] of strings) {
        for (const [label, re] of SHAPES) {
          const m = re.exec(s);
          if (m) bad.push(`${slug}/${where}: ${label} — "${m[0]}"`);
        }
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("calls a town a town and a city a city", () => {
    // THE DEFECT THAT PASSED ALL FORTY OF THESE GUARDS, found by reading a rendered page. The
    // templates said "the city" outright. That was true of the 96 places the layer started with
    // and false of most of the three hundred-odd added after them: Canvey Island, population
    // 38,000, was told "The city lies on a reclaimed island in the Thames estuary". Every rule it
    // broke is a rule about the PLACE, which is why no structural check could see it.
    //
    // The slot is {place}/{Place} and the flag is `city`. Four things are asserted: the templates
    // carry no bare noun any more, the flag decides which word renders, a place clause never
    // OPENS with that noun (the opener check above would then drop the whole template), and an
    // entry with city status never calls itself a town in its own prose.
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        expect(t, `${view}[${i}] names the place with a bare noun; use {place}/{Place}`)
          .not.toMatch(/\bthe (?:city|town)\b/i);
      });
    }
    const rendered = (slug: string) =>
      GB_CITY_VIEWS.map((v) => gbCityCopy(v, "en", place(slug))!).join(" ");
    expect(GB_CITY_VIEWS.some((v) => GB_CITY_TEMPLATES[v].some((t) => t.includes("{Place}")))).toBe(true);
    expect(rendered("canvey-island")).toMatch(/\b[Tt]he town /);
    expect(rendered("canvey-island")).not.toMatch(/\b[Tt]he city /);
    expect(rendered("york")).toMatch(/\b[Tt]he city /);
    // The flag is a closed list, not a size threshold: city status is granted, so understating is
    // safe and overstating is not.
    const cities = SLUGS.filter((s) => GB_CITY_FACTS[s].city);
    expect(cities.length).toBeGreaterThan(50);
    expect(cities.length).toBeLessThan(SLUGS.length / 2);
    const bad: string[] = [];
    for (const [slug, f] of Object.entries(GB_CITY_FACTS)) {
      for (const k of ["setting", "signature", "second"] as const) {
        if (/^the (?:city|town)\b/.test(f[k])) bad.push(`${slug}.${k} opens with the noun {place} supplies`);
      }
      // A clause may name a NEIGHBOUR ("snow lies here when Glasgow has rain"), but an entry that
      // holds city status must not call ITSELF a town anywhere in its own prose.
      if (f.city && /\bthe town\b/.test(`${f.setting} ${f.signature} ${f.second}`)) {
        bad.push(`${slug}: has city status but its own clause says "the town"`);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("never refers back to the content of a place clause", () => {
    // No template can know what the clause before it said. A back-reference ("that collision is
    // what makes the thunderstorms so reliable") only reads correctly beside one neighbour.
    const bad: string[] = [];
    const BACKREF = /\b(?:that collision|that contrast|this collision|that same \w+|the former|the latter|as a result of that|because of that)\b/i;
    for (const view of GB_CITY_VIEWS) {
      GB_CITY_TEMPLATES[view].forEach((t, i) => {
        // Only the span AFTER a place-clause placeholder can refer back.
        const after = t.split(/\{(?:Signature|signature|Second|second)\}/).slice(1).join(" ");
        const m = BACKREF.exec(after);
        if (m) bad.push(`${view}[${i}]: "${m[0]}"`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("has a component for every view that actually calls it", () => {
    const dir = join(process.cwd(), "src", "components", "seo");
    // STRUKTURELL GELESEN, nicht abgeschrieben (11.10.2026). Hier stand eine Liste von
    // achtzehn Dateinamen, und sie ist genau so blind geworden, wie eine Literalliste in
    // diesem Repo blind wird: die Ansicht `weather` wird in CityWeather.tsx verdrahtet, die
    // Datei stand nicht auf der Liste, und der Waechter haette „nicht verdrahtet" gemeldet,
    // waehrend sie laengst verdrahtet war — oder umgekehrt eine echte Luecke verschwiegen.
    // us-city-copy.test.ts liest dasselbe Verzeichnis seit jeher per readdirSync; die beiden
    // Zwillinge waren nur unterschiedlich gebaut.
    const files = readdirSync(dir).filter((f) => f.endsWith(".tsx"));
    expect(files.length, "kein einziges Bauteil gefunden — liest der Waechter das richtige Verzeichnis?").toBeGreaterThan(10);
    const wired = new Set<string>();
    for (const f of files) {
      const txt = readFileSync(join(dir, f), "utf8");
      // EVERY string literal inside the call, not just the first: RiverFlood renders two routes
      // and passes `variant === "river" ? "river" : "flood"`, so a pattern anchored on
      // gbCityCopy("…" saw neither view and reported both as unwired. That is the
      // literal-call blind spot this repo has paid for before — a guard that only recognises a
      // direct string argument goes quietly blind the moment a caller branches.
      for (const m of txt.matchAll(/gbCityCopy\(([^)]*)/g)) {
        for (const lit of m[1].matchAll(/"([a-z]+)"/g)) wired.add(lit[1]);
      }
      // The call alone is not enough: the value has to reach the page. Two shapes do that —
      // fifteen views list it inside <ViewProse paragraphs={[… gbContext …]}>, and
      // LongRangeCityView and OutdoorWeatherView render it inline as {gbContext && <p …>}. So
      // this asserts the identifier appears MORE THAN ONCE: the declaration plus at least one
      // use. Matching only `{gbContext` would have passed the two inline views and silently
      // exempted the other sixteen.
      if (txt.includes("gbContext")) {
        const uses = (txt.match(/\bgbContext\b/g) ?? []).length;
        expect(uses, `${f} declares gbContext but never renders it`).toBeGreaterThan(1);
      } else if (txt.includes("gbCityCopy(")) {
        // ZWEITE BAUFORM, seit CityWeather (11.10.2026): der Aufruf steht ohne eigene
        // Variable mitten in einer `??`-Kette, deren Ergebnis gerendert wird. Die
        // gbContext-Pruefung oben lief dafuer auf 0 und meldete „declares gbContext but never
        // renders it" ueber eine Datei, die gbContext gar nicht erwaehnt — die Bedingung
        // pruefte etwas anderes, als ihre Meldung behauptete.
        //
        // Was hier bleibt: der Rueckgabewert darf nicht WEGGEWORFEN werden. Ein nackter
        // Aufruf als Anweisung ist der Fehler, den diese Haelfte fangen soll.
        for (const line of txt.split("\n")) {
          if (!line.includes("gbCityCopy(")) continue;
          expect(/[=?]|return\b/.test(line), `${f}: gbCityCopy(…) wird aufgerufen und das Ergebnis verworfen — ${line.trim().slice(0, 80)}`).toBe(true);
        }
      }
    }
    const missing = GB_CITY_VIEWS.filter((v) => !wired.has(v));
    expect(missing.join(", ")).toBe("");
  });
});

describe("the English title of a UK city page", () => {
  const route = () =>
    readFileSync(join(process.cwd(), "src", "app", "(en)", "weather", "[...slug]", "page.tsx"), "utf8");

  it("applies to English UK places only", () => {
    expect(gbCityTitle("Leeds", "en", { countryCode: "GB", slug: "leeds" })).toBeTruthy();
    for (const lang of TRANSLATION_LANGS) {
      expect(gbCityTitle("Leeds", lang, { countryCode: "GB", slug: "leeds" }), lang).toBeUndefined();
    }
    expect(gbCityTitle("Boston", "en", { countryCode: "US", slug: "boston" })).toBeUndefined();
    expect(gbCityTitle("Nowhere", "en", { countryCode: "GB", slug: "nowhere" })).toBeUndefined();
  });

  it("names the fourteen-day horizon and never the sixteen- or ten-day one", () => {
    for (const slug of SLUGS) {
      const t = gbCityTitle(title(slug), "en", { countryCode: "GB", slug })!;
      expect(t, slug).toMatch(/14-Day/);
      expect(t, slug).not.toMatch(/16-Day|10-Day/);
    }
  });

  it("adds “, UK” only where the market was measured to type it", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const t = gbCityTitle(title(slug), "en", { countryCode: "GB", slug })!;
      const has = t.includes(", UK Weather");
      const want = GB_CITY_FACTS[slug].ukSuffix === true;
      if (has !== want) bad.push(`${slug}: title ${has ? "has" : "lacks"} ", UK" but facts say ${want}`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
    // The measurement found 43 of 96, London among them; London is not in this table.
    expect(SLUGS.filter((s) => GB_CITY_FACTS[s].ukSuffix).length).toBe(42);
  });

  it("fits the budget for every city in the corpus, so the clamp never cuts the intent tail", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const t = gbCityTitle(title(slug), "en", { countryCode: "GB", slug })!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) bad.push(`${slug}: width ${titleWidth(t)} — "${t}"`);
      if (clampTitle(t) !== t) bad.push(`${slug}: clamp cuts it — "${clampTitle(t)}"`);
      // The floor: whatever rung is chosen, the city and the horizon term survive.
      if (!t.includes(title(slug))) bad.push(`${slug}: lost the city name`);
      if (!/14-Day/.test(t)) bad.push(`${slug}: lost the horizon term`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("is wired into the English weather route, after the US branch", () => {
    const txt = route();
    expect(txt).toMatch(/import \{ gbCityTitle \} from "@\/lib\/seo\/gb-city-copy";/);
    // Both title sites, the resolved one and the degraded-render fallback.
    expect((txt.match(/gbCityTitle\(/g) ?? []).length).toBe(2);
    for (const m of txt.matchAll(/usCityTitle\([^)]*\) \?\? (\w+)\(/g)) {
      expect(m[1], "gbCityTitle must sit directly after usCityTitle").toBe("gbCityTitle");
    }
  });
});

describe("the evergreen UK city FAQ", () => {
  it("applies to English UK places only", () => {
    expect(gbCityFaq("en", place("glasgow")).length).toBeGreaterThan(0);
    for (const lang of TRANSLATION_LANGS) {
      expect(gbCityFaq(lang, place("glasgow")), lang).toEqual([]);
    }
    expect(gbCityFaq("en", { countryCode: "DE", name: "Berlin", slug: "berlin" })).toEqual([]);
    expect(gbCityFaq("en", { ...place("glasgow"), shadowed: true })).toEqual([]);
    expect(gbCityFaq("en", place("no-such-place"))).toEqual([]);
    expect(gbCityFaq("en", place("london"))).toEqual([]);
  });

  it("asks the causal question the British market actually types, where one is written", () => {
    // The British autocompletions are "why is glasgow so rainy", "why is edinburgh so windy".
    // Only the cities with a WRITTEN answer get one — a generated "why is it so wet" would be
    // absurd on Cambridge, one of the driest places in the country.
    const withWhy = SLUGS.filter((s) => GB_CITY_FACTS[s].why);
    expect(withWhy.length).toBeGreaterThan(10);
    for (const slug of withWhy) {
      const faqs = gbCityFaq("en", place(slug));
      const why = faqs.find((f) => /^Why /.test(f.q));
      expect(why, slug).toBeTruthy();
      expect(why!.q, slug).not.toMatch(/\{name\}/);
      expect(why!.a, slug).not.toMatch(/\{name\}/);
      expect(why!.q, slug).toContain(title(slug));
      expect(why!.a.length, slug).toBeGreaterThan(120);
    }
    for (const slug of SLUGS.filter((s) => !GB_CITY_FACTS[s].why)) {
      expect(gbCityFaq("en", place(slug)).some((f) => /^Why /.test(f.q)), slug).toBe(false);
    }
  });

  it("answers with the month the facts table actually holds, and asks about rain not heat", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const f = GB_CITY_FACTS[slug];
      const faqs = gbCityFaq("en", place(slug));
      const wet = faqs.find((x) => /wettest month/.test(x.q));
      const cold = faqs.find((x) => /coldest month/.test(x.q));
      if (f.wettest && !wet?.a.startsWith(f.wettest)) bad.push(`${slug}: wettest answer != ${f.wettest}`);
      if (!f.wettest && wet) bad.push(`${slug}: wettest asked without a value`);
      if (f.coldest && !cold?.a.startsWith(f.coldest)) bad.push(`${slug}: coldest answer != ${f.coldest}`);
      if (!f.coldest && cold) bad.push(`${slug}: coldest asked without a value`);
      // The DRIEST month was added on 2026-10-12: the table holds it for 104 places and the FAQ
      // never asked, so 104 answers sat unused in the data. It is asked on exactly the same
      // standard as the two above — a value, or no question.
      const dry = faqs.find((x) => /driest month/.test(x.q));
      if (f.driest && !dry?.a.startsWith(f.driest)) bad.push(`${slug}: driest answer != ${f.driest}`);
      if (!f.driest && dry) bad.push(`${slug}: driest asked without a value`);
      // The HOTTEST month is deliberately not asked: the derivation returned July for almost
      // every city in the country, so 95 identical answers. Re-measured 2026-10-12 over all 476
      // entries: 118 values, THREE distinct, 85 % of them "July". That is why the driest month
      // (104 values, 13 distinct, 40 % on one) is asked and the hottest is not — the test is
      // the spread, not the field's existence.
      if (faqs.some((x) => /hottest month/.test(x.q))) bad.push(`${slug}: asks the hottest month`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("phrases the two rain answers differently — they sit on the same page", () => {
    // Beide Antworten stehen untereinander auf derselben Seite. Waeren sie gleich gebaut, haette
    // die Frage nach dem trockensten Monat die Seite laenger, aber nicht reicher gemacht — und
    // genau das ist der Fehler, gegen den diese ganze Runde arbeitet.
    const drei = (s: string) => {
      const w = s.toLowerCase().replace(/[.,—]/g, "").split(/\s+/);
      return new Set(Array.from({ length: Math.max(0, w.length - 2) }, (_, i) => w.slice(i, i + 3).join(" ")));
    };
    const beide = SLUGS.filter((s) => GB_CITY_FACTS[s].wettest && GB_CITY_FACTS[s].driest);
    expect(beide.length, "kein Ort traegt beide Werte — dieser Test prueft nichts").toBeGreaterThan(50);
    const bad: string[] = [];
    for (const slug of beide) {
      const faqs = gbCityFaq("en", place(slug));
      const w = faqs.find((x) => /wettest month/.test(x.q))!;
      const d = faqs.find((x) => /driest month/.test(x.q))!;
      const a = drei(w.a);
      const b = drei(d.a);
      const j = [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;
      if (j > 0.2) bad.push(`${slug}: die zwei Regenantworten teilen ${(j * 100).toFixed(0)} % ihrer Dreiergruppen`);
      if (w.q === d.q) bad.push(`${slug}: gleiche Frage`);
    }
    expect(bad.slice(0, 5).join("\n")).toBe("");
  });

  it("holt mit der Trockenfrage die 104 ungenutzten Werte ab", () => {
    // Die Zahl, um die es bei dieser Aenderung ging: vorher 214 Antworten ueber alle 476 Orte,
    // nachher 318. Gepinnt wird die Abdeckung, nicht die Summe — eine neue `why`-Zeile oder ein
    // nachgetragener Monat soll den Test nicht rot machen.
    const mitDriest = SLUGS.filter((s) => GB_CITY_FACTS[s].driest);
    expect(mitDriest.length).toBeGreaterThan(100);
    for (const slug of mitDriest) {
      const faqs = gbCityFaq("en", place(slug));
      expect(faqs.some((x) => /driest month/.test(x.q)), `${slug} traegt driest, wird aber nicht gefragt`).toBe(true);
    }
    const gesamt = SLUGS.reduce((n, s) => n + gbCityFaq("en", place(s)).length, 0);
    expect(gesamt, `nur ${gesamt} Antworten ueber ${SLUGS.length} Orte`).toBeGreaterThanOrEqual(300);
  });

  it("never gives two cities the same answer", () => {
    const seen = new Map<string, string>();
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const f of gbCityFaq("en", place(slug))) {
        const prev = seen.get(f.a);
        if (prev) bad.push(`${prev} == ${slug}: "${f.a.slice(0, 60)}"`);
        else seen.set(f.a, slug);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("is wired into the city page", () => {
    const txt = readFileSync(join(process.cwd(), "src", "components", "seo", "CityWeather.tsx"), "utf8");
    // Der Import wird auf den NAMEN geprueft, nicht auf die Zeile: die Zeile trug seit dem
    // 11.10.2026 zwei Namen (gbCityFaq und gbCityCopy), und die festgenagelte Fassung wurde
    // rot, obwohl die Verdrahtung vollstaendiger war als vorher. Ein Waechter, der an einer
    // exakten Aufrufkette haengt, meldet jede Erweiterung als Defekt.
    expect(txt).toMatch(/import \{[^}]*\bgbCityFaq\b[^}]*\} from "@\/lib\/seo\/gb-city-copy";/);
    // Und der VIERTE Parameter, der seit 11.10.2026 Pflicht ist, nicht Kosmetik: ohne ihn
    // stuende die Lageklausel auf der Hauptseite zweimal (einmal im Absatz, einmal in der
    // Kaeltemonat-Antwort). Darum wird er hier mitgeprueft und die Klammerform nicht mehr
    // Zeichen fuer Zeichen festgenagelt.
    expect(txt).toMatch(/faqs\.push\(\.\.\.gbCityFaq\(lang, city, cityLoc, \{ settingShown:/);
    // Und seit v1.41.12 auch der Absatz selbst, in der Portraet-Kette. Die Argumentliste bleibt
    // dabei OFFEN — derselbe Grund wie zwei Absaetze weiter oben, und er ist hier am 12.10.2026
    // zum zweiten Mal eingetreten: v1.41.22 haengte die Nachbarschaft als viertes Argument an,
    // und die festgenagelte Klammerform meldete die Erweiterung als fehlende Verdrahtung.
    expect(txt).toMatch(/gbCityCopy\("weather", lang, city[,)]/);
    // Dass die Nachbarschaft wirklich mitgeht, wird am NAMEN geprueft, nicht an der Stellung:
    // ohne sie ziehen zwei Orte unter 10 km dieselbe der drei Fassungen.
    expect(txt).toMatch(/gbCityCopy\("weather", lang, city, nearForm\)/);
  });
});

describe("UK place facts", () => {
  it("covers every UK place that has a profile, London excepted", () => {
    const profiled = CITY_DESC_OVERRIDE_KEYS
      .filter((k) => k.startsWith("gb/"))
      .map((k) => k.slice(3))
      .filter((s) => s !== "london");
    const missing = profiled.filter((s) => !GB_CITY_FACTS[s]);
    expect(missing.join(", ")).toBe("");
    expect(profiled.length).toBeGreaterThan(90);
  });

  it("carries one of the four nations, and a region only where there is one", () => {
    const bad: string[] = [];
    for (const [slug, f] of Object.entries(GB_CITY_FACTS)) {
      if (!NATIONS.has(f.nation)) bad.push(`${slug}: nation "${f.nation}"`);
      if (!f.region && !NO_REGION.has(slug)) bad.push(`${slug}: no region and not a city-region`);
      if (f.region && NO_REGION.has(slug)) bad.push(`${slug}: has a region but is listed as a city-region`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
    expect(Object.values(GB_CITY_FACTS).filter((f) => !f.region).length).toBe(NO_REGION.size);
  });

  it("keeps the form rules the templates depend on", () => {
    const bad: string[] = [];
    const MONTH = /^(?:January|February|March|April|May|June|July|August|September|October|November|December)(?: and (?:January|February|March|April|May|June|July|August|September|October|November|December))?$/;
    for (const [slug, f] of Object.entries(GB_CITY_FACTS)) {
      for (const k of ["setting", "signature", "second"] as const) {
        const v = f[k];
        if (/[.!?]$/.test(v)) bad.push(`${slug}.${k}: ends with a full stop`);
        if (/^[A-Z]/.test(v)) bad.push(`${slug}.${k}: starts upper case`);
        if (v.length < 30) bad.push(`${slug}.${k}: too short (${v.length})`);
      }
      if (f.signature === f.second) bad.push(`${slug}: signature and second are identical`);
      for (const k of ["hottest", "coldest", "wettest", "driest"] as const) {
        if (f[k] && !MONTH.test(f[k]!)) bad.push(`${slug}.${k}: not a month — "${f[k]}"`);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("never repeats a place clause verbatim at another place", () => {
    const bad: string[] = [];
    for (const k of ["setting", "signature", "second"] as const) {
      const seen = new Map<string, string>();
      for (const [slug, f] of Object.entries(GB_CITY_FACTS)) {
        const prev = seen.get(f[k]);
        if (prev) bad.push(`${k}: ${prev} == ${slug}`);
        else seen.set(f[k], slug);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("finds the facts whatever the case of the slug", () => {
    expect(gbCityCopy("climate", "en", { countryCode: "GB", name: "Leeds", slug: "LEEDS" })).toBeTruthy();
  });
});

describe("the English house style, which the global sweep does not reach here", () => {
  const RULES: [string, RegExp][] = [
    ["-our", /\b(?:colors?|colored|coloring|colorful|favor(?:s|ed|ing|ite|able)?|neighbor\w*|harbor\w*|behavior\w*|honor(?:s|ed|ing|able)?|humor\w*|vapor\w*|odor\w*|flavor\w*|armor\w*)\b/i],
    ["-re", /\b(?:centers?|centered|centering|kilometers?|millimeters?|liters?|theaters?|fibers?)\b/i],
    ["metres", /\bmeters\b/i],
    ["-ise", /\b\w*(?:organiz|realiz|recogniz|normaliz|analyz|summariz|specializ|categoriz|localiz|characteriz|stabiliz)\w*\b/i],
    ["-ll-", /\b(?:traveled|traveling|canceled|labeled|modeling|signaled|fueled|leveled|totaled)\b/i],
    ["single words", /\b(?:gray|cozy|deicing|windchill|nighttime|takeoffs?|minimums|airplane|sidewalk|aluminum|defense|license|catalog|dialog|skillful|fulfill)\b/i],
    ["apostrophe", /[A-Za-z]’/],
    ["toward", /\btoward\b/],
    ["compass", /(?<![-\w])(?:north|south)(?:east|west)(?:ern|erly|erlies)?(?![-\w])/],
    ["month range", /\b(?:January|February|March|April|May|June|July|August|September|October|November|December) through \w+/],
  ];

  const strings = [
    ...GB_CITY_VIEWS.flatMap((v) => GB_CITY_TEMPLATES[v].map((t) => [`${v} template`, t] as const)),
    ...Object.entries(GB_CITY_FACTS).flatMap(([slug, f]) => [
      ...(["setting", "signature", "second"] as const).map((k) => [`${slug}.${k}`, f[k]] as const),
      ...(f.why ? ([[`${slug}.why.a`, f.why.a]] as const) : []),
    ]),
  ];

  it("reads the corpus it claims to guard", () => {
    expect(strings.length).toBeGreaterThan(300);
  });

  it("keeps one house spelling", () => {
    const bad: string[] = [];
    for (const [where, text] of strings) {
      for (const [name, re] of RULES) {
        const m = re.exec(text);
        if (m) bad.push(`${where} [${name}]: ${m[0]}`);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });
});
