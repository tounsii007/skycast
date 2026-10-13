import { describe, it, expect } from "vitest";
import { spreadPool, pickRandomPool, oneCountryEach, AIR_LINK_POOL, POLLEN_CC } from "./air-city-pool";
import { AIR_WORLD_POOL } from "./air-world-pool";
import { SUGGEST_CC } from "./seo/suggest-scope";
import { BEACHES, CITIES } from "@/lib/travel-data";
import type { Destination } from "./travel-data";

const dest = (name: string, cc: string): Destination => ({ name, countryCode: cc } as unknown as Destination);
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const noDupes = <T>(a: T[]) => new Set(a).size === a.length;

describe("spreadPool — deterministic even spread", () => {
  it("returns min(n, len) items", () => {
    expect(spreadPool(nums(100), 10)).toHaveLength(10);
    expect(spreadPool(nums(5), 10)).toHaveLength(5); // capped at len
    expect(spreadPool(nums(0), 10)).toHaveLength(0);
  });
  it("is stable + evenly spaced (first element always included, indices non-decreasing)", () => {
    const out = spreadPool(nums(100), 5) as number[];
    expect(out[0]).toBe(0);
    for (let i = 1; i < out.length; i++) expect(out[i]).toBeGreaterThan(out[i - 1]);
  });
  it("returns the whole array in order when n === len", () => {
    expect(spreadPool(nums(6), 6)).toEqual(nums(6));
  });
  it("never repeats an element, even when n > len (asking for more than exists)", () => {
    // Weakness guard: floor(i*len/n) with n>len collapses several i to the same index,
    // returning duplicates of the first element instead of the distinct pool.
    const out = spreadPool(nums(3), 10);
    expect(noDupes(out)).toBe(true);
    expect(out.slice().sort((a, b) => a - b)).toEqual([0, 1, 2]);
  });
  it("handles degenerate n (0, negative) without throwing", () => {
    expect(spreadPool(nums(5), 0)).toEqual([]);
    expect(spreadPool(nums(5), -3)).toEqual([]);
  });

  it("FUZZ: for random arr/n, result is min(n,len), a subset, no duplicates, order-preserving", () => {
    for (let t = 0; t < 300; t++) {
      const len = Math.floor(Math.random() * 40);
      const n = Math.floor(Math.random() * 50);
      const arr = nums(len);
      const out = spreadPool(arr, n) as number[];
      expect(out.length).toBe(Math.min(n < 0 ? 0 : n, len));
      expect(out.every((x) => arr.includes(x))).toBe(true);
      expect(noDupes(out)).toBe(true);
      for (let i = 1; i < out.length; i++) expect(out[i]).toBeGreaterThanOrEqual(out[i - 1]);
    }
  });
});

describe("pickRandomPool — Fisher–Yates sample", () => {
  it("returns min(n,len) distinct elements, all from the source", () => {
    const arr = nums(20);
    for (let t = 0; t < 50; t++) {
      const out = pickRandomPool(arr, 5);
      expect(out).toHaveLength(5);
      expect(noDupes(out)).toBe(true);
      expect(out.every((x) => arr.includes(x))).toBe(true);
    }
  });
  it("returns the whole (shuffled) array when n >= len, without loss or duplication", () => {
    const out = pickRandomPool(nums(8), 100);
    expect(out).toHaveLength(8);
    expect(out.slice().sort((a, b) => a - b)).toEqual(nums(8));
  });
});

describe("oneCountryEach — one destination per country", () => {
  const pool = [dest("Paris", "FR"), dest("Lyon", "FR"), dest("Berlin", "DE"), dest("Rome", "IT"), dest("Milan", "IT")];
  it("keeps only the first destination of each country, capped at n", () => {
    expect(oneCountryEach(pool, 10).map((d) => d.name)).toEqual(["Paris", "Berlin", "Rome"]);
    expect(oneCountryEach(pool, 2).map((d) => d.name)).toEqual(["Paris", "Berlin"]);
  });
  it("excludes a given country code entirely", () => {
    expect(oneCountryEach(pool, 10, "FR").map((d) => d.name)).toEqual(["Berlin", "Rome"]);
  });
});

describe("AIR_WORLD_POOL", () => {
  it("is de-duplicated by country+name and non-trivial", () => {
    expect(AIR_WORLD_POOL.length).toBeGreaterThan(20);
    const keys = AIR_WORLD_POOL.map((d) => `${d.countryCode}:${d.name.toLowerCase()}`);
    expect(noDupes(keys)).toBe(true);
  });
});

// The "worldwide" strips link from AIR_LINK_POOL. It must stay a list of metropolises: when it
// was AIR_WORLD_POOL, ~2,400 beaches made nearly every link a noindex beach page.
describe("AIR_LINK_POOL", () => {
  it("links only the curated cities — no beach or island rows, no alias rows", () => {
    // By identity: a city that also has a beach row (Muscat) is fine, the beach row is not.
    const beachRows = new Set<object>(BEACHES);
    // 37 Ziele seit dem Zuschnitt auf SUGGEST_CC (Westeuropa, GB, USA, Kanada, Japan;
    // 26.09.2026). Die Schranke steht weiter da, nur tiefer: sie faengt den Fall ab, dass ein
    // Filter den Vorrat leer laeuft, nicht die Betreiberauswahl.
    expect(AIR_LINK_POOL.length).toBeGreaterThan(25);
    for (const d of AIR_LINK_POOL) {
      expect(CITIES).toContain(d);
      expect(beachRows.has(d), d.name).toBe(false);
      expect(d.name, "alias row").not.toContain("(");
    }
  });

  it("only links destinations the resolver can still find", () => {
    const resolvable = new Set(AIR_WORLD_POOL.map((d) => `${d.countryCode}:${d.name.toLowerCase()}`));
    for (const d of AIR_LINK_POOL) expect(resolvable.has(`${d.countryCode}:${d.name.toLowerCase()}`), d.name).toBe(true);
  });

  // Zehn statt zwoelf: der Zuschnitt auf SUGGEST_CC laesst von den CAMS-Laendern noch PT, ES,
  // IT, FR, GB, IE, NL, BE, DE, AT und CH uebrig — elf. Die Pollen-Weltreihe zeigt eine Stadt
  // je Land, sie hat also weiter genug zu waehlen.
  it("still leaves the pollen strip ten European countries to pick from", () => {
    expect(new Set(AIR_LINK_POOL.filter((d) => POLLEN_CC.has(d.countryCode)).map((d) => d.countryCode)).size).toBeGreaterThanOrEqual(10);
  });

  // Der Betreiberzuschnitt selbst, als Probe: Westeuropa, GB, USA, Kanada, Japan — und
  // ausdruecklich keine chinesischen Ziele. Ohne diese Zeile faellt ein spaeterer Zusatz in
  // travel-data still in jede Weltreihe zurueck.
  it("draws only from the operator's suggestion scope — no Chinese destinations", () => {
    for (const d of AIR_LINK_POOL) expect(SUGGEST_CC.has(d.countryCode), `${d.name} (${d.countryCode})`).toBe(true);
    expect(AIR_LINK_POOL.some((d) => d.countryCode === "CN")).toBe(false);
    expect(AIR_LINK_POOL.some((d) => d.countryCode === "JP")).toBe(true);
  });
});
