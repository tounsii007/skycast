import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ACTIVITY_TEMPLATES } from "./activity-locales";
import { activityStrings, activityName } from "./activity-i18n";
import { eventHubStrings } from "./event-hub-i18n";
import { countriesHubStrings } from "./countries-hub-i18n";
import { SEO_LANGS } from "./i18n-seo";
import { absoluteTitle, fullWidthTitle, titleWidth, TITLE_BUDGET } from "./title-clamp";
import { clampMeta } from "./meta-description";
import { APP_DIR } from "@/test/app-tree";

/**
 * ── The hub accessors that reach the SERP without a clamp ──────────────────────────────────────
 *
 * `maybeClampTitle` clamps every `*.metaTitle` value that goes through a per-view locale accessor,
 * and per-place-title-length.test.ts pins the per-place templates. Neither covers a HUB whose copy
 * lives in its own module and is read straight off the object — the class from
 * clamp-bypassed-by-accessor, which has now been found three times (bundeslandCopy 02.09.,
 * activityMetadata and eventHubStrings 26.09.).
 *
 * Measured 26.09.2026 over the shipped tables, before the fix:
 *
 *   activityStrings   170 titles (34 languages × 5 activities)   154 over the 49-unit body budget,
 *                                                                widest ca/running at 77
 *                     170 descriptions                           69 over 160 characters
 *   eventHubStrings    34 titles                                  1 over (ja, 56)
 *   /event-weather     the English hub's own constants            title 54 (→ 67 rendered),
 *                                                                description 186
 *   countriesHubStrings 34 titles                                 0 — clean, and pinned so it stays
 *
 * The live audit of 25.09. saw six of these, all English, because it sampled the un-prefixed
 * routes. The 148 localized ones were invisible to it and are exactly what this test is for.
 *
 * WHY THE BUDGET HERE IS 62 AND NOT 49. These hubs render their title through `absoluteTitle`,
 * which budgets the page's own text at the full SERP width and appends " — Weathervio" only when
 * it still fits — because the droppable tail carries the keyword ("Live City Ranking",
 * "Oktoberfest, Wimbledon") and the brand at the end of a SERP row does not. So the assertion is
 * on the FINISHED string, brand included where there is one, against TITLE_BUDGET.
 */

const ACTS = ["hiking", "running", "cycling", "camping", "grilling"] as const;

describe("the activity ranking hubs", () => {
  const langs = Object.keys(ACTIVITY_TEMPLATES);

  it("covers every SEO language (the loop is not running dry)", () => {
    expect(langs.length).toBeGreaterThanOrEqual(34);
  });

  /**
   * The counter-check, without which the three assertions below prove only that `absoluteTitle`
   * returns short strings. This is what the routes shipped until 26.09.2026: the raw template plus
   * the brand Next's title template appends. If someone shortens the copy so the raw titles fit on
   * their own, this test fails and SHOULD be deleted — the clamp would then be doing nothing and
   * the guard above is the one that still matters.
   */
  it("the unclamped titles these routes used to ship really were over budget", () => {
    const wouldOverflow = langs.flatMap((lang) => {
      const S = activityStrings(lang);
      return ACTS.filter((a) => titleWidth(`${S.title(activityName(lang, a))} — Weathervio`) > TITLE_BUDGET);
    });
    expect(wouldOverflow.length).toBeGreaterThan(120);
  });

  it("every finished <title> fits the SERP row", () => {
    const over: string[] = [];
    for (const lang of langs) {
      const S = activityStrings(lang);
      for (const a of ACTS) {
        const finished = absoluteTitle(S.title(activityName(lang, a)));
        if (titleWidth(finished) > TITLE_BUDGET) over.push(`${lang}/${a} ${titleWidth(finished)} ${finished}`);
      }
    }
    expect(over).toEqual([]);
  });

  it("the social title is never wider than the SERP row either", () => {
    const over: string[] = [];
    for (const lang of langs) {
      const S = activityStrings(lang);
      for (const a of ACTS) {
        const social = fullWidthTitle(S.title(activityName(lang, a)));
        if (titleWidth(social) > TITLE_BUDGET) over.push(`${lang}/${a} ${titleWidth(social)}`);
      }
    }
    expect(over).toEqual([]);
  });

  it("every description fits the 160 characters Google renders", () => {
    const over: string[] = [];
    for (const lang of langs) {
      const S = activityStrings(lang);
      for (const a of ACTS) {
        const name = activityName(lang, a);
        const act = lang === "en" ? name.toLowerCase() : name;
        const d = clampMeta(S.description(act));
        if (d.length > 160) over.push(`${lang}/${a} ${d.length}`);
      }
    }
    expect(over).toEqual([]);
  });

  /**
   * The clamp only helps if the accessor calls it, and an accessor is exactly where it gets
   * forgotten — so the call site is pinned too, not just the numbers above. `title: { absolute }`
   * is half the contract: without it Next's "%s — Weathervio" template appends a second brand to a
   * string absoluteTitle has already branded.
   */
  it("activityMetadata builds its title through absoluteTitle and sets it absolute", () => {
    const src = readFileSync("src/components/seo/ActivityRanking.tsx", "utf8");
    expect(src).toMatch(/const title = absoluteTitle\(rawTitle\)/);
    expect(src).toMatch(/title: \{ absolute: title \}/);
    expect(src).toMatch(/const socialTitle = fullWidthTitle\(rawTitle\)/);
    expect(src).toMatch(/const description = clampMeta\(S\.description\(act\)\)/);
  });
});

describe("the event-weather hubs", () => {
  it("every localized finished <title> fits the SERP row", () => {
    const over: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      const finished = absoluteTitle(eventHubStrings(lang).metaTitle);
      if (titleWidth(finished) > TITLE_BUDGET) over.push(`${lang} ${titleWidth(finished)} ${finished}`);
    }
    expect(over).toEqual([]);
  });

  it("every localized description fits 160 characters", () => {
    const over = ["en", ...SEO_LANGS]
      .map((l) => [l, eventHubStrings(l).metaDesc.length] as const)
      .filter(([, n]) => n > 160);
    expect(over).toEqual([]);
  });

  it("both routes clamp, and the English hub's own constants are within budget", () => {
    const en = readFileSync(join(APP_DIR, "(en)", "event-weather", "page.tsx"), "utf8");
    expect(en).toMatch(/title: \{ absolute: absoluteTitle\(TITLE\) \}/);
    expect(en).toMatch(/const SOCIAL_TITLE = fullWidthTitle\(TITLE\)/);
    // The constants themselves, read out of the source: TITLE must survive absoluteTitle
    // untouched (nothing droppable lost) and DESC must fit without clampMeta having to cut.
    const title = en.match(/^const TITLE = "(.+)";$/m)?.[1];
    const desc = en.match(/^ {2}"(Weather for the world.+)";$/m)?.[1];
    expect(title).toBeTruthy();
    expect(desc).toBeTruthy();
    expect(titleWidth(absoluteTitle(title!))).toBeLessThanOrEqual(TITLE_BUDGET);
    expect(absoluteTitle(title!).startsWith(title!)).toBe(true);
    expect(desc!.length).toBeLessThanOrEqual(160);

    const intl = readFileSync(join(APP_DIR, "(intl)", "[lang]", "event-weather", "page.tsx"), "utf8");
    expect(intl).toMatch(/title: \{ absolute: absoluteTitle\(t\.metaTitle\) \}/);
    expect(intl).toMatch(/fullWidthTitle\(t\.metaTitle\)/);
  });
});

/**
 * countriesHubStrings measured clean on all 34 — no fix needed, and that is worth a test rather
 * than a note: it is the same shape as the two that were not, so the next hand-written title
 * added to it would fail here instead of on the SERP.
 */
describe("the weather-countries hub", () => {
  it("every localized title and description is within budget", () => {
    const bad: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      const s = countriesHubStrings(lang);
      if (titleWidth(absoluteTitle(s.metaTitle)) > TITLE_BUDGET) bad.push(`title ${lang}`);
      if (s.metaDesc.length > 160) bad.push(`desc ${lang} ${s.metaDesc.length}`);
    }
    expect(bad).toEqual([]);
  });
});
