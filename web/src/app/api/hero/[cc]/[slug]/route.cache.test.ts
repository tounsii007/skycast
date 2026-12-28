/**
 * EINE VORLAEUFIGE ANTWORT WIRD NICHT ZWISCHENGESPEICHERT.
 *
 * Mit dem langen Cache-Kopf lag "noch kein Bild" bis zu einer Stunde (stale-while-revalidate)
 * im Browser und in jedem Zwischenspeicher, waehrend das Foto laengst gefunden war — gemessen
 * am 21.09.2026 an Rabat: 54 s nach dem Oeffnen der Uebersicht antwortete die Route mit
 * `photo`, die Seite zeigte weiter den Verlauf.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const antwort = vi.hoisted(() => ({ wert: {} as Record<string, unknown>, resolver: vi.fn() }));
vi.mock("@/lib/images/resolver", () => ({ resolveLocationHero: antwort.resolver }));
vi.mock("@/lib/api-stats", () => ({ withApiCounter: (_a: string, _b: string, f: unknown) => f }));

import { GET } from "./route";

async function frage() {
  const res = await (GET as unknown as (r: Request, c: unknown) => Promise<Response>)(
    // Ein Browser: ohne User-Agent gilt die Anfrage als Automat (lookup-gate.ts).
    new Request("http://localhost/api/hero/ma/rabat?lat=34.02&lon=-6.84&name=Rabat&country=Marokko", {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36" },
    }),
    { params: Promise.resolve({ cc: "ma", slug: "rabat" }) },
  );
  return res.headers.get("cache-control") ?? "";
}

describe("Cache-Kopf der Hero-Route", () => {
  beforeEach(() => {
    antwort.wert = {};
    antwort.resolver.mockReset().mockImplementation(async () => antwort.wert);
  });

  it("„laeuft noch“: no-store", async () => {
    antwort.wert = { type: "weather-fallback", pending: true };
    expect(await frage()).toBe("no-store");
  });

  it("ein Foto darf liegen bleiben", async () => {
    antwort.wert = { type: "photo", src: "/api/photo/ma/rabat?w=1280" };
    expect(await frage()).toContain("max-age");
  });

  it("does not resolve a photo for a malformed place or an out-of-range location", async () => {
    const request = new Request("https://weathervio.example/api/hero/ma/rabat?lat=91&lon=0");
    const invalidPlace = await GET(request, { params: Promise.resolve({ cc: "ma", slug: "rabat%" }) });
    const invalidLocation = await GET(request, { params: Promise.resolve({ cc: "ma", slug: "rabat" }) });
    expect(invalidPlace.status).toBe(400);
    expect(await invalidLocation.json()).toEqual({ type: "weather-fallback" });
    expect(antwort.resolver).not.toHaveBeenCalled();
  });

  it("die Absage an einen Crawler (kleiner Ort) liegt NICHT im Zwischenspeicher", async () => {
    // Sonst bekaeme ein Mensch fuenf Minuten lang die Bot-Antwort, obwohl er suchen lassen duerfte.
    antwort.wert = { type: "weather-fallback" };
    const res = await (GET as unknown as (r: Request, c: unknown) => Promise<Response>)(
      new Request("http://localhost/api/hero/xx/dorf?lat=1&lon=1&pop=800", { headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" } }),
      { params: Promise.resolve({ cc: "xx", slug: "dorf" }) },
    );
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("ein endgueltiges „gibt keins“ darf ebenfalls liegen bleiben", async () => {
    antwort.wert = { type: "weather-fallback" };
    expect(await frage()).toContain("max-age");
  });
});
