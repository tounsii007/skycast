import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Die Lupe in einem Glas-Suchfeld muss UEBER dem Feld liegen.
 *
 * `.glass` setzt `backdrop-filter`, damit ist das Eingabefeld ein eigener Stapelkontext und wird
 * NACH dem absolut positionierten Symbol davor gemalt — die Lupe verschwand unter dem Glas. Auf
 * dem Event-Hub wurde das am 13.09.2026 behoben (v1.26.1), auf acht weiteren Suchfeldern (Strand,
 * Ski, Berge, Surf, Reisezeit, Staedte, Laender) stand derselbe Fehler noch am 22.09.2026. Dieser
 * Waechter haelt die Regel fuer jedes kuenftige Feld fest.
 */
function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...tsxFiles(p));
    else if (p.endsWith(".tsx") && !p.includes(".test.")) out.push(p);
  }
  return out;
}

describe("search icon over a glass field", () => {
  it("every absolutely positioned <Search> glyph carries z-10", () => {
    const offenders: string[] = [];
    for (const f of tsxFiles(join(process.cwd(), "src", "components"))) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/<Search className="([^"]*)"/g)) {
        const cls = m[1].split(/\s+/);
        if (cls.includes("absolute") && !cls.includes("z-10")) offenders.push(f);
      }
    }
    expect(offenders).toEqual([]);
  });
});
