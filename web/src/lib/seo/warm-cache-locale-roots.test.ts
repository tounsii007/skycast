import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TRANSLATION_LANGS } from "./i18n-seo";

// scripts/warm-cache.mjs is plain .mjs run by `node` inside the warmer container — no build step,
// so it cannot import this module and restates the language list instead. That copy is exactly the
// kind of thing that rots: add a language to TRANSLATION_LANGS and its entry point silently stops
// being warmed, which is how localized roots ended up warmed 8 times in a day while `/de` averaged
// 2.84 s. Read the script as text and hold the two lists identical.

const SCRIPT = join(process.cwd(), "scripts", "warm-cache.mjs");

function localeRootsFromScript(): string[] {
  const src = readFileSync(SCRIPT, "utf8");
  const m = src.match(/const LOCALE_ROOTS = \[([\s\S]*?)\];/);
  if (!m) throw new Error("LOCALE_ROOTS not found in scripts/warm-cache.mjs");
  return Array.from(m[1].matchAll(/"([a-z-]+)"/g), (x) => x[1]);
}

describe("warm-cache.mjs LOCALE_ROOTS", () => {
  it("matches TRANSLATION_LANGS exactly, in the same order", () => {
    expect(localeRootsFromScript()).toEqual([...TRANSLATION_LANGS]);
  });

  it("does not list the bare English root — that one is pushed separately", () => {
    const roots = localeRootsFromScript();
    expect(roots).not.toContain("en");
    expect(roots).not.toContain("");
  });

  it("still offers an escape hatch for the leg", () => {
    expect(readFileSync(SCRIPT, "utf8")).toContain("skip-locale-roots");
  });
});
