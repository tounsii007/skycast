import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// ── Wächter für die `geo`-Blöcke in deploy/nginx.conf ───────────────────────────────────────────
//
// WOZU. Am 27.09.2026 meldete nginx beim Laden der Produktionskonfiguration:
//
//   nginx: [warn] duplicate network "34.100.182.96/28", value: "1", old value: "1"
//
// Das Netz stand ZWEIMAL in `geo $google_verified` — einmal aus `include runtime/google-nets*.map`
// (Googles 1.085 veröffentlichte Präfixe, wöchentlich nachgezogen) und einmal von Hand in der
// Rückfallebene darunter, wortgleich abgeschrieben. In der Wirkung folgenlos, beide Seiten sagen 1.
// Teuer ist die Dauerhaftigkeit: die Zeile stand bei JEDEM Start und jedem Reload im Log und deckt
// dort die nächste echte Warnung zu.
//
// Die Meldung kommt NUR auf dem VPS, weil die erzeugte Liste dort liegt — ein `nginx -t` ohne
// gemountetes runtime/ (so testet das Deploy-Skript) ist still. Deswegen steht der Fall hier als
// Test und nicht als Hoffnung auf den nächsten Blick ins Log.
//
// ZWEI REGELN, und die zweite ist die eigentliche:
//
//  1. Kein `geo`-Block definiert dasselbe Netz zweimal. Fängt die Dubletten, die in DIESER Datei
//     sichtbar sind (28 Bing-Präfixe, 79 Scanner-Netze, 29 Sperrnetze von Hand gepflegt).
//  2. Die Rückfallebene in `geo $google_verified` besteht nur aus Sammelbereichen. Das ist die
//     Regel, die 1. nicht sehen kann: die zweite Hälfte der Dublette steht in einer Datei, die
//     dieser Test nicht hat. Google veröffentlicht kleine Präfixe (/24 bis /32) — ein von Hand
//     eingetragenes /28 ist deshalb mit hoher Wahrscheinlichkeit abgeschrieben und kollidiert,
//     während die tragenden Sammelbereiche (/15 bis /20) so nie veröffentlicht werden.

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
    expect(names).toContain("$google_verified");
    expect(names).toContain("$bingbot_net");
    // Ein Wächter, der die Datei nicht mehr versteht, wäre grün und wertlos — deshalb eine
    // Untergrenze an Netzen statt nur „Block gefunden".
    const total = BLOCKS.reduce((n, b) => n + b.entries.length, 0);
    expect(total, `nur ${total} Netze in ${BLOCKS.length} geo-Blöcken gefunden`).toBeGreaterThan(150);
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

  it("die Rückfallebene in geo $google_verified besteht nur aus Sammelbereichen", () => {
    const google = BLOCKS.find((b) => b.name === "$google_verified");
    expect(google, "geo $google_verified fehlt in nginx.conf").toBeDefined();
    // Die Rückfallebene ist nur sinnvoll, solange die erzeugte Liste daneben steht.
    expect(google!.includes.join(" ")).toContain("google-nets");

    // Googles Listen führen /24 und kleiner bei IPv4 und /32 und kleiner bei IPv6; alles, was hier
    // von Hand steht, muss GRÖBER sein als das Gröbste davon, sonst ist es abgeschrieben.
    const MAX_V4 = 20;
    const MAX_V6 = 32;
    const tooSpecific = google!.entries.filter((e) => {
      const bits = Number(e.net.split("/")[1]);
      return e.net.includes(":") ? bits > MAX_V6 : bits > MAX_V4;
    });
    expect(
      tooSpecific.map((e) => `Zeile ${e.line}: ${e.net}`),
      "diese Einträge sind kein Sammelbereich — steht eines davon so in Googles Listen, " +
        "definiert der Block es zweimal und nginx warnt bei jedem Reload",
    ).toEqual([]);
  });
});
