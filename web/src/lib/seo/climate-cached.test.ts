import { beforeEach, describe, expect, it, vi } from "vitest";
const direct = vi.hoisted(() => vi.fn());
const publicHost = vi.hoisted(() => vi.fn());
vi.mock("@/lib/climate-server", () => ({ getClimateBriefDirect: direct, getClimateBrief: publicHost }));
import { getClimateProbeCached, getClimateCached } from "./climate-cached";
import { gateHasData } from "./data-probe";
import { hasClimateData } from "./climate-quality";

beforeEach(() => vi.resetAllMocks());
describe("SEO climate loading", () => {
  it("shares substantive direct data instead of making a request through public admission", async () => {
    const data = { monthlyTempNormal: Array(12).fill(10), monthlyPrecipNormal: Array(12).fill(40) };
    direct.mockResolvedValue(data);
    const probe = await getClimateProbeCached(52.52, 13.405, 2026);
    expect(direct).toHaveBeenCalledWith(52.52, 13.405, 2026);
    expect(publicHost).not.toHaveBeenCalled();
    expect(gateHasData(hasClimateData(probe.data), probe)).toBe(true);
    expect(await getClimateCached(52.52, 13.405, 2026)).toEqual(data);
  });
  it("an upstream configuration failure does not make an empty climate table indexable", async () => {
    direct.mockRejectedValue(new Error("provider_configuration"));
    const probe = await getClimateProbeCached(52.52, 13.405, 2026);
    expect(probe).toEqual({ data: null, upstreamOk: false });
    expect(gateHasData(hasClimateData(probe.data), probe)).toBe(false);
  });
});
