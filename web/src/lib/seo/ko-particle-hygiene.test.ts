// Korean particle hygiene across the hand-written override files.
//
// WHY THIS EXISTS: machine translation leaves two tells in Korean prose that a native reader
// spots instantly.
//
// 1. The bracket allomorph — "{name}은(는) …". That is FORM writing (신청인은(는) …), the way a
//    government form hedges when it cannot know the noun that will be filled in. Here the noun IS
//    known at authoring time: {name} is filled per slug from a constant. Prose picks one.
//
// 2. Picking the WRONG one. The allomorph follows the KOREAN READING of the name (외래어 표기법),
//    never the last Latin letter — "Pipeline" is 파이프라인, whose 린 carries 받침 ㄴ, so it takes
//    은 despite ending in a Latin vowel; "Supertubos" is 수페르투부스, an open syllable, so it
//    takes 는 despite ending in a Latin consonant. Any josa helper that reads the Latin string
//    gets both backwards — which is why there is no runtime particle function here: the particle
//    is resolved per name, by reading, at authoring time.
//
// This test cannot re-derive the reading of a Latin name, so it guards what it CAN prove:
// no bracket forms, no space before a bound particle, Korean sentence punctuation, and — for the
// names that render in Hangul — that the particle matches the 받침 of the final syllable.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolveBeach, resolveSki } from "./curated";
import { resolveMountain } from "./mountains";
import { resolveSurfSpot } from "./surf-spots";
import { localizedCity } from "../place-i18n";
import { localizedMountainName } from "./mountains-l10n";
import { beachDescOverride, BEACH_DESC_OVERRIDE_SLUGS } from "./beach-desc-overrides";
import { skiDescOverride, SKI_DESC_OVERRIDE_SLUGS } from "./ski-desc-overrides";
import { mountainDescOverride, MOUNTAIN_DESC_OVERRIDE_SLUGS } from "./mountain-desc-overrides";
import { surfDescOverride, SURF_DESC_OVERRIDE_SLUGS } from "./surf-desc-overrides";

const FILES = [
  "src/lib/seo/beach-desc-overrides.ts",
  "src/lib/seo/mountain-desc-overrides.ts",
  "src/lib/seo/ski-desc-overrides.ts",
  "src/lib/seo/surf-desc-overrides.ts",
];

/** Every `ko:` line in an override file, as [file, lineNo, text]. */
function koLines(): Array<[string, number, string]> {
  const out: Array<[string, number, string]> = [];
  for (const f of FILES) {
    readFileSync(f, "utf8").split("\n").forEach((l, i) => {
      if (/^\s*ko: "/.test(l)) out.push([f, i + 1, l]);
    });
  }
  return out;
}

describe("Korean override hygiene", () => {
  const lines = koLines();

  it("reads the files it is supposed to guard", () => {
    expect(lines.length).toBeGreaterThan(1300);
  });

  it("carries no bracket allomorphs — prose picks one particle, forms hedge", () => {
    const bad = lines.filter(([, , l]) => /은\(는\)|이\(가\)|을\(를\)|와\(과\)|\(으\)로/.test(l));
    expect(bad.map(([f, n]) => `${f}:${n}`)).toEqual([]);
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
      if (!(tail >= "\uac00" && tail <= "\ud7a3")) return; // Latin name: reading not derivable here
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
