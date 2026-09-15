import { describe, expect, it } from "vitest";
import { GET } from "./route";
import { BEACH_NAMES } from "@/lib/seo/beach-names-l10n";
import { SKI_RESORT_NAMES } from "@/lib/seo/ski-names-l10n";

// /api/hubs/nearby feeds the "near you" block on the beach, ski and summit hubs. It returned the
// English name and left the naming to the browser, which asked only the CITY table — so on
// /ar/beach-weather a visitor in Hesse read "Wangerooge · Katwijk · Noordwijk" (probe of
// 15.09.2026), although all three have an Arabic row in beach-names-l10n. The route now names
// every item in the requested language, from the tables the target pages use for their own H1.

type Item = { slug: string; name: string; countryCode: string; km: number; elevationM?: number };
const LATIN = /[A-Za-z]/;
const MARBURG = "lat=50.81&lon=8.77";

async function items(query: string): Promise<Item[]> {
  const res = await GET(new Request(`http://test/api/hubs/nearby?${query}`));
  expect(res.status).toBe(200);
  return ((await res.json()) as { items: Item[] }).items;
}

describe("GET /api/hubs/nearby — names in the page's language", () => {
  it("names beaches from the beach table (the /ar/beach-weather case)", async () => {
    const got = await items(`kind=beach&${MARBURG}&n=8&lang=ar`);
    expect(got.length).toBeGreaterThan(0);
    for (const it of got) expect(it.name, it.slug).toBe(BEACH_NAMES[it.slug]?.ar);
  });

  it("names ski resorts from the ski table", async () => {
    const got = await items(`kind=ski&${MARBURG}&n=8&lang=fa`);
    expect(got.length).toBeGreaterThan(0);
    for (const it of got) expect(it.name, it.slug).toBe(SKI_RESORT_NAMES[it.slug]?.fa);
  });

  it("names summits on the server as well", async () => {
    const got = await items("kind=summit&lat=27.99&lon=86.93&n=5&lang=ar");
    expect(got.length).toBeGreaterThan(0);
    for (const it of got) expect(LATIN.test(it.name), `${it.slug} = ${it.name}`).toBe(false);
  });

  it("keeps the English names without a language, and for a language it does not know", async () => {
    const en = await items(`kind=beach&${MARBURG}&n=4`);
    expect(await items(`kind=beach&${MARBURG}&n=4&lang=xx`)).toEqual(en);
    for (const it of en) expect(LATIN.test(it.name), it.name).toBe(true);
  });
});
