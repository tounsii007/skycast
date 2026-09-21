/**
 * EINE VORLAEUFIGE ANTWORT WIRD NICHT ZWISCHENGESPEICHERT.
 *
 * Mit dem langen Cache-Kopf lag "noch kein Bild" bis zu einer Stunde (stale-while-revalidate)
 * im Browser und in jedem Zwischenspeicher, waehrend das Foto laengst gefunden war — gemessen
 * am 21.09.2026 an Rabat: 54 s nach dem Oeffnen der Uebersicht antwortete die Route mit
 * `photo`, die Seite zeigte weiter den Verlauf.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const antwort = vi.hoisted(() => ({ wert: {} as Record<string, unknown> }));
vi.mock("@/lib/images/resolver", () => ({ resolveLocationHero: async () => antwort.wert }));
vi.mock("@/lib/api-stats", () => ({ withApiCounter: (_a: string, _b: string, f: unknown) => f }));

import { GET } from "./route";

async function frage() {
  const res = await (GET as unknown as (r: Request, c: unknown) => Promise<Response>)(
    new Request("http://localhost/api/hero/ma/rabat?lat=34.02&lon=-6.84&name=Rabat&country=Marokko"),
    { params: Promise.resolve({ cc: "ma", slug: "rabat" }) },
  );
  return res.headers.get("cache-control") ?? "";
}

describe("Cache-Kopf der Hero-Route", () => {
  beforeEach(() => {
    antwort.wert = {};
  });

  it("„laeuft noch“: no-store", async () => {
    antwort.wert = { type: "weather-fallback", pending: true };
    expect(await frage()).toBe("no-store");
  });

  it("ein Foto darf liegen bleiben", async () => {
    antwort.wert = { type: "photo", src: "/api/photo/ma/rabat?w=1280" };
    expect(await frage()).toContain("max-age");
  });

  it("ein endgueltiges „gibt keins“ darf ebenfalls liegen bleiben", async () => {
    antwort.wert = { type: "weather-fallback" };
    expect(await frage()).toContain("max-age");
  });
});
