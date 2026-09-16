// Guard: the radar whose free API forbids commercial use must not creep back into the web app —
// no import, no tile host, no attribution string. Licence-safe sources live in lib/radar.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const SRC = resolve(__dirname, "../..");
// Built from parts so this file does not match itself.
const NEEDLE = new RegExp(["rain", "viewer"].join(""), "i");

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx|js|jsx|mjs|css|json)$/.test(name)) yield p;
  }
}

describe("no commercial-use-restricted radar in src", () => {
  it("has no reference left", () => {
    const hits: string[] = [];
    for (const file of walk(SRC)) {
      const text = readFileSync(file, "utf8");
      if (NEEDLE.test(text)) hits.push(file.slice(SRC.length + 1));
    }
    expect(hits).toEqual([]);
  });
});
