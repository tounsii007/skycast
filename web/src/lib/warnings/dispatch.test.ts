import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock every warning SOURCE so the dispatch ROUTING + fallback + merge logic is testable
// in isolation. `finalize` (from ./types) stays real — it's the sort/cap/dedupe we rely on.
vi.mock("./sources/nws", () => ({ nws: vi.fn() }));
vi.mock("./sources/dwd", () => ({ dwd: vi.fn() }));
vi.mock("./sources/eccc", () => ({ eccc: vi.fn() }));
vi.mock("./sources/jma", () => ({ jma: vi.fn() }));
vi.mock("./sources/bom", () => ({ bom: vi.fn() }));
vi.mock("./sources/metservice", () => ({ metservice: vi.fn() }));
vi.mock("./sources/wmo", () => ({ wmo: vi.fn() }));
vi.mock("./sources/meteoalarm", () => ({ meteoalarm: vi.fn(), MA: { FR: true, IT: true, ES: true } }));
vi.mock("./sources/backend", () => ({ backendAlerts: vi.fn() }));

import { resolveWarnings, resolveWarningsResult, type Warn, type WarnCtx } from "./dispatch";
import { WarningSourceError } from "./source-error";
import { nws } from "./sources/nws";
import { dwd } from "./sources/dwd";
import { meteoalarm } from "./sources/meteoalarm";
import { bom } from "./sources/bom";
import { wmo } from "./sources/wmo";
import { backendAlerts } from "./sources/backend";

const m = <T extends (...a: never[]) => unknown>(f: T) => vi.mocked(f);
const warn = (kind: string, severity: Warn["severity"], id = kind): Warn => ({
  id, severity, icon: "⚠️", title: id, detail: "", source: "s", kind: kind as never, area: "",
});
const ctx = (country: string): WarnCtx => ({ lat: 0, lon: 0, country, name: "X", admin1: "" });

beforeEach(() => {
  vi.clearAllMocks();
  // Default: every source resolves empty, backend resolves empty.
  for (const f of [nws, dwd, meteoalarm, bom, wmo, backendAlerts]) m(f as typeof nws).mockResolvedValue([]);
});

describe("resolveWarnings — country → source routing", () => {
  it("routes US to NWS", async () => {
    m(nws).mockResolvedValue([warn("wind", "warning")]);
    const out = await resolveWarnings(ctx("US"));
    expect(nws).toHaveBeenCalledOnce();
    expect(out.map((w) => w.kind)).toEqual(["wind"]);
  });

  it("routes an EUMETNET member (FR) to Meteoalarm", async () => {
    m(meteoalarm).mockResolvedValue([warn("storm", "watch")]);
    await resolveWarnings(ctx("FR"));
    expect(meteoalarm).toHaveBeenCalledOnce();
  });

  it("routes an unknown country to the WMO global fallback", async () => {
    await resolveWarnings(ctx("ZW")); // not US/DE/... and not in MA
    expect(wmo).toHaveBeenCalledOnce();
  });

  it("returns [] with no country and calls no source", async () => {
    const out = await resolveWarnings(ctx(""));
    expect(out).toEqual([]);
    expect(nws).not.toHaveBeenCalled();
    expect(wmo).not.toHaveBeenCalled();
  });
});

describe("withFallback — throw falls back, clean empty is authoritative", () => {
  it("DE: DWD THROWS → falls back to Meteoalarm", async () => {
    m(dwd).mockRejectedValue(new Error("dwd down"));
    m(meteoalarm).mockResolvedValue([warn("rain", "advisory")]);
    const out = await resolveWarnings(ctx("DE"));
    expect(out.map((w) => w.kind)).toEqual(["rain"]);
    expect(meteoalarm).toHaveBeenCalled();
  });

  it("DE: DWD returns a CLEAN empty (no warnings) → authoritative, Meteoalarm NOT called", async () => {
    m(dwd).mockResolvedValue([]);
    const out = await resolveWarnings(ctx("DE"));
    expect(out).toEqual([]);
    expect(meteoalarm).not.toHaveBeenCalled(); // empty ≠ failure
  });

  it("AU: BOM throws → WMO fallback", async () => {
    m(bom).mockRejectedValue(new Error("bom down"));
    m(wmo).mockResolvedValue([warn("heat", "warning")]);
    expect((await resolveWarnings(ctx("AU"))).map((w) => w.kind)).toEqual(["heat"]);
  });

  it("reserves time for WMO when the Australian primary reaches its deadline", async () => {
    const request = new AbortController();
    const primaryDeadline = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(primaryDeadline.signal);
    try {
      m(bom).mockImplementation(({ signal }) => new Promise((_, reject) => {
        signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
      }));
      m(wmo).mockResolvedValue([warn("heat", "warning")]);
      const pending = resolveWarningsResult({ ...ctx("AU"), signal: request.signal }, false);
      primaryDeadline.abort(new DOMException("Primary deadline exceeded", "TimeoutError"));
      await expect(pending).resolves.toMatchObject({ status: "ok", warnings: [expect.objectContaining({ kind: "heat" })] });
      expect(timeout).toHaveBeenCalledWith(3000);
      expect(wmo).toHaveBeenCalledWith(expect.objectContaining({ signal: request.signal }));
    } finally {
      timeout.mockRestore();
    }
  });

  it("reports an outage when the primary fails and the fallback has no coverage", async () => {
    m(bom).mockRejectedValue(new Error("primary timeout"));
    m(wmo).mockRejectedValue(new WarningSourceError("unsupported"));
    await expect(resolveWarningsResult(ctx("AU"), false)).resolves.toMatchObject({ status: "unavailable", checkedAt: null });
  });
});

describe("mergeDerived — backend advisories supplement, deduped by kind|severity", () => {
  it("appends a derived alert with a NEW kind|severity", async () => {
    m(nws).mockResolvedValue([warn("wind", "warning")]);
    m(backendAlerts).mockResolvedValue([warn("heat", "advisory")]);
    const kinds = (await resolveWarnings(ctx("US"))).map((w) => w.kind).sort();
    expect(kinds).toEqual(["heat", "wind"]);
  });

  it("drops a derived alert that duplicates an official kind|severity", async () => {
    m(nws).mockResolvedValue([warn("wind", "warning", "official")]);
    m(backendAlerts).mockResolvedValue([warn("wind", "warning", "derived-dupe")]);
    const out = await resolveWarnings(ctx("US"));
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("official"); // official kept, derived dupe dropped
  });

  it("a source that throws degrades to [] (never throws out of resolveWarnings)", async () => {
    m(nws).mockRejectedValue(new Error("boom"));
    await expect(resolveWarnings(ctx("US"))).resolves.toEqual([]);
  });
});
