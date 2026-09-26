/**
 * Jedes Asset mit Jahresfrist muss seine Regel in next.config.ts haben — und jede Regel
 * muss eine Datei treffen, die es gibt.
 *
 * Der Fehler, den diese Probe festhaelt, ist unsichtbar: Next liefert alles aus /public mit
 * `Cache-Control: public, max-age=0`. Die Seite funktioniert, die Datei kommt an, nur
 * validiert der Browser sie bei jedem Besuch neu. Am 25.09.2026 im Zugriffslog gemessen:
 * /pwa-icon.svg 21.923 Abrufe an einem Tag, davon 439 als 304 — der Rest voll uebertragen.
 * Fuer die Flaggen war es derselbe Befund (die leeren Platzhalter im /countries-Raster).
 *
 * Zwei Richtungen, beide noetig:
 *   1. Die Datei ist da, aber die Regel fehlt -> still max-age=0.
 *   2. Die Regel ist da, aber die Datei heisst anders -> die Regel greift nie, und weil ein
 *      `immutable` mit Jahresfrist ausgeliefert wird, sobald der Name doch wieder passt,
 *      faellt der Tippfehler erst Monate spaeter auf.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import nextConfig from "../../../next.config";

const IMMUTABLE = "public, max-age=31536000, immutable";

/** Dateien in /public, die per Jahresfrist gecacht werden MUESSEN. */
const PINNED = ["/pwa-icon.svg", "/icon-maskable.svg"];

async function headerRules() {
  const h = nextConfig.headers;
  expect(typeof h, "next.config.ts hat keine headers()").toBe("function");
  return (await h!()) as Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
}

describe("Cache-Control fuer unveraenderliche Assets", () => {
  it("jede gepinnte Datei hat eine woertliche immutable-Regel", async () => {
    const rules = await headerRules();
    for (const path of PINNED) {
      const rule = rules.find((r) => r.source === path);
      expect(rule, `keine Regel mit source === "${path}" in next.config.ts`).toBeTruthy();
      const cc = rule!.headers.find((x) => x.key.toLowerCase() === "cache-control");
      expect(cc?.value, `${path} traegt kein ${IMMUTABLE}`).toBe(IMMUTABLE);
    }
  });

  it("jede gepinnte Datei liegt wirklich in /public", () => {
    for (const path of PINNED) {
      const file = join(process.cwd(), "public", path.replace(/^\//, ""));
      expect(existsSync(file), `${path} steht in der Liste, fehlt aber unter public/`).toBe(true);
    }
  });

  it("keine immutable-Regel zeigt auf eine Datei, die es nicht gibt", async () => {
    const rules = await headerRules();
    const immutableRules = rules.filter((r) =>
      r.headers.some((x) => x.key.toLowerCase() === "cache-control" && x.value === IMMUTABLE)
    );
    expect(immutableRules.length).toBeGreaterThanOrEqual(PINNED.length);
    for (const r of immutableRules) {
      // Muster mit Parameter (z. B. /flags/:path*) lassen sich hier nicht aufloesen; nur die
      // woertlichen Pfade sind pruefbar - und genau die sind die fehleranfaelligen.
      if (r.source.includes(":") || r.source.includes("*")) continue;
      const file = join(process.cwd(), "public", r.source.replace(/^\//, ""));
      expect(existsSync(file), `immutable-Regel fuer ${r.source}, aber public${r.source} fehlt`).toBe(true);
    }
  });

  it("die gepinnten Icons sind genau die, die der Service Worker precacht", () => {
    // Haelt die Begruendung an ihrer Quelle: kommt ein Icon in die PRECACHE-Liste, soll es
    // auch eine Cache-Regel bekommen (und umgekehrt auffallen, wenn eines verschwindet).
    const sw = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");
    const line = sw.match(/PRECACHE_URLS\s*=\s*\[([^\]]*)\]/);
    expect(line, "PRECACHE_URLS nicht in public/sw.js gefunden").toBeTruthy();
    const urls = [...line![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    // "/" ist die Huelle selbst und wird bewusst NICHT mit Jahresfrist gecacht.
    expect(urls.filter((u) => u !== "/").sort()).toEqual([...PINNED].sort());
  });
});
