import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tstr } from "./i18n-server";
import { STRINGS } from "./i18n-strings";

// ja/ko/vi/zh keep their app strings in the locale modules that EXTRA merges, not in STRINGS.
// A lookup that reads STRINGS alone therefore falls back to English for them: the Japanese
// 14-day page said "Sunrise", "Sunset" and "Weather overview" (CityWeather, 15.09.2026).
describe("tstr", () => {
  it("finds the ja/ko/vi/zh app strings that STRINGS alone does not hold", () => {
    for (const code of ["ja", "ko", "vi", "zh"]) {
      for (const key of ["m.sunrise", "m.sunset", "nav.overview"]) {
        expect(tstr(code, key), `${code} ${key}`).not.toBe(STRINGS.en[key]);
      }
    }
  });
});

describe("guard: no app-string lookup on STRINGS alone", () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) files.push(p);
    }
  };
  walk(join("src", "components"));
  walk(join("src", "app"));

  // Comments may quote the pattern (CityWeather explains the bug that way); only code counts.
  const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

  it("resolves through tstr (STRINGS → EXTRA → base → en), never `STRINGS[x] ?? STRINGS.en`", () => {
    const bad = files.filter((f) => /STRINGS\[[^\]]+\]\s*(\?\?|\|\|)\s*STRINGS\.en/.test(code(readFileSync(f, "utf8"))));
    expect(bad).toEqual([]);
  });
});
