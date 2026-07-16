import { describe, it, expect, vi, beforeEach } from "vitest";

// Java-only: feedback persists exclusively through the Java app-state client (no node-postgres).
vi.mock("@/lib/api/appstate", () => ({
  recordFeedbackApi: vi.fn(async () => true),
  getFeedbackApi: vi.fn(async () => null),
}));
import { recordFeedbackApi, getFeedbackApi } from "@/lib/api/appstate";
import { recordFeedback, getFeedback } from "./feedback";

const rec = vi.mocked(recordFeedbackApi);
const getF = vi.mocked(getFeedbackApi);

beforeEach(() => {
  rec.mockReset();
  rec.mockResolvedValue(true);
  getF.mockReset();
  getF.mockResolvedValue(null);
});

describe("recordFeedback", () => {
  it("forwards an 'accurate' verdict to the Java client", async () => {
    await recordFeedback("berlin", "DE", "accurate");
    expect(rec).toHaveBeenCalledWith("berlin", "DE", "accurate");
  });

  it("forwards an 'off' verdict", async () => {
    await recordFeedback("berlin", "DE", "off");
    expect(rec).toHaveBeenCalledWith("berlin", "DE", "off");
  });
});

describe("getFeedback", () => {
  it("returns zeros when the backend has no row / is unavailable", async () => {
    getF.mockResolvedValue(null);
    expect(await getFeedback("nowhere", "ZZ")).toEqual({ accurate: 0, off: 0 });
  });

  it("passes the backend counts through, keyed by (slug, country)", async () => {
    getF.mockResolvedValue({ accurate: 42, off: 7 });
    expect(await getFeedback("berlin", "DE")).toEqual({ accurate: 42, off: 7 });
    expect(getF).toHaveBeenCalledWith("berlin", "DE");
  });
});
