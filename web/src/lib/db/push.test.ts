import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./pool", () => ({ query: vi.fn() }));
import { query } from "./pool";
import { savePushSubscription, deletePushSubscription, allPushSubscriptions, markPushSent } from "./push";

const q = vi.mocked(query);
/** Route CREATE TABLE to always resolve; operations resolve with `opResult` unless `opFails`. */
function db(opts: { opResult?: unknown[]; opFails?: boolean } = {}) {
  q.mockImplementation(async (sql: string) => {
    if (/CREATE TABLE/.test(sql)) return [] as never;
    if (opts.opFails) throw new Error("db down");
    return (opts.opResult ?? []) as never;
  });
}
const callMatching = (re: RegExp) => q.mock.calls.find((c) => re.test(String(c[0])));

beforeEach(() => {
  q.mockReset();
  db();
});

const sub = { endpoint: "https://push/x", p256dh: "key", auth: "auth", lat: 52.5, lon: 13.4 };

describe("savePushSubscription", () => {
  it("upserts with sensible defaults for optional fields", async () => {
    expect(await savePushSubscription(sub)).toBe(true);
    const call = callMatching(/INSERT INTO push_subscriptions/)!;
    // params: endpoint,p256dh,auth,lat,lon,lang,units,name,country_code
    expect(call[1]).toEqual(["https://push/x", "key", "auth", 52.5, 13.4, "en", "metric", "", ""]);
  });

  it("passes explicit lang/units/name/cc through", async () => {
    await savePushSubscription({ ...sub, lang: "de", units: "imperial", name: "Berlin", countryCode: "DE" });
    const call = callMatching(/INSERT INTO push_subscriptions/)!;
    expect((call[1] as unknown[]).slice(5)).toEqual(["de", "imperial", "Berlin", "DE"]);
  });

  it("fails SOFT (returns false, no throw) when the write errors", async () => {
    db({ opFails: true });
    await expect(savePushSubscription(sub)).resolves.toBe(false);
  });
});

describe("deletePushSubscription", () => {
  it("deletes by endpoint and returns true", async () => {
    expect(await deletePushSubscription("https://push/x")).toBe(true);
    expect(callMatching(/DELETE FROM push_subscriptions/)![1]).toEqual(["https://push/x"]);
  });
  it("fails soft to false on error", async () => {
    db({ opFails: true });
    await expect(deletePushSubscription("e")).resolves.toBe(false);
  });
});

describe("allPushSubscriptions", () => {
  it("maps country_code → countryCode and passes rows through", async () => {
    db({ opResult: [{ endpoint: "e", p256dh: "p", auth: "a", lat: 1, lon: 2, lang: "de", units: "metric", name: "X", country_code: "DE", last_alert: null, last_sent_at: null }] });
    const rows = await allPushSubscriptions();
    expect(rows[0]).toMatchObject({ endpoint: "e", countryCode: "DE", lastAlert: null, lastSentAt: null });
    expect(rows[0]).not.toHaveProperty("country_code");
  });
  it("returns [] (never throws) when the DB is down", async () => {
    db({ opFails: true });
    await expect(allPushSubscriptions()).resolves.toEqual([]);
  });
});

describe("markPushSent", () => {
  it("updates last_alert/last_sent_at by endpoint", async () => {
    await markPushSent("https://push/x", "alert-42");
    expect(callMatching(/UPDATE push_subscriptions/)![1]).toEqual(["https://push/x", "alert-42"]);
  });
  it("swallows a DB error (fire-and-forget, no throw)", async () => {
    db({ opFails: true });
    await expect(markPushSent("e", "a")).resolves.toBeUndefined();
  });
});
