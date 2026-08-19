import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PAGE_EN_DICT, SHELL_DICT } from "@/lib/i18n-shell";

/** The English strings a client island can actually resolve: the page slice plus the app-shell
 *  table. nav.* live in the shell half, nf.* in the page half — the fallback draws from both. */
const EN = { ...SHELL_DICT.en, ...PAGE_EN_DICT };

// NotFoundView carries a small English fallback table for the case where Next renders it OUTSIDE
// the provider tree — which is what a 404 shell can be. Two things have to hold, and neither is
// visible at the call site:
//
//   1. every key the component looks up is IN the fallback, or a provider-less 404 renders a raw
//      key like "nf.body" at the user;
//   2. the fallback text is the SAME text the real dictionary has, or the page silently says
//      something different depending on which shell Next picked.
//
// Both are pinned here against the generated PAGE_EN_DICT, so a reworded string in the i18n table
// fails this test instead of quietly splitting the 404 into two versions.

const SRC = readFileSync(resolve(process.cwd(), "src/components/seo/NotFoundView.tsx"), "utf8");

/** Keys the component actually asks for, read from the source rather than restated here. */
const USED_KEYS = [...SRC.matchAll(/\bt\("([a-z]+\.[a-zA-Z]+)"\)/g)].map((m) => m[1]);

/** The fallback table as written in the component. */
function fallbackTable(): Record<string, string> {
  const block = /const NF_FALLBACK_EN: Record<string, string> = \{([\s\S]*?)\n\};/.exec(SRC);
  expect(block, "NF_FALLBACK_EN not found in NotFoundView.tsx").not.toBeNull();
  const out: Record<string, string> = {};
  for (const m of block![1].matchAll(/"([^"]+)":\s*"((?:[^"\\]|\\.)*)"/g)) out[m[1]] = m[2].replace(/\\"/g, '"');
  return out;
}

describe("NotFoundView English fallback", () => {
  const fallback = fallbackTable();

  it("finds the keys the component uses", () => {
    expect(USED_KEYS.length).toBeGreaterThanOrEqual(5);
  });

  it("covers every key the component looks up", () => {
    const missing = [...new Set(USED_KEYS)].filter((k) => !(k in fallback));
    expect(missing, "keys with no fallback would render raw on a provider-less 404").toEqual([]);
  });

  it("matches the real English dictionary word for word", () => {
    const drifted = Object.entries(fallback)
      .filter(([k, v]) => EN[k] !== undefined && EN[k] !== v)
      .map(([k, v]) => `${k}: fallback="${v}" dict="${EN[k]}"`);
    expect(drifted, "fallback text has drifted from lib/i18n-shell").toEqual([]);
  });

  it("only carries keys that exist in the dictionary — no invented strings", () => {
    const unknown = Object.keys(fallback).filter((k) => EN[k] === undefined);
    expect(unknown).toEqual([]);
  });

  it("uses the non-throwing hook, so a 404 can never replace itself with an error page", () => {
    expect(SRC).toMatch(/useLocaleOptional/);
    expect(SRC, "useLocale() throws without a provider — that is the bug this guards").not.toMatch(/\buseLocale\(/);
  });
});
