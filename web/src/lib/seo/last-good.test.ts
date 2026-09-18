import { describe, it, expect, beforeEach } from "vitest";
import { withLastGood, pointLastGoodKey } from "./last-good";
import { __clearKvMem } from "@/lib/server/kv-cache";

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
