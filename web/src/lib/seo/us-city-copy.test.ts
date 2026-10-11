// GUARD for the English extra paragraph on US city views (us-city-copy + us-city-facts).
//
// Modelled on de-city-copy.test.ts, and for the same reason: this paragraph goes onto 18 views
// times 128 places, so a defect is never one page. Three groups of checks:
//
//   THE GATE      — nothing may render in another language, for a place outside the US, for a
//                   shadowed twin, or without a facts entry. These are the four conditions that
//                   bound the risk of the whole file.
//   THE TEXT      — every placeholder filled, every view speaking its own product word, the
//                   state named, no two places alike on one view, no place alike on two views,
//                   and the two composition traps de-city-copy paid for: a lower-case clause
//                   opening a sentence, and a clause after a place clause referring back to it.
//   THE HOUSE     — the English house style. english-house-style.guard.test.ts sweeps `en:`
//                   blocks and bare `const EN` tables; these two files are neither, so the same
//                   rules are applied here instead of being quietly exempt.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { usCityCopy, usCityTitle, usCityFaq, US_CITY_VIEWS, US_CITY_TEMPLATES, US_STATE_ABBR, type UsCityView } from "./us-city-copy";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { US_CITY_FACTS } from "./us-city-facts";
import { CITY_DESC_OVERRIDE_KEYS } from "./city-desc-overrides";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** A place as the page supplies it. The NAME has to be title-cased: an earlier version passed
 *  the raw slug, and the "lower case after a full stop" check then fired on the probe's own
 *  input ("a soaring day at amarillo") instead of on the copy. */
const title = (slug: string) => slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const place = (slug: string) => ({ countryCode: "US", name: title(slug), slug });
const SLUGS = Object.keys(US_CITY_FACTS);

/** The 50 states plus the District — the facts table may carry nothing else. */
const STATES = new Set([
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming", "the District of Columbia",
]);

/** One American product word per view — the word the searcher actually types. A view whose
 *  templates contain none of its own words is back to being interchangeable prose. */
const PRODUCT: Record<UsCityView, RegExp> = {
  // Die Hauptseite. „forecast" fuehrt im US-Modell die Formel an, und die Seite zeigt
  // stuendlich und 16 Tage — darum die drei Formen. NICHT bloss /\bweather\b/: das Wort
  // steht in jeder zweiten Zeile dieser Datei und wuerde nichts pruefen.
  // `forecast below` ist am 11.10.2026 aus dieser Liste GESTRICHEN, nicht nur aus den
  // Vorlagen: die Ratsche in city-intro-direction.guard verbietet Richtungsangaben auf
  // dieser Seite, und ein Produktwort, das eine anbietet, holt den Fehler zurueck.
  weather: /\bhourly forecast\b/i,
  nowcast: /\bradar\b/i,
  pollen: /\bpollen\b/i,
  air: /\bair quality\b|\bAQI\b|\bpollutant\b/i,
  uv: /\bUV index\b|\bultraviolet\b/i,
  // The measured word order for the single months is asserted separately, by MONTH_ORDER below:
  // it is an ORDER rather than a word, and a view can carry one without the other.
  climate: /\bclimate\b|\bby month\b|\bmonth by month\b|\byear round\b/i,
  history: /\bweather history\b|\barchives?\b|\brecords?\b/i,
  longrange: /\blong-range\b|\b30-day\b|\boutlook\b/i,
  // visit(s|ors)? and months? — the plural. \bvisit\b matches neither "visits" nor "visitors",
  // and \bbest month\b would not match "best months", because the word boundary fails against
  // the following letter. That is the trap that cost this file its wind check: \bwind speed\b
  // does not match "wind speeds", and two templates say the plural.
  besttime: /\bbest time to visit\b|\bbest months?\b|\bmonth by month\b|\bvisit(?:s|ors)?\b/i,
  // heat wave 18/20 (first suggestion for 12) and heat advisory 16/20 are the measured leaders;
  // heat index (18/20, first for 5) was already carried. "heat warning" is only 5/20 here —
  // the NWS issues an advisory, and that is what people type.
  heat: /\bheat wave\b|\bheat index\b|\bheat advisory\b/i,
  fire: /\bfire weather\b|\bred-flag\b|\bfire risk\b/i,
  mountain: /\bfreezing level\b|\bslopes?\b|\bhigher ground\b/i,
  solar: /\bsolar\b|\bpanels?\b/i,
  // wind speed 19/20, wind forecast 18/20 (first for 8), wind direction 16/20; "gust" only
  // 5/20, so it may appear in the prose but may not stand in for the product word.
  // speeds? — the plural: \bwind speed\b does NOT match "wind speeds", because the boundary
  // after "speed" fails against the following "s".
  wind: /\bwind speeds?\b|\bwind forecast\b|\bwind directions?\b/i,
  farming: /\bgrowing season\b|\bfrost dates\b|\bcrops?\b/i,
  soaring: /\bsoaring\b|\bthermals?\b|\blift\b/i,
  confidence: /\bforecast\b/i,
  // "flood map" leads the measurement here too (20/20 cities), with "flood zone" and "flood
  // watch" behind it — all three FEMA/NWS words, none of them British. Named explicitly, because
  // \bflood\w*\b matched "flooding" and so could not tell a strong term from a weak one.
  flood: /\bflood map\b|\bflood zone\b|\bflood watch\b|\bfloodplain\b/i,
  river: /\briver level\b|\briver gauge\b|\bcatchment\b/i,
  outdoor: /\boutdoors?\b|\brun\b|\bride\b|\bactive\b/i,
};

const MONTH = "January|February|March|April|May|June|July|August|September|October|November|December";

/** THE MEASURED WORD ORDER: "weather in <place> in <month>", never "<place> <month> weather".
 *
 *  Probed 09.10.2026 over 20 US cities without a UK twin (gl=us), and it is the strongest result
 *  of that probe. The undifferentiated "<city> weather " list has ten slots and is normally owned
 *  by "forecast", "today", "10 day" and "radar"; "in october" is in it for 18 of the 20 cities
 *  and "in september" for 17, ranking ABOVE "by month" (15) and "radar" (16). Phoenix spends six
 *  of its ten slots on "in <month>". The bare order ("phoenix weather september") is present
 *  under its own narrow prefix "<city> weather s" but never reaches the shared list.
 *
 *  Under "<city> weather in ": october 20/20 first for 11, september 20/20 first for 6, november
 *  and december and august 20/20 each. The lead month is partly seasonal — the probe ran on
 *  9 October — which is the reason the templates name a month as a LITERAL example of the
 *  question rather than claiming anything about it, and the reason the lead is not load-bearing.
 *
 *  This asserts the ORDER, not the words: a month alone would pass a keyword check while
 *  "Phoenix September weather" read like a machine. */
const MONTH_ORDER = new RegExp(
  "weather in (?:\\{name\\} (?:in|is like in) )?" +
  "(?:\\{(?:hottest|coldest)\\}|a given month|any given month|" + MONTH + ")",
  "i",
);

/** The views the month brief covers. */
const MONTH_VIEWS: UsCityView[] = ["climate", "history", "besttime"];

describe("English extra paragraph for US places — the gate", () => {
  it("renders nothing in any language other than English", () => {
    for (const lang of TRANSLATION_LANGS) {
      expect(usCityCopy("uv", lang, place("phoenix")), lang).toBeUndefined();
    }
  });

  it("renders nothing for a place outside the United States", () => {
    for (const cc of ["DE", "GB", "CA", "AU", "MX"]) {
      expect(usCityCopy("uv", "en", { countryCode: cc, name: "Phoenix", slug: "phoenix" }), cc)
        .toBeUndefined();
    }
  });

  it("renders nothing for a shadowed twin and nothing without a facts entry", () => {
    expect(usCityCopy("uv", "en", { ...place("phoenix"), shadowed: true })).toBeUndefined();
    expect(usCityCopy("uv", "en", place("no-such-city-anywhere"))).toBeUndefined();
    expect(usCityCopy("uv", "en", { countryCode: "US", name: "X" })).toBeUndefined();
  });

  it("renders a paragraph for EVERY US place on EVERY view", () => {
    const gaps: string[] = [];
    for (const slug of SLUGS) {
      for (const view of US_CITY_VIEWS) {
        if (!usCityCopy(view, "en", place(slug))) gaps.push(`${slug}/${view}`);
      }
    }
    expect(gaps).toEqual([]);
    // A loop that iterated nothing would pass the assertion above.
    expect(SLUGS.length * US_CITY_VIEWS.length).toBeGreaterThan(2000);
  });
});

describe("English extra paragraph for US places — the text", () => {
  it("fills every placeholder and stays a short paragraph", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of US_CITY_VIEWS) {
        const s = usCityCopy(view, "en", place(slug))!;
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
    for (const view of US_CITY_VIEWS) {
      const seen = new Map<string, string>();
      for (const slug of SLUGS) {
        const s = usCityCopy(view, "en", place(slug))!;
        const prior = seen.get(s);
        if (prior) bad.push(`${view}: ${slug} repeats ${prior}`);
        else seen.set(s, slug);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });

  it("puts no indefinite article in front of a place placeholder", () => {
    // SHIPPED DEFECT, found by reading Phoenix: "it is the heat index rather than the thermometer
    // that decides how a {state} afternoon actually feels" renders "how a Arizona afternoon".
    // The article depends on the value, and ten states begin with a vowel — Alabama, Alaska,
    // Arizona, Arkansas, Idaho, Illinois, Indiana, Iowa, Ohio, Oklahoma, Oregon. Every US city
    // in one of them carried it.
    //
    // There is no safe form here: "a/an {state}" cannot be decided at template level, so the
    // phrasing has to avoid the position entirely ("how an afternoon in {state} feels").
    const bad: string[] = [];
    for (const view of US_CITY_VIEWS) {
      US_CITY_TEMPLATES[view].forEach((t, i) => {
        const m = /\b(?:a|an) \{(?:state|name)\}/i.exec(t);
        if (m) bad.push(`${view}[${i}]: "${m[0]}" — the article cannot be right for every value`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("never opens the flood and river pages of one city the same way", () => {
    // RiverFlood renders both views from one dataset over two routes, and usCityCopy was called
    // with a hard-wired "flood" on both — so /river-weather/<city> carried a flood-risk
    // paragraph for all 1,944 places. With the variant passed through but the draw independent,
    // a third of them would still open alike, so `river` is offset against `flood`. This asserts
    // the offset holds for every city.
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const f = usCityCopy("flood", "en", place(slug))!;
      const r = usCityCopy("river", "en", place(slug))!;
      const head = (s: string) => s.split(/(?<=\.)\s+/)[0];
      if (head(f) === head(r)) bad.push(`${slug}: flood and river open identically`);
      if (f === r) bad.push(`${slug}: flood and river are the same paragraph`);
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("asserts no settlement class — no template may call the place a city or a town", () => {
    // SHIPPED DEFECT over 1,944 entries: the templates said "The city lies …" 36 times, and the
    // table holds villages, townships and suburbs. Rendered for Elk Grove Village: "The city
    // lies on the headwaters of Salt Creek beside the O'Hare runways." us-city-facts' own
    // clauses say "the town" 223 times, "the village" 12 and "the township" 5 — so template and
    // clause contradicted each other inside one paragraph. Reported by the session that had just
    // fixed the British side; found there only by READING a rendered paragraph, because every
    // rule the sentence breaks is a rule about the PLACE and not about the sentence.
    //
    // THE FIX IS NOT TO GET THE CLASS RIGHT, IT IS TO STOP ASSERTING IT. Britain could use a
    // {place} placeholder because city status there is a closed, granted list; the US has none,
    // and a population rule is wrong (Illinois villages run past 30,000). Measured over all
    // 1,944: the class is stated in the clauses for 333 (17%), in the slug for 7, and nowhere
    // for 1,607 — and the clause route is unreliable anyway, yielding "city" for
    // elk-grove-village because that sentence means CHICAGO's lake shore.
    //
    // A template that names no class is right for a city, a town, a village and a suburb alike.
    // The WRITTEN CLAUSES keep their own words: they were researched per place, and they are the
    // only layer entitled to speak about this.
    const bad: string[] = [];
    for (const view of US_CITY_VIEWS) {
      US_CITY_TEMPLATES[view].forEach((t, i) => {
        const m = /\b(?:the|The) (?:city|town|village|township|borough|suburb)\b/.exec(t);
        if (m) bad.push(`${view}[${i}]: "${m[0]}" — the template cannot know the settlement class`);
      });
    }
    expect(bad.join("\n")).toBe("");
  });

  it("never gives one place the same paragraph on two views", () => {
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const seen = new Map<string, UsCityView>();
      for (const view of US_CITY_VIEWS) {
        const s = usCityCopy(view, "en", place(slug))!;
        const prior = seen.get(s);
        if (prior) bad.push(`${slug}: ${view} repeats ${prior}`);
        else seen.set(s, view);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });

  it("puts no day-count in the main-page paragraph", () => {
    // SHIPPED UND EINEN COMMIT SPAETER KORRIGIERT (11.10.2026). Die erste Fassung sagte
    // „A 10-day forecast written for {state} as a whole" — gemeint war eine gedachte
    // Regionalvorhersage, gelesen wird es als Etikett des Rasters unmittelbar darunter, und
    // das ist mit „16-Day Forecast" ueberschrieben. Der Seitentitel sagt obendrein „10-Day".
    // Drei Zahlen auf einer Seite sind zwei zu viel; gb-city-copy traegt dieselbe Regel.
    const bad: string[] = [];
    US_CITY_TEMPLATES.weather.forEach((t, i) => {
      const m = /\b\d+[- ]day\b|\b(?:ten|twelve|fourteen|sixteen)[- ]day\b/i.exec(t);
      if (m) bad.push(`weather[${i}]: "${m[0]}" labels the grid below it`);
    });
    expect(bad.join("\n")).toBe("");
  });

  it("speaks its own American product word on every view", () => {
    for (const view of US_CITY_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        expect(PRODUCT[view].test(t), `${view}[${i}] carries none of its own product words`)
          .toBe(true);
      }
    }
  });

  it("carries the measured month word order in every template of climate, history and besttime", () => {
    // Every template, not merely one per view: a place lands on exactly ONE of the three, so a
    // form without the order is a place that never sees the wording.
    const bad: string[] = [];
    for (const view of MONTH_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        if (!MONTH_ORDER.test(t)) bad.push(`${view}[${i}] does not carry "weather in … in <month>"`);
      }
    }
    expect(bad.join("\n")).toBe("");
    // And the reversed order must appear nowhere, in any view.
    const reversed = new RegExp(`\\{name\\}\\s+(?:${MONTH})\\s+weather`, "i");
    for (const view of US_CITY_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        expect(reversed.test(t), `${view}[${i}] uses the reversed order "<place> <month> weather"`)
          .toBe(false);
      }
    }
  });

  it("names no station month on a view whose component already computes one from ERA5", () => {
    // THE PAGE, NOT THE DATA, DECIDES THIS — the rule gb-city-copy arrived at in v1.40.25 for
    // rain, applied here to temperature, because these two views were the ones still breaking it.
    //
    // ClimateCityView names its own warmest and coolest month THREE times, all from
    // clim.monthlyTempNormal (lib/climate.ts over ERA5 1991-2020): the summary paragraph, the
    // climateA answer, and the hottestA answer — which is literally "What is the hottest month
    // in <city>?". BestTimeView prints its own warmest and coolest month with a temperature
    // beside each, plus a driest and wettest month in its rain bands. The templates used to add
    // "The heat peaks in {hottest} and the cold in {coldest}" from STATION normals on both.
    //
    // Measured before removing it, rebuilding the page's own formula over ERA5 for seven cities:
    // the page names ONE month where the facts table names a pair for five of the seven (Houston
    // page=August vs table "August and July"; San Francisco page=September vs "September and
    // August"), and at Denver the lead month differs outright — page December, table "January and
    // December". They are not even the same quantity: the page ranks the monthly MEAN, the table
    // the average daily MAXIMUM. A second answer to the question the page already answers, with
    // an extra month in it and no way for a reader to tell why, is the defect.
    //
    // Removing them also UN-GATES the first template of both views for the 44 places that hold
    // no month, which is why this is not a loss of coverage.
    const ERA5_MONTH_VIEWS: UsCityView[] = ["climate", "besttime"];
    const bad: string[] = [];
    for (const view of ERA5_MONTH_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        for (const token of ["{hottest}", "{coldest}"]) {
          if (t.includes(token)) bad.push(`${view}[${i}] names ${token}, but its page computes one from ERA5`);
        }
      }
    }
    expect(bad.join("\n")).toBe("");
    // The other side of it: the station months must still be used somewhere, or this guard has
    // quietly deleted a measured field instead of relocating it.
    const elsewhere = US_CITY_VIEWS.filter((v) => !ERA5_MONTH_VIEWS.includes(v))
      .filter((v) => US_CITY_TEMPLATES[v].some((t) => t.includes("{hottest}") || t.includes("{coldest}")));
    expect(elsewhere.length, "no view uses the station months any more").toBeGreaterThan(4);
  });

  it("names the state in every template of every view", () => {
    for (const view of US_CITY_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        expect(t.includes("{state}"), `${view}[${i}] never names the state`).toBe(true);
      }
    }
  });

  it("has three templates per view, each carrying the place name", () => {
    for (const view of US_CITY_VIEWS) {
      const pool = US_CITY_TEMPLATES[view];
      expect(pool.length, view).toBe(3);
      for (const [i, t] of pool.entries()) {
        expect(t.includes("{name}"), `${view}[${i}] never names the place`).toBe(true);
      }
    }
  });

  it("capitalises a place clause that opens a sentence", () => {
    // `signature` and `second` are stored lower case. After a full stop a template must use
    // the {Signature}/{Second} form, or the rendered paragraph reads "… desert. the summers".
    const bad: string[] = [];
    for (const view of US_CITY_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        for (const m of t.matchAll(/[.!?]\s+\{(signature|second)\}/g)) {
          bad.push(`${view}[${i}]: lower-case {${m[1]}} opens a sentence`);
        }
      }
    }
    expect(bad).toEqual([]);
    // And the rendered text must never show it either.
    const rendered: string[] = [];
    for (const slug of SLUGS.slice(0, 25)) {
      for (const view of US_CITY_VIEWS) {
        const s = usCityCopy(view, "en", place(slug))!;
        if (/[.!?]\s+[a-z]/.test(s)) rendered.push(`${slug}/${view}: ${s.slice(0, 70)}`);
      }
    }
    expect(rendered.slice(0, 10).join("\n")).toBe("");
  });

  it("never refers back to the content of a place clause", () => {
    // Over 128 places no template can know what `signature` or `second` said. A clause that
    // opens with "that", "those" or "the same" asserts a connection the data cannot supply.
    const bad: string[] = [];
    for (const view of US_CITY_VIEWS) {
      for (const [i, t] of US_CITY_TEMPLATES[view].entries()) {
        for (const m of t.matchAll(/\{(signature|Signature|second|Second)\}[^.!?]*[.!?]\s*(?:and\s+)?(that|those|these|the same|such)\b/gi)) {
          bad.push(`${view}[${i}]: "${m[2]}" points back at a place clause`);
        }
        // The same defect MID-SENTENCE, which the check above cannot see. Found by reading
        // Fort Collins: "…has less to do with the calendar than with that" pointed at whatever
        // the place clause happened to say — correct by luck there, wrong elsewhere. A bare
        // demonstrative as the object of a preposition is the shape.
        for (const seg of t.split(/\{(?:Signature|Second|signature|second)\}/).slice(1)) {
          for (const m of seg.matchAll(/\b(?:with|to|of|from|by|than|about|against)\s+(?:that|those|these|it)\b/gi)) {
            bad.push(`${view}[${i}]: mid-sentence back-reference "${m[0]}"`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
    for (const f of Object.entries(US_CITY_FACTS)) {
      const [slug, v] = f;
      for (const field of ["signature", "second"] as const) {
        expect(/^(that|those|these|the same|such |it )/i.test(v[field]), `${slug}.${field} opens with a back-reference`)
          .toBe(false);
      }
    }
  });

  // Both of the next two were found by READING the rendered paragraphs, not by any rule above.
  // They are locked here because the next batch of cities would reintroduce them for free.
  it("puts no singular word on a tied month, on EITHER side of it", () => {
    // `hottest`/`coldest` hold a TIE where the normals show one — "July and August",
    // "December and January" — which is the honest reading, and it is the majority case rather
    // than the exception: 937 of the 1,900 places with a month hold one for `hottest` and 801 for
    // `coldest`. Every template therefore has to phrase the month so that no word agrees with it.
    // The first draft wrote "{hottest} is the hottest month" and Phoenix rendered "July and
    // August is the hottest month here".
    //
    // THE SECOND AND THIRD SHAPES WERE ADDED 09.10.2026, after the identical check in
    // gb-city-copy.test.ts was found GREEN over a live defect. It looked only for a singular verb
    // AFTER the pair; the British templates put the singular BEFORE it — "the coldest month is
    // January and February and the driest March and April" — and sixty places rendered that on
    // two indexable views. A guard aimed at one side of a phrase says nothing about the other.
    const PAIR = `(?:${MONTH}) and (?:${MONTH})`;
    const SHAPES: Array<[string, RegExp]> = [
      ["singular verb after the pair",
       new RegExp(`\\b${PAIR}\\b\\s+(?:is|was|carries|brings|has|sits|falls|runs|stands|comes|marks)\\b`)],
      ["singular noun before the pair",
       new RegExp(`\\b(?:month|week|stretch|period|time) (?:is|was) ${PAIR}\\b`)],
      ["superlative adjective taking the pair as its noun",
       new RegExp(`\\bthe (?:hottest|coldest|warmest|coolest|wettest|driest) ${PAIR}\\b`)],
    ];
    const bad: string[] = [];
    for (const slug of SLUGS) {
      const strings = [
        ...US_CITY_VIEWS.map((v) => [v, usCityCopy(v, "en", place(slug))!] as const),
        ...usCityFaq("en", place(slug)).map((f) => ["faq", f.a] as const),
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

  it("does not open two sentences in a row with the same subject phrase", () => {
    // The templates open with "The city lies {setting}", and thirteen place clauses used to
    // open with "the city" as well — Buffalo rendered "The city lies at the eastern end of
    // Lake Erie … The city stands directly downwind …", which reads like a generator.
    const bad: string[] = [];
    for (const slug of SLUGS) {
      for (const view of US_CITY_VIEWS) {
        const s = usCityCopy(view, "en", place(slug))!;
        if ((s.match(/\bThe city\b/g) ?? []).length > 1) bad.push(`${slug}/${view}: "The city" twice`);
        const openers = (s.match(/(?:^|[.!?]\s+)([A-Z][a-z]+ [a-z]+)/g) ?? [])
          .map((o) => o.replace(/^[.!?]\s+/, "").toLowerCase());
        for (let i = 1; i < openers.length; i++) {
          if (openers[i] === openers[i - 1]) bad.push(`${slug}/${view}: repeats opener "${openers[i]}"`);
        }
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });

  it("has a component for every view that actually calls it", () => {
    // A template nobody renders is dead weight that still passes every other check here.
    const dir = join(process.cwd(), "src/components/seo");
    const files = readFileSync(join(process.cwd(), "src/lib/seo/us-city-copy.ts"), "utf8");
    expect(files.length).toBeGreaterThan(1000);
    const calls = new Set<string>();
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, f), "utf8");
      // EVERY string literal inside the call, not just the first: RiverFlood renders two routes
      // and passes `variant === "river" ? "river" : "flood"`, so a pattern anchored on
      // usCityCopy("…" saw neither view and reported both as unwired.
      for (const m of src.matchAll(/usCityCopy\(([^)]*)/g)) {
        for (const lit of m[1].matchAll(/"(\w+)"/g)) calls.add(lit[1]);
      }
    }
    const unused = US_CITY_VIEWS.filter((v) => !calls.has(v));
    expect(unused, "views with a template but no caller").toEqual([]);
  });
});

describe("the English title of a US city page", () => {
  const us = (name: string, regionName?: string) => ({ countryCode: "US", name, regionName });

  it("applies to English US places only", () => {
    // The longest form is 53 wide and the budget is 49, so Phoenix gets the middle one. That
    // is the function choosing a form that FITS, not the clamp amputating one that does not.
    expect(usCityTitle("Phoenix", "en", us("Phoenix", "Arizona")))
      .toBe("Phoenix, AZ Weather — Hourly & 10-Day Forecast");
    for (const lang of TRANSLATION_LANGS) {
      expect(usCityTitle("Phoenix", lang, us("Phoenix", "Arizona")), lang).toBeUndefined();
    }
    expect(usCityTitle("Rome", "en", { countryCode: "IT", regionName: "Lazio" })).toBeUndefined();
    // An unrecognised region leaves the shared template in place rather than printing a gap.
    expect(usCityTitle("Nowhere", "en", us("Nowhere", "Westeros"))).toBeUndefined();
    expect(usCityTitle("Nowhere", "en", us("Nowhere"))).toBeUndefined();
  });

  it("covers every state the US corpus actually uses", () => {
    // The facts table spells the state out; the title abbreviates it. A state in one and not
    // the other means some city silently falls back to the shared template.
    const missing = [...new Set(Object.values(US_CITY_FACTS).map((f) => f.state))]
      .map((s) => s.replace(/^the /, ""))
      .filter((s) => !US_STATE_ABBR[s]);
    expect(missing, "states the title cannot abbreviate").toEqual([]);
  });

  it("fits the budget for every city in the corpus, so the clamp never cuts the intent tail", () => {
    // THIS is the check that shaped the function. The shipped title "<City> Weather — Today,
    // Hourly & 16-Day Forecast" is 49 wide for "Phoenix" and over budget for anything longer,
    // and clampTitle cuts at the first separator — so every US city with a name past about
    // eleven characters was already serving "<City> Weather — Today, Hourly" with the whole
    // forecast tail clamped away. A title that fits carries all of it.
    const bad: string[] = [];
    for (const [slug, f] of Object.entries(US_CITY_FACTS)) {
      const name = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
      const state = f.state.replace(/^the /, "");
      const title = usCityTitle(name, "en", us(name, state))!;
      if (!title) { bad.push(`${slug}: no title`); continue; }
      if (titleWidth(title) > TITLE_BODY_BUDGET) bad.push(`${slug}: width ${titleWidth(title)} > ${TITLE_BODY_BUDGET}`);
      if (clampTitle(title) !== title) bad.push(`${slug}: clamped — "${clampTitle(title)}"`);
      if (!title.includes(`, ${US_STATE_ABBR[state]} Weather`)) bad.push(`${slug}: lost the state`);
      // Every form must still carry an intent term; the shortest one is the floor.
      if (!/10-Day/.test(title)) bad.push(`${slug}: lost the horizon term — "${title}"`);
    }
    expect(bad.slice(0, 15).join("\n")).toBe("");
  });

  it("is wired into the English weather route", () => {
    const route = readFileSync(
      join(process.cwd(), "src/app/(en)/weather/[...slug]/page.tsx"), "utf8");
    expect(route).toContain("usCityTitle(");
    expect(route).toContain('from "@/lib/seo/us-city-copy"');
  });
});

/**
 * A RATCHET, not a named list, and not zero.
 *
 * Some places have neither a station with normals in reach nor a NOAA weather box carrying
 * high/low rows — checked page by page, the Wikipedia articles for Hamilton OH, Celina TX,
 * Harrisonburg VA and the rest simply have no box. They get a view paragraph without a month and
 * no FAQ at all: a gap, never a guess.
 *
 * The ratchet has now fallen once for a reason worth recording, because it was not about
 * coverage at all. Several stations in the Meteostat bulk list carry a WRONG LONGITUDE — the
 * degrees are right and the minutes are mangled, so Albany International arrives 54.6 km from
 * where it is, Wilkes-Barre/Scranton 54.8 km, Moline 40.9 km, Hartsfield 30.4 km and
 * Minneapolis-St Paul 13.6 km. The "nearest station" rule was measuring against those. The
 * corpus was recomputed against hand-verified positions: 35 places had their measured distance
 * change, NOT ONE changed its month, twelve gained a station inside the rule (Blaine, Shakopee,
 * Minnetonka, Schenectady and the rest), and exactly one LOST it — Pittsfield, which had been
 * flattered at 34.6 km and is really 56.3 km from Albany. Its July/January now rests on
 * Pittsfield Municipal Airport's own normals, which say the same thing.
 *
 * THE DISTANCE RULE IS A FILTER, NOT A PROOF, and the next batch proved it. Walnut Creek, San
 * Ramon, Pleasanton and Pleasant Hill all read Oakland International from 23 to 30 km away —
 * comfortably inside the rule — and all four came back with SEPTEMBER as the hottest month,
 * which is the signature of the bay shore and not of a valley behind the Berkeley hills. Their
 * own stations say July and August. Two of the four were already shipped with the wrong month.
 * Nothing about the distance gave it away; what did was Concord, 5 km from Pleasant Hill in the
 * same valley, saying something else. The check that catches this is therefore not "how far is
 * the station" but "do the places around this one agree", which is what scratchpad's
 * neighbour_months.py now asks of the whole corpus after every batch.
 *
 * Two places are deliberately UNRESOLVED rather than decided, and they are named in the
 * generator with their reason: us/oakville, whose article redirects to Oakville ONTARIO, and
 * us/campbell, where its own box says July/August, its station says July/September and all five
 * valley neighbours say September/August — every pair shares a different month, so no month is
 * in all three. A tolerance would have swallowed both; a named exception reports itself.
 *
 * The first nine were listed by name, which was right while there were nine. It stops being
 * right as the corpus descends the population ranking, because smaller towns carry a weather
 * box far less often — a hundred names in a test file is a tolerance wearing a list's clothes.
 * So a new batch that leaves more places monthless than the ratchet allows goes red, and the
 * failure prints every one of them. Same shape as city-desc-rank-word.guard, and for the same
 * reason.
 *
 * THE CEILING HAS NOW RISEN ONCE, 39 to 41, and the rule it was written with ("may fall but
 * never rise") was the wrong rule. A ceiling that can only fall does not stop drift; past the
 * point where every town that still carries a weather box has one, it only makes an honest gap
 * expensive, and the cheap way out of an expensive gap is a plausible month. So the ceiling may
 * rise — but only in a commit that NAMES each place added to it and the source that was looked
 * for and not found. The two added here:
 *   us/champlin   Minneapolis-St Paul at 36.8 km from a hand-verified position; no weather box
 *                 for Champlin and none for Anoka across the river. The only other reading in
 *                 reach is that same airport, and a box reporting the station the distance rule
 *                 just rejected is not a second source.
 *   us/dinuba     Fresno Air Terminal at 39.3 km; no box for Dinuba and none for Reedley 11 km
 *                 away. Porterville and Tulare are already on this list for the same reason —
 *                 the southern San Joaquin has one airport station and few weather boxes.
 *   us/windham    Groton at 42.2 km, and that is a shore station for a town twenty-five
 *                 miles inland; no box for Willimantic, which is the borough at its
 *                 centre, and none for Storrs 12 km north. Added one batch later, which
 *                 is what the rule above is for: the ceiling moves one named place at a
 *                 time, in the commit that looked.
 *   us/k-hei      Keawakapu Beach, the station for Kihei on Maui, names August as the
 *                 hottest month and NO coldest one: the monthly means on a trade-wind
 *                 coast sit inside the tolerance that decides a minimum. The generator
 *                 used to read both months straight out of the record and crashed on
 *                 the first tropical place; it now asks for BOTH or neither, which is
 *                 the same answer the distance rule gives. Nothing to look up -- the
 *                 gap IS the measurement.
 *   us/oakleaf-plantation
 *                 the nearest station with normals is the Hatch Road reading at 35.9 km,
 *                 nine hundred metres outside the rule, and the second source fetched for
 *                 it -- Jacksonville International -- is FARTHER, at 38.6 km. A source
 *                 that is farther than the one just rejected is not an improvement, so it
 *                 came back out. Four stations sit nearer (6.6, 12.2, 17.0 and 20.5 km)
 *                 and not one of them carries normals: the gap is in the data, not in the
 *                 reach. Taking a place nine hundred metres outside the rule because five
 *                 of its neighbours read the same station is exactly the tolerance this
 *                 ratchet exists to refuse.
 *
 * The same pass found the opposite case and closed it. us/fuquay-varina was rejected at 35.2 km
 * from Raleigh-Durham, 200 m outside the rule, and that airport is listed at exactly 35.9000 /
 * -78.7667 while its published reference point is 35.8776 / -78.7875 — so the true distance is
 * 32.6 km and the month was never out of reach. That is a SECOND fault class in the station
 * list, milder than the mangled minutes and far more common: a position rounded to the nearest
 * tenth of a degree, which can move a station up to about 7 km either way. scratchpad's
 * borderline.py now measures the exposure: 110 places sit within 7 km of the 35 km threshold
 * and 67 of them claim a month. That is not a list to correct one by one. It is the size of the
 * filter's fuzziness, and the reason a month is defended by whether the places AROUND it agree
 * (neighbour_months.py) and not by the distance that let it in. All nine Raleigh-Durham places
 * were recomputed against the corrected position: every one kept the same station and the same
 * July, and only the printed distance moved.
 *
 * THE OWN-STATION HATCH ASKED FOR ONE WORD, and one word is not a name. The boundary match
 * that replaced `in` still fired on a common toponym: "palm" is a word of its own in "Palm
 * Beach International", so Palm City was handed that airport's August from 56.3 km away as
 * though it were its own. The hatch now asks for the city's whole name, every word of it in
 * order, and the corpus was regenerated against the stricter rule: not one shipped month
 * changed, because Palm City was the only place the loose rule had let through and it had
 * not shipped yet. It rests on Stuart's station, 6 km east on the same river, which says
 * July.
 */
const MONTHLESS_CEILING = 44;

describe("the evergreen US city FAQ", () => {
  const us = (slug: string) => ({ countryCode: "US", name: title(slug), slug });

  it("applies to English US places only", () => {
    expect(usCityFaq("en", us("phoenix")).length).toBe(2);
    for (const lang of TRANSLATION_LANGS) {
      expect(usCityFaq(lang, us("phoenix")), lang).toEqual([]);
    }
    expect(usCityFaq("en", { countryCode: "DE", name: "Berlin", slug: "berlin" })).toEqual([]);
    expect(usCityFaq("en", { ...us("phoenix"), shadowed: true })).toEqual([]);
    expect(usCityFaq("en", us("no-such-place"))).toEqual([]);
  });

  it("answers with the month the facts table actually holds", () => {
    // The whole value of this block is that the answer is the MEASURED month. A FAQ that
    // printed a plausible month would be worse than none, so the answer is checked against
    // the field it came from, for every city.
    const bad: string[] = [];
    const monthless: string[] = [];
    for (const [slug, f] of Object.entries(US_CITY_FACTS)) {
      const [hot, cold] = usCityFaq("en", us(slug));
      if (!hot || !cold) {
        // No verified month means no FAQ rather than a guessed one, which is correct. The only
        // error here is a city that HAS months and still got none; how MANY places are monthless
        // is ratcheted at the end of this test.
        if (f.hottest || f.coldest) bad.push(`${slug}: has months but no FAQ`);
        else monthless.push(slug);
        continue;
      }
      if (!hot.q.startsWith("What is the hottest month in ")) bad.push(`${slug}: hot question`);
      if (!cold.q.startsWith("What is the coldest month in ")) bad.push(`${slug}: cold question`);
      if (!hot.a.startsWith(f.hottest!)) bad.push(`${slug}: hot answer starts "${hot.a.slice(0, 20)}", facts say ${f.hottest}`);
      if (!cold.a.startsWith(f.coldest!)) bad.push(`${slug}: cold answer starts "${cold.a.slice(0, 20)}", facts say ${f.coldest}`);
      if (!hot.a.includes(f.state)) bad.push(`${slug}: hot answer never names the state`);
      // Singular verb on a tied pair of months is the defect the view paragraphs already had.
      if (/ and [A-Z][a-z]+ month /.test(hot.a + cold.a)) bad.push(`${slug}: singular on a tied month`);
      for (const s of [hot.a, cold.a]) {
        if (/[.!?]\s+[a-z]/.test(s)) bad.push(`${slug}: lower case after a full stop — ${s.slice(0, 60)}`);
        if (s.includes('"')) bad.push(`${slug}: ASCII double quote`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
    // The ratchet: the number of monthless places may fall, never rise, and the failure names
    // every one of them so the next batch can see which towns the sources do not cover.
    expect(monthless.length,
      `${monthless.length} place(s) carry no verified month:\n  ${monthless.join(", ")}`)
      .toBeLessThanOrEqual(MONTHLESS_CEILING);
  });

  it("never gives two cities the same answer", () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    for (const slug of Object.keys(US_CITY_FACTS)) {
      for (const qa of usCityFaq("en", us(slug))) {
        const prior = seen.get(qa.a);
        if (prior) dup.push(`${slug} repeats ${prior}`);
        else seen.set(qa.a, slug);
      }
    }
    expect(dup.slice(0, 10).join("\n")).toBe("");
  });

  it("is wired into the city page, before the source question", () => {
    const src = readFileSync(join(process.cwd(), "src/components/seo/CityWeather.tsx"), "utf8");
    const faq = src.indexOf("usCityFaq(");
    const source = src.indexOf("t.faqSourceQ(");
    expect(faq, "usCityFaq is not called on the city page").toBeGreaterThan(0);
    expect(faq, "the evergreen questions must come before the source question").toBeLessThan(source);
  });
});

describe("US place facts", () => {
  it("covers every US place that has a profile, and may cover more", () => {
    // THE COUPLING RUNS ONE WAY ONLY, and the first version of this guard had it backwards.
    //
    // A place with a hand-written profile must have facts, or its views are poorer than its
    // /weather page for no reason. The reverse is NOT required, and requiring it blocked the
    // obvious next step: a new city PROFILE needs all 34 languages (city-desc-overrides.test
    // asserts a native paragraph per language), which this English-only campaign must not
    // write — but a facts entry is English and gated to English, so 43 further US
    // municipalities could be given the view paragraph without touching another language.
    //
    // What the facts table is still not allowed to be is a list of invented slugs: a slug the
    // place store does not carry simply never fires, so the risk is a missing paragraph rather
    // than a wrong one, and the floor below keeps the table honestly large instead.
    const profiled = CITY_DESC_OVERRIDE_KEYS.filter((k) => k.startsWith("us/"))
      .map((k) => k.slice(3));
    const facts = new Set(Object.keys(US_CITY_FACTS));
    const uncovered = profiled.filter((s) => !facts.has(s));
    // NO exceptions any more. us/peoria stood here as a named one for several batches: its
    // profile described Peoria, ILLINOIS while the place store resolves the slug to Peoria,
    // ARIZONA, and the live page could not be reached to settle it. It has now been settled by
    // measurement -- the production page reports 33.58 N / -112.24 and a title reading
    // "Peoria (Arizona)" while its meta description opened on the Illinois River -- so the
    // wrong profile was removed in all 34 languages and the Arizona city given facts instead.
    // The list is empty and must stay empty: a profile and a facts entry that disagree about
    // which city they describe is the one failure mode this gate exists to catch.
    expect(uncovered, "a profiled US place with no facts").toEqual([]);
    expect(facts.size, "the facts table shrank").toBeGreaterThanOrEqual(1944);
  });

  it("carries a real state, and only one of the fifty-one", () => {
    for (const [slug, v] of Object.entries(US_CITY_FACTS)) {
      expect(STATES.has(v.state), `${slug}: ${v.state}`).toBe(true);
    }
  });

  it("keeps the form rules the templates depend on", () => {
    const bad: string[] = [];
    for (const [slug, v] of Object.entries(US_CITY_FACTS)) {
      for (const field of ["setting", "signature", "second"] as const) {
        const s = v[field];
        if (!s) bad.push(`${slug}.${field} is empty`);
        if (/[.!?]$/.test(s)) bad.push(`${slug}.${field} ends with punctuation`);
        if (/\{/.test(s)) bad.push(`${slug}.${field} carries a placeholder`);
        if (s.includes('"') || s.includes("’")) bad.push(`${slug}.${field} bad quote`);
      }
      for (const field of ["hottest", "coldest"] as const) {
        const s = v[field];
        if (s !== undefined && !/^[A-Z][a-z]+( and [A-Z][a-z]+)?$/.test(s)) {
          bad.push(`${slug}.${field}: ${s}`);
        }
      }
      // Both month fields or neither — a template needing one usually needs the other.
      if ((v.hottest === undefined) !== (v.coldest === undefined)) {
        bad.push(`${slug}: only one month field`);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });

  it("never repeats a place clause verbatim at another place", () => {
    for (const field of ["setting", "signature", "second"] as const) {
      const seen = new Map<string, string>();
      const dups: string[] = [];
      for (const [slug, v] of Object.entries(US_CITY_FACTS)) {
        const prior = seen.get(v[field]);
        if (prior) dups.push(`${field}: ${slug} repeats ${prior}`);
        else seen.set(v[field], slug);
      }
      expect(dups).toEqual([]);
    }
  });

  it("finds the facts whatever the case of the slug", () => {
    expect(usCityCopy("uv", "en", place("PHOENIX"))).toBeTruthy();
    expect(usCityCopy("uv", "en", place("Phoenix"))).toBeTruthy();
  });
});

describe("the English house style, which the global sweep does not reach here", () => {
  // english-house-style.guard.test.ts reads `en:` blocks and bare `const EN` tables. These two
  // files are keyed differently, so without this block they would be silently exempt from the
  // rules the rest of the English corpus is held to.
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
  /** Proper names that legitimately carry the American spelling. */
  // Charlotte Harbor is the Florida estuary, added when the sweep flagged it in
  // port-charlotte: the repo's own house-style guard exempts Boston Harbor and Pearl Harbor
  // for the same reason — the American spelling is part of the name.
  const PROPER = /Boston Harbor|Pearl Harbor|Charlotte Harbor|Colorado|Pacific Northwest|Desert Southwest|the Southwest\b|the Northeast\b|Labor Day/;

  const strings = [
    ...US_CITY_VIEWS.flatMap((v) => US_CITY_TEMPLATES[v].map((t) => [`${v} template`, t] as const)),
    ...Object.entries(US_CITY_FACTS).flatMap(([slug, f]) =>
      (["setting", "signature", "second"] as const).map((k) => [`${slug}.${k}`, f[k]] as const)),
  ];

  it("reads the corpus it claims to guard", () => {
    expect(strings.length).toBeGreaterThan(400);
  });

  it("keeps one house spelling", () => {
    const bad: string[] = [];
    for (const [where, text] of strings) {
      if (PROPER.test(text)) continue;
      for (const [name, re] of RULES) {
        const m = re.exec(text);
        if (m) bad.push(`${where} [${name}]: ${m[0]}`);
      }
    }
    expect(bad.slice(0, 20).join("\n")).toBe("");
  });
});
