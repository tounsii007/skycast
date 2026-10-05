import { describe, it, expect, beforeEach } from "vitest";
import { withLastGood, pointLastGoodKey, hasLastGood, lastGoodFlags, lastGoodJson, LAST_GOOD_TTL_S } from "./last-good";
import { __clearKvMem, cacheSet } from "@/lib/server/kv-cache";

// Live measurements that motivated this: 79 of 80 /air-quality URLs noindex within minutes of 4 of
// 12; 31 of 340 /weather URLs; 11 of 80 /solar-weather URLs — every one an upstream blip written
// into the ISR entry as `noindex` for the whole window.
const complete = (v: unknown) => !!v && typeof v === "object" && "ok" in (v as Record<string, unknown>);

describe("withLastGood", () => {
  beforeEach(() => __clearKvMem());

  it("keys a coordinate to three decimals, per data family", () => {
    expect(pointLastGoodKey("solar", 52.52, 13.405)).toBe("solar:v1:52.520,13.405");
    expect(pointLastGoodKey("solar", 52.52004, 13.40496)).toBe("solar:v1:52.520,13.405");
    expect(pointLastGoodKey("uv", 52.52, 13.405)).not.toBe(pointLastGoodKey("solar", 52.52, 13.405));
  });

  it("serves the last complete reading when the fetch throws", async () => {
    const good = { ok: 1 };
    expect(await withLastGood("solar", 1, 2, async () => good, complete)).toBe(good);
    const stale = await withLastGood("solar", 1, 2, async () => { throw new Error("429"); }, complete);
    expect(stale).toEqual(good);
  });

  it("returns null when nothing was ever cached — the permanent no-coverage case", async () => {
    expect(await withLastGood("solar", 9, 9, async () => { throw new Error("429"); }, complete)).toBeNull();
  });

  it("never caches an incomplete reading, so a gate cannot be fed a bad answer forever", async () => {
    expect(await withLastGood("uv", 3, 4, async () => ({ partial: true }), complete)).toEqual({ partial: true });
    expect(await withLastGood("uv", 3, 4, async () => { throw new Error("429"); }, complete)).toBeNull();
  });

  it("keeps families apart: a solar blip does not serve the UV reading", async () => {
    await withLastGood("uv", 5, 6, async () => ({ ok: "uv" }), complete);
    expect(await withLastGood("solar", 5, 6, async () => { throw new Error("429"); }, complete)).toBeNull();
  });
});

/**
 * `lastGoodFlags` ist `hasLastGood` fuer viele Schluessel in einem Rundgang (Begruendung dort und
 * an `cacheGetMany`). Der einzige Weg, den Umbau still falsch zu machen, ist das `lg:`-Praefix —
 * also wird genau das gegen die Einzelfrage gehalten, und zwar in BEIDEN Antworten.
 */
describe("lastGoodFlags", () => {
  beforeEach(() => __clearKvMem());

  it("antwortet je Schluessel dasselbe wie hasLastGood", async () => {
    const good = (rows: number[]) => rows.length >= 2;
    await lastGoodJson("news-rank:da", 60, async () => [1, 2, 3], good);
    expect(await hasLastGood("news-rank:da"), "Voraussetzung: der Zeiger steht").toBe(true);
    expect(await hasLastGood("news-rank:fehlt")).toBe(false);

    expect(await lastGoodFlags(["news-rank:da", "news-rank:fehlt"])).toEqual([true, false]);
  });

  it("haelt die Reihenfolge der Schluessel — die Sitemap filtert nach dem Index", async () => {
    await lastGoodJson("k2", 60, async () => "v", () => true);
    expect(await lastGoodFlags(["k1", "k2", "k3"])).toEqual([false, true, false]);
  });

  it("findet NICHT den frischen Eintrag, nur den last-good-Zeiger", async () => {
    // Der Unterschied ist der ganze Sinn des Tores: ein frischer Wert allein sagt nichts darueber,
    // ob die Seite indexierbar BLEIBT, wenn die Quelle wegbricht.
    await cacheSet("news-rank:nurfrisch", { at: "x", value: [1, 2] }, 60);
    expect(await lastGoodFlags(["news-rank:nurfrisch"])).toEqual([false]);
  });
});
