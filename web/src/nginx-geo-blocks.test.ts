import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const CONF = readFileSync(join(__dirname, "..", "..", "deploy", "nginx.conf"), "utf8");

type GeoEntry = { net: string; line: number };
type GeoBlock = { name: string; entries: GeoEntry[]; includes: string[] };

/** Alle `geo $name { … }`-Blöcke der Datei, mit Zeilennummern für eine brauchbare Fehlermeldung. */
function geoBlocks(): GeoBlock[] {
  const lines = CONF.split("\n");
  const blocks: GeoBlock[] = [];
  let current: GeoBlock | null = null;
  let depth = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const code = raw.replace(/#.*$/, "");

    if (!current) {
      const open = /^\s*geo\s+(\$[A-Za-z_][A-Za-z0-9_]*)\s*\{/.exec(code);
      if (open) {
        current = { name: open[1], entries: [], includes: [] };
        depth = 1;
      }
      continue;
    }

    depth += (code.match(/\{/g) ?? []).length;
    depth -= (code.match(/\}/g) ?? []).length;
    if (depth <= 0) {
      blocks.push(current);
      current = null;
      continue;
    }

    const inc = /^\s*include\s+(\S+?);/.exec(code);
    if (inc) current.includes.push(inc[1]);

    const net = /^\s*([0-9a-fA-F:.]+\/[0-9]+)\s/.exec(code);
    if (net) current.entries.push({ net: net[1], line: i + 1 });
  }

  expect(current, "geo-Block ohne schließende Klammer").toBeNull();
  return blocks;
}

const BLOCKS = geoBlocks();

describe("geo-Blöcke in deploy/nginx.conf", () => {
  it("findet die Blöcke überhaupt (sonst prüfen die Tests unten nichts)", () => {
    const names = BLOCKS.map((b) => b.name);
    expect(names).toContain("$wv_net_google");
    expect(names).toContain("$wv_net_bing");
    // Ein Wächter, der die Datei nicht mehr versteht, wäre grün und wertlos — deshalb eine
    // Untergrenze an Netzen statt nur „Block gefunden".
    const total = BLOCKS.reduce((n, b) => n + b.entries.length, 0);
    expect(total, `nur ${total} Netze in ${BLOCKS.length} geo-Blöcken gefunden`).toBeGreaterThan(100);
  });

  it("kein geo-Block definiert dasselbe Netz zweimal", () => {
    const dupes: string[] = [];
    for (const b of BLOCKS) {
      const first = new Map<string, number>();
      for (const e of b.entries) {
        const seen = first.get(e.net);
        if (seen === undefined) first.set(e.net, e.line);
        else dupes.push(`geo ${b.name}: ${e.net} in Zeile ${e.line}, schon in Zeile ${seen}`);
      }
    }
    expect(dupes, `nginx warnt beim Laden über jede dieser Zeilen:\n${dupes.join("\n")}`).toEqual([]);
  });

  it("takes Google and Bing ranges only from their published feed", () => {
    for (const [name, feed] of [["$wv_net_google", "google-nets"], ["$wv_net_bing", "crawler-bing"]]) {
      const block = BLOCKS.find((entry) => entry.name === name);
      expect(block?.includes).toEqual([`/etc/nginx/runtime/${feed}*.map`]);
      expect(block?.entries).toEqual([]);
    }
  });
});
