// WAECHTER: nach einem Deploy sieht ein wiederkehrender Besucher den neuen Build.
//
// Befund vom 19.09.2026: weathervio.com lieferte durchgehend v1.27.2 aus, waehrend der Server
// v1.28.8 hielt. Erst `navigator.serviceWorker.getRegistrations()` + `unregister()` von Hand
// brachte die aktuelle Fassung. Betroffen war damit JEDER wiederkehrende Besucher — also die
// Haelfte, auf die es ankommt.
//
// `skipWaiting()` und `clients.claim()` standen dabei die ganze Zeit im Worker. Sie waren nicht
// die Ursache, und ein Test, der nur sie prueft, haette gruen gemeldet. Die Ursachen waren:
//
//   1. Ein FESTER Cache-Name ("v4"). Ein Deploy aendert ihn nicht, also loeschte `activate`
//      nichts — es loescht ja nur, was anders heisst als der aktuelle Name.
//   2. Ein blankes `fetch(request)` fuer Navigationen. Der Browser darf das aus SEINEM
//      HTTP-Cache beantworten; „network-first" war dann nur der Name der Funktion.
//
// Der Test haelt beide fest, und zwar am Quelltext des Workers: er laeuft in keiner Umgebung,
// die einen ServiceWorker stellt, und die Datei ist absichtlich kein Modul.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SW = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");
const REG = readFileSync(join(process.cwd(), "src", "components", "shell", "ServiceWorker.tsx"), "utf8");

describe("Service Worker — Frische nach einem Deploy", () => {
  it("benennt seine Caches nach der App-Version, nicht nach einer Konstante", () => {
    // Die Version kommt aus der Registrierungs-URL; ohne sie waeren alle Deploys derselbe Cache.
    expect(SW).toMatch(/searchParams\.get\("v"\)/);
    expect(SW).toMatch(/PRECACHE = `weathervio-precache-\$\{VERSION\}`/);
    expect(SW).toMatch(/RUNTIME = `weathervio-runtime-\$\{VERSION\}`/);
    // Und die Registrierung schickt sie wirklich mit.
    expect(REG, "die Registrierung traegt keine Version").toMatch(/\/sw\.js\?v=\$\{encodeURIComponent\(APP_VERSION\)\}/);
  });

  it("wirft beim Aktivieren alles weg, was nicht zu diesem Build gehoert", () => {
    const activate = SW.slice(SW.indexOf('addEventListener("activate"'));
    expect(activate).toMatch(/caches\.keys\(\)/);
    expect(activate).toMatch(/k !== PRECACHE && k !== RUNTIME/);
    expect(activate).toMatch(/caches\.delete\(k\)/);
    expect(activate, "uebernimmt die offenen Tabs nicht").toMatch(/clients\.claim\(\)/);
  });

  it("wartet nicht auf das Schliessen des letzten Tabs", () => {
    const install = SW.slice(SW.indexOf('addEventListener("install"'), SW.indexOf('addEventListener("activate"'));
    expect(install).toMatch(/skipWaiting\(\)/);
  });

  it("holt Dokumente wirklich aus dem Netz, nicht aus dem Browser-Cache", () => {
    const nav = SW.slice(SW.indexOf("async function navigationHandler"), SW.indexOf('addEventListener("fetch"'));
    expect(nav, "blankes fetch — der Browser darf das aus seinem Cache beantworten").toMatch(
      /fetch\(request, \{ cache: "reload" \}\)/,
    );
    // Gegenprobe: kein blankes fetch(request) mehr in diesem Zweig.
    expect(nav).not.toMatch(/fetch\(request\)(?!, )/);
  });

  it("liefert HTML nie cache-first", () => {
    const fetchH = SW.slice(SW.indexOf('addEventListener("fetch"'));
    // Die Navigation geht in den network-first-Zweig, BEVOR irgendein cacheFirst drankommt.
    const navAt = fetchH.indexOf('request.mode === "navigate"');
    const cacheFirstAt = fetchH.indexOf("cacheFirst(");
    expect(navAt, "der Navigationszweig fehlt").toBeGreaterThan(-1);
    expect(navAt, "cache-first steht vor dem Navigationszweig").toBeLessThan(cacheFirstAt);
    // cache-first bleibt den gehashten Bauartefakten und den Flaggen vorbehalten.
    for (const m of fetchH.matchAll(/if \(url\.pathname\.startsWith\("([^"]+)"\)\) \{\s*event\.respondWith\(cacheFirst/g)) {
      expect(["/_next/static/", "/flags/"], `cache-first fuer ${m[1]}`).toContain(m[1]);
    }
  });

  it("legt ein Dokument unter seiner EIGENEN Adresse ab", () => {
    const nav = SW.slice(SW.indexOf("async function navigationHandler"), SW.indexOf('addEventListener("fetch"'));
    expect(nav).toMatch(/cache\.put\(request, response\.clone\(\)\)/);
    // "/" wird nur noch gewaermt, wenn die Anfrage WIRKLICH "/" war — vorher ueberschrieb
    // jede besuchte Seite die Huelle, und ein kalter Offline-Start zeigte irgendeine Ortsseite.
    expect(nav).toMatch(/path === "\/"/);
  });

  it("fasst die Datenschicht weiterhin nicht an", () => {
    expect(SW).toMatch(/url\.pathname\.startsWith\("\/api\/"\)\) return/);
  });
});
