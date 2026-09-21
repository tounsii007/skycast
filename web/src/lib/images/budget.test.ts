import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { ImageRequest } from "./types";

/**
 * DAS BUDGET MUSS ANFRAGEN ZAEHLEN, NICHT ORTE.
 *
 * Der Zaehler heisst "Anfragen je Stunde" und war es eine Zeit lang nicht: der Resolver nahm
 * EINE Einheit je Ort, und der Anbieter stellte danach bis zu fuenf Abrufe (zwei Suchbegriffe,
 * drei Radien). Bei einem Budget von 60 gegen ein Kontingent von 200 je Stunde ist das der
 * Unterschied zwischen 60 und 300 Anfragen — also zwischen "haelt" und "429 fuer alles, auch
 * fuer die Orte, die noch gar kein Bild haben".
 *
 * Der Fehler ist von aussen unsichtbar (die Seite rendert ihren Wetter-Rueckfall und sagt
 * nichts), deshalb steht er hier als Test und nicht als Kommentar.
 */

// Der gemeinsame Speicher, durch den Budget und Rueckzug laufen. Als Karte im Test, damit
// weder Redis noch der prozesslokale Rueckfall das Ergebnis faerbt.
const kv = new Map<string, unknown>();
vi.mock("@/lib/server/kv-cache", () => ({
  cacheGet: async (key: string) => kv.get(key),
  cacheSet: async (key: string, value: unknown) => {
    kv.set(key, value);
  },
}));

/** Das Budget wird beim Laden des Moduls aus der Umgebung gelesen — also je Test neu laden. */
async function loadBudget(limit: number) {
  vi.resetModules();
  kv.clear();
  process.env.IMAGE_LOOKUP_HOURLY_BUDGET = String(limit);
  process.env.IMAGE_LOOKUP_HOURLY_BUDGET_WIKIMEDIA = String(limit);
  const mod = await import("./budget");
  mod.__clearLocalBudget();
  return mod;
}

const REQ: ImageRequest = {
  placeKey: "de:marburg",
  name: "Marburg",
  country: "Germany",
  countryCode: "DE",
  lat: 50.8,
  lon: 8.77,
};

describe("takeBudget", () => {
  const env = process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
  afterEach(() => {
    if (env === undefined) delete process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
    else process.env.IMAGE_LOOKUP_HOURLY_BUDGET = env;
  });

  it("gibt genau so viele Einheiten aus, wie das Budget nennt", async () => {
    const { takeBudget } = await loadBudget(3);
    expect(await takeBudget("pexels")).toBe(true);
    expect(await takeBudget("pexels")).toBe(true);
    expect(await takeBudget("pexels")).toBe(true);
    expect(await takeBudget("pexels")).toBe(false);
  });

  it("zaehlt je Anbieter getrennt", async () => {
    const { takeBudget } = await loadBudget(1);
    expect(await takeBudget("pexels")).toBe(true);
    expect(await takeBudget("pexels")).toBe(false);
    expect(await takeBudget("wikimedia"), "Commons hat sein eigenes Kontingent").toBe(true);
  });

  it("gibt nach einem 429 gar nichts mehr aus", async () => {
    const { takeBudget, noteFailure, inBackoff } = await loadBudget(50);
    await noteFailure("pexels", 429);
    expect(await inBackoff("pexels")).toBe(true);
    expect(await takeBudget("pexels")).toBe(false);
  });
});

describe("der Anbieter haelt sich an das Budget, nicht an die Zahl der Orte", () => {
  const env = process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
    if (env === undefined) delete process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
    else process.env.IMAGE_LOOKUP_HOURLY_BUDGET = env;
  });

  beforeEach(() => {
    // Immer eine LEERE, gueltige Antwort: so laeuft die Suche ihre Wege bis zum Ende ab und
    // hoert nicht vorzeitig auf, weil sie etwas Brauchbares gefunden hat. Nur das Budget
    // kann sie dann noch bremsen — genau das soll hier gemessen werden.
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ query: { pages: [] } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    ) as typeof fetch;
  });

  it("Commons stellt hoechstens so viele Abrufe, wie das Budget hergibt", async () => {
    await loadBudget(2);
    const { WikimediaProvider } = await import("./wikimedia");
    await WikimediaProvider.search(REQ);
    // Ohne Budgetgrenze waeren es fuenf: zwei Suchbegriffe und drei Radien.
    expect((globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls).toHaveLength(2);
  });

  it("DAS LEITBILD wird vor jeder Suche gefragt — und spart sie, wenn es traegt", async () => {
    await loadBudget(10);
    // Erste Antwort: die Enzyklopaedie nennt Artikel, Bild und Koordinaten.
    // Zweite: Commons liefert die Angaben zu genau dieser Datei.
    const antworten = [
      {
        query: {
          pages: [
            { title: "Marburg", pageimage: "Marburg_Schloss.jpg", coordinates: [{ lat: 50.81, lon: 8.77 }] },
          ],
        },
      },
      {
        query: {
          pages: [
            {
              title: "File:Marburg_Schloss.jpg",
              imageinfo: [
                {
                  url: "https://upload.wikimedia.org/x/Marburg_Schloss.jpg",
                  descriptionurl: "https://commons.wikimedia.org/wiki/File:Marburg_Schloss.jpg",
                  width: 2020,
                  height: 1203,
                  extmetadata: { Artist: { value: "Jemand" }, Categories: { value: "Marburger Schloss" } },
                },
              ],
            },
          ],
        },
      },
    ];
    let i = 0;
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (u: unknown) => {
      urls.push(String(u));
      const body = antworten[Math.min(i++, antworten.length - 1)];
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;

    const { WikimediaProvider } = await import("./wikimedia");
    const cands = await WikimediaProvider.search(REQ);

    expect(urls[0], "zuerst die Enzyklopaedie").toContain("en.wikipedia.org");
    expect(urls[1], "dann die Datei selbst").toContain("File%3AMarburg_Schloss.jpg");
    expect(urls, "traegt das Leitbild, wird gar nicht gesucht").toHaveLength(2);
    expect(cands[0]?.providerImageId).toBe("Marburg_Schloss.jpg");
    expect(cands[0]?.distanceM, "die Enzyklopaedie bindet staerker als GPS").toBe(0);
  });

  it("heisst der Ort wie sein Land, wird auch „<Ort> City“ gefragt", async () => {
    // "Luxembourg" ist das LAND; die Stadt steht unter "Luxembourg City" (ebenso Djibouti,
    // Kuwait, Panama). Ohne den dritten Titel bekam Luxemburg ein Haus in Differdange.
    await loadBudget(10);
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (u: unknown) => {
      urls.push(String(u));
      return new Response(JSON.stringify({ query: { pages: [] } }), { status: 200, headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;
    const { WikimediaProvider } = await import("./wikimedia");
    await WikimediaProvider.search({ ...REQ, placeKey: "lu:luxembourg", name: "Luxembourg", country: "Luxembourg", countryCode: "LU", lat: 49.61, lon: 6.13 });
    expect(decodeURIComponent(urls[0]).replace(/\+/g, " ")).toContain("Luxembourg City");

    // Und NUR dann: "Marburg City" gibt es nicht und wird nicht gefragt.
    urls.length = 0;
    await WikimediaProvider.search(REQ);
    expect(decodeURIComponent(urls[0]).replace(/\+/g, " ")).not.toContain("Marburg City");
  });

  it("ein Artikel WEIT WEG liefert kein Leitbild", async () => {
    await loadBudget(10);
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (u: unknown) => {
      urls.push(String(u));
      // Der Artikel "Marburg" liegt hier in Australien — also nicht unser Ort.
      const body = String(u).includes("wikipedia")
        ? { query: { pages: [{ title: "Marburg", pageimage: "Anderswo.jpg", coordinates: [{ lat: -33, lon: 151 }] }] } }
        : { query: { pages: [] } };
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;

    const { WikimediaProvider } = await import("./wikimedia");
    await WikimediaProvider.search(REQ);
    expect(urls[0]).toContain("en.wikipedia.org");
    expect(urls.slice(1).every((u) => u.includes("commons.wikimedia.org")), "danach die gewohnte Suche").toBe(true);
    expect(urls.some((u) => u.includes("File%3AAnderswo")), "die Datei wird nie geholt").toBe(false);
  });

  it("Commons fragt den TEXT zuerst und die Koordinaten danach", async () => {
    await loadBudget(10);
    const { WikimediaProvider } = await import("./wikimedia");
    await WikimediaProvider.search(REQ);
    const urls = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls.map((c) => String(c[0]));
    // Sechs: das Leitbild zuerst (es findet hier nichts), dann zwei Suchbegriffe, dann drei Radien.
    expect(urls).toHaveLength(6);
    expect(urls[0]).toContain("en.wikipedia.org");
    expect(urls.slice(1, 3).every((u) => u.includes("generator=search"))).toBe(true);
    expect(urls.slice(3).every((u) => u.includes("generator=geosearch"))).toBe(true);
    // Der Ortsname steht in der Textsuche — sonst sucht sie nach etwas anderem als dem Ort.
    expect(urls[1]).toContain("Marburg");
  });

  it("Commons hoert nach einem 429 sofort auf", async () => {
    await loadBudget(10);
    globalThis.fetch = vi.fn(async () => new Response("", { status: 429 })) as typeof fetch;
    const { WikimediaProvider } = await import("./wikimedia");
    await WikimediaProvider.search(REQ);
    expect((globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls).toHaveLength(1);
  });
});
