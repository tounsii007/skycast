import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./pool", () => ({ query: vi.fn() }));
import { query } from "./pool";
import { recordFeedback, getFeedback } from "./feedback";

const q = vi.mocked(query);
const sqlOf = (re: RegExp) => q.mock.calls.map((c) => String(c[0])).find((s) => re.test(s));

beforeEach(() => {
  q.mockReset();
  q.mockResolvedValue([] as never);
});

describe("recordFeedback", () => {
  it("increments accurate_count for an 'accurate' verdict", async () => {
    await recordFeedback("berlin", "DE", "accurate");
    const insert = sqlOf(/INSERT INTO place_feedback/)!;
    expect(insert).toContain("accurate_count");
    expect(insert).not.toContain("off_count = place_feedback.off_count + 1");
    const call = q.mock.calls.find((c) => /INSERT INTO place_feedback/.test(String(c[0])))!;
    expect(call[1]).toEqual(["berlin", "DE"]);
  });

  it("increments off_count for an 'off' verdict", async () => {
    await recordFeedback("berlin", "DE", "off");
    expect(sqlOf(/INSERT INTO place_feedback/)!).toContain("off_count = place_feedback.off_count + 1");
  });
});

describe("getFeedback", () => {
  it("returns zeros when there is no row yet", async () => {
    q.mockResolvedValue([] as never);
    expect(await getFeedback("nowhere", "ZZ")).toEqual({ accurate: 0, off: 0 });
  });

  it("parses the BIGINT string counts into numbers", async () => {
    q.mockImplementation(async (sql: string) =>
      /SELECT/.test(sql) ? ([{ accurate_count: "42", off_count: "7" }] as never) : ([] as never),
    );
    expect(await getFeedback("berlin", "DE")).toEqual({ accurate: 42, off: 7 });
  });

  it("queries by (slug, country_code)", async () => {
    q.mockImplementation(async (sql: string) => (/SELECT/.test(sql) ? ([{ accurate_count: "1", off_count: "0" }] as never) : ([] as never)));
    await getFeedback("paris", "FR");
    const sel = q.mock.calls.find((c) => /SELECT accurate_count/.test(String(c[0])))!;
    expect(sel[1]).toEqual(["paris", "FR"]);
  });
});
