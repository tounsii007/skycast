// Korean particle hygiene.
//
// WHY THIS EXISTS: machine translation leaves two tells in Korean prose that a native reader
// spots instantly.
//
// 1. The bracket allomorph — "{name}은(는) …". That is FORM writing (신청인은(는) …), the way a
//    government form hedges when it cannot know the noun that will be filled in.
//
// 2. Picking the WRONG one. The allomorph follows the KOREAN READING of the name (외래어 표기법),
//    never the last Latin letter — "Pipeline" is 파이프라인, whose 린 carries 받침 ㄴ, so it takes
//    은 despite ending in a Latin vowel; "Supertubos" is 수페르투부스, an open syllable, so it
//    takes 는 despite ending in a Latin consonant. Any josa helper that reads the Latin string
//    gets both backwards.
//
// The two populations need OPPOSITE fixes, which is why there is no runtime josa helper:
//
//  * In the *-desc-overrides.ts files the noun is a compile-time constant per slug, so the
//    particle was resolved per name, by reading, at authoring time. A bound particle there is
//    correct and expected.
//  * In the locale TEMPLATES ({city}, {name}, {a} …) the noun arrives at runtime from a database
//    of millions of places, and on Korean pages it is usually still in LATIN SCRIPT — the Korean
//    exonym table covers ~78% of major world cities but ~0% of the long tail. There the reading
//    is unknowable, so those strings were rewritten to constructions with NO allomorphy at all:
//    genitive ("{city}의 위도는 …"), locative ("{city}에서는 …"), apposition ("{city} 일대는 …",
//    "{name} 행사는 …"), comma lists ("{a}, {b} 중"), or the placeholder moved into the predicate
//    ("가장 따뜻한 곳은 {w}입니다").
//
// This test cannot re-derive the reading of a Latin name, so it guards what it CAN prove.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { resolveBeach, resolveSki } from "./curated";
import { resolveMountain } from "./mountains";
import { resolveSurfSpot } from "./surf-spots";
import { localizedCity } from "../place-i18n";
import { localizedMountainName } from "./mountains-l10n";
import { beachDescOverride, BEACH_DESC_OVERRIDE_SLUGS } from "./beach-desc-overrides";
import { skiDescOverride, SKI_DESC_OVERRIDE_SLUGS } from "./ski-desc-overrides";
import { mountainDescOverride, MOUNTAIN_DESC_OVERRIDE_SLUGS } from "./mountain-desc-overrides";
import { surfDescOverride, SURF_DESC_OVERRIDE_SLUGS } from "./surf-desc-overrides";

/** 은(는) / 이(가) / 을(를) / 와(과) / (으)로 — the form-field hedge. */
const BRACKET = /은\(는\)|이\(가\)|을\(를\)|와\(과\)|\(으\)로/;

const OVERRIDE_FILES = [
  "src/lib/seo/beach-desc-overrides.ts",
  "src/lib/seo/mountain-desc-overrides.ts",
  "src/lib/seo/ski-desc-overrides.ts",
  "src/lib/seo/surf-desc-overrides.ts",
];

/** Every `ko:` line in an override file, as [file, lineNo, text]. */
function koLines(): Array<[string, number, string]> {
  const out: Array<[string, number, string]> = [];
  for (const f of OVERRIDE_FILES) {
    readFileSync(f, "utf8").split("\n").forEach((l, i) => {
      if (/^\s*ko: "/.test(l)) out.push([f, i + 1, l]);
    });
  }
  return out;
}

/** Every non-test .ts/.tsx under src/lib. */
function libSources(): string[] {
  const out: string[] = [];
  (function walk(d: string) {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!/\.tsx?$/.test(e) || /\.test\.tsx?$/.test(e)) continue;
      out.push(p);
    }
  })("src/lib");
  return out;
}

describe("Korean override hygiene", () => {
  const lines = koLines();

  it("reads the files it is supposed to guard", () => {
    expect(lines.length).toBeGreaterThan(1300);
  });

  it("never separates {name} from its particle — particles are bound morphemes", () => {
    const bad = lines.filter(([, , l]) => /\{name\} +[은는이가을를와과](?=[\s,.]|")/.test(l));
    expect(bad.map(([f, n]) => `${f}:${n}`)).toEqual([]);
  });

  it("uses Korean sentence punctuation, not Japanese/Chinese", () => {
    // 。 and ， leak in from the ja/zh columns; Korean takes . and , — but 「」/『』 are
    // legitimate Korean 낫표 for titles and stay.
    const bad = lines.filter(([, , l]) => /[。，、]/.test(l));
    expect(bad.map(([f, n]) => `${f}:${n}`)).toEqual([]);
  });

  // The one thing a machine CAN re-derive: when the localized name itself renders in Hangul, the
  // particle is fully determined by the 받침 of its final syllable. Render each override with a
  // sentinel in place of the name, then read the character that follows it.
  it("matches the 받침 whenever the rendered name ends in Hangul", () => {
    const SENTINEL = "\u0000";
    const bad: string[] = [];
    const check = (kind: string, slug: string, name: string, s: string | undefined) => {
      if (!s) return;
      const tail = name.trim().slice(-1);
      if (!(tail >= "가" && tail <= "힣")) return; // Latin name: reading not derivable here
      const i = s.indexOf(SENTINEL);
      if (i < 0) return;
      const got = s[i + 1];
      if (got !== "은" && got !== "는") return; // some leads put the name elsewhere in the clause
      const want = (tail.codePointAt(0)! - 0xac00) % 28 !== 0 ? "은" : "는";
      if (got !== want) bad.push(`${kind}/${slug}: "${name}${got}" should be "${name}${want}"`);
    };
    for (const slug of BEACH_DESC_OVERRIDE_SLUGS) {
      const r = resolveBeach(slug);
      if (r) check("beach", slug, localizedCity(r.name, "ko"), beachDescOverride(slug, "ko", SENTINEL));
    }
    for (const slug of SKI_DESC_OVERRIDE_SLUGS) {
      const r = resolveSki(slug);
      if (r) check("ski", slug, localizedCity(r.name, "ko"), skiDescOverride(slug, "ko", SENTINEL));
    }
    for (const slug of MOUNTAIN_DESC_OVERRIDE_SLUGS) {
      const r = resolveMountain(slug);
      if (r) check("mountain", slug, localizedMountainName(slug, r.name, "ko" as never), mountainDescOverride(slug, "ko", SENTINEL));
    }
    for (const slug of SURF_DESC_OVERRIDE_SLUGS) {
      const r = resolveSurfSpot(slug);
      if (r) check("surf", slug, r.name, surfDescOverride(slug, "ko", SENTINEL));
    }
    expect(bad).toEqual([]);
  });
});

describe("Korean bracket allomorph is gone repo-wide", () => {
  it("no source file under src/lib hedges with 은(는) / 이(가) / 을(를) / 와(과) / (으)로", () => {
    const files = libSources();
    expect(files.length).toBeGreaterThan(100); // the walk actually found the tree
    const bad: string[] = [];
    for (const f of files) {
      readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (BRACKET.test(l)) bad.push(`${f.replace(/\\/g, "/")}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  // Korean punctuation (국립국어원 문장부호) has a 줄표, and it is a SINGLE em dash. The doubled
  // "——" is the Japanese 2連ダーシ — correct in ja/zh, never in Korean. Drafts translated
  // beside the ja/zh columns pick it up: the 2026-07-29 bulk pass wrote it, the native pass of
  // 2026-08-10 already wrote " — ". Flag it only where Hangul sits on BOTH sides, so a genuine
  // ja/zh string on a neighbouring line is never touched.
  //
  // This walks .ts/.tsx only, which is also why wc-locales/*.json is out of scope and must stay
  // so: those are translator-raw inputs that keep the dash the translator typed, and
  // scripts/lib/wc-typography.mjs normalises it for ko on the way into the generated table.
  it("writes the Korean 줄표 as a single em dash, not the ja/zh doubled one", () => {
    const bad: string[] = [];
    for (const f of libSources()) {
      readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (/[가-힣]——|——[가-힣]/.test(l)) {
          bad.push(`${f.replace(/\\/g, "/")}:${i + 1}`);
        }
      });
    }
    expect(bad).toEqual([]);
  });

  // The mobile app reuses these reviewed translations via tool/gen_i18n.mjs. That generator must
  // not be run in full (it drags in unrelated drift plus an en-US locale), so the Korean block is
  // patched surgically — which means nothing stops it drifting back. Hence this guard.
  it("the mobile generated strings carry none either", () => {
    const dart = resolve(process.cwd(), "../mobile/lib/core/l10n/strings_generated.dart");
    // Fail loudly rather than skip: a silent skip would turn a path change into a false green.
    expect(existsSync(dart), `missing ${relative(process.cwd(), dart)} — this drift guard must run, not skip`).toBe(true);
    const bad: string[] = [];
    readFileSync(dart, "utf8").split("\n").forEach((l, i) => {
      if (BRACKET.test(l)) bad.push(`strings_generated.dart:${i + 1}`);
    });
    expect(bad).toEqual([]);
  });
});
