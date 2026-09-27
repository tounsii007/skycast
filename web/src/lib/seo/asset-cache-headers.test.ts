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

/**
 * Dieselbe Jahresfrist, andere Herkunft: METADATEN-Routen. Sie liegen nicht in /public,
 * sondern in src/app, und Next haengt ihrer URL im <head> einen INHALTS-Hash an
 * (`/icon.svg?icon.<hash>.svg`, `/apple-icon?<hash>`). Am 27.09.2026 nachgemessen: ein
 * zusaetzliches Attribut in app/icon.svg schob den Hash von `icon.1b13a18ig7f50.svg` auf
 * `icon.0c37q_1onxoks.svg`. Genau dieser Wechsel traegt hier das `immutable` — dieselbe
 * Begruendung wie der neue Dateiname bei den /public-Assets.
 *
 * Ohne die Regel lieferte die Produktion `max-age=0, must-revalidate` OHNE ETag und ohne
 * Last-Modified: eine Revalidierung kann so nie 304 werden, der Rumpf ging jedes Mal
 * vollstaendig raus (/icon.svg 2.963 B, /apple-icon 29.745 B).
 */
const PINNED_METADATA = [
  { route: "/icon.svg", quelle: "src/app/icon.svg" },
  { route: "/apple-icon", quelle: "src/app/apple-icon.tsx" },
];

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
      const meta = PINNED_METADATA.find((m) => m.route === r.source);
      if (meta) {
        // Metadaten-Route: die Quelle liegt in src/app, nicht in public.
        expect(
          existsSync(join(process.cwd(), meta.quelle)),
          `immutable-Regel fuer ${r.source}, aber ${meta.quelle} fehlt`
        ).toBe(true);
        continue;
      }
      const file = join(process.cwd(), "public", r.source.replace(/^\//, ""));
      expect(existsSync(file), `immutable-Regel fuer ${r.source}, aber public${r.source} fehlt`).toBe(true);
    }
  });

  it("jede gepinnte Metadaten-Route hat ihre Regel und ihre Quelle", async () => {
    const rules = await headerRules();
    for (const { route, quelle } of PINNED_METADATA) {
      const rule = rules.find((r) => r.source === route);
      expect(rule, `keine Regel mit source === "${route}" in next.config.ts`).toBeTruthy();
      const cc = rule!.headers.find((x) => x.key.toLowerCase() === "cache-control");
      expect(cc?.value, `${route} traegt kein ${IMMUTABLE}`).toBe(IMMUTABLE);
      expect(existsSync(join(process.cwd(), quelle)), `${quelle} fehlt`).toBe(true);
    }
  });

  it("das Manifest bleibt kurzlebig — daran haengt die Jahresfrist der PWA-Icons", async () => {
    // Die Begruendung fuer `immutable` bei /pwa-icon.svg steht in next.config.ts und stuetzt
    // sich darauf, dass das Manifest - die einzige Stelle, die diese Datei nennt - bei jedem
    // Besuch neu geholt wird. Gaebe man ihm hier eine lange Frist, wuerde diese Begruendung
    // still falsch, ohne dass irgendeine Seite kaputtginge.
    const rules = await headerRules();
    const rule = rules.find((r) => r.source === "/manifest.webmanifest");
    if (!rule) return; // kein Eintrag = Nexts max-age=0, genau richtig
    const cc = rule.headers.find((x) => x.key.toLowerCase() === "cache-control");
    expect(cc?.value ?? "", "/manifest.webmanifest darf keine lange Frist bekommen").not.toMatch(
      /max-age=(?!0\b)\d{3,}/
    );
  });

  it("/favicon.ico liefert das Zeichen statt einer 404-Seite", async () => {
    // Gemessen an weathervio.com: der Pfad war eine 404-SEITE mit 15.279 B HTML, fuer eine
    // Anfrage, die ein 2.963-B-Zeichen wollte. Zwei Haelften, beide noetig - die Umschreibung
    // und ihre Kopfzeile. Ein 308 waere es NICHT: `headers()` gilt nachgemessen nicht fuer
    // Umleitungen, die Antwort kaeme ohne Cache-Control heraus.
    const rw = nextConfig.rewrites;
    expect(typeof rw, "next.config.ts hat keine rewrites()").toBe("function");
    const { afterFiles } = (await rw!()) as { afterFiles: Array<{ source: string; destination: string }> };
    const regel = afterFiles.find((r) => r.source === "/favicon.ico");
    expect(regel?.destination, "/favicon.ico wird nicht auf /icon.svg umgeschrieben").toBe("/icon.svg");

    const rules = await headerRules();
    const kopf = rules.find((r) => r.source === "/favicon.ico");
    const cc = kopf?.headers.find((x) => x.key.toLowerCase() === "cache-control");
    expect(cc?.value, "/favicon.ico ohne eigene Cache-Control-Regel").toBe("public, max-age=86400");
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
