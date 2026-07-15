import { describe, it, expect, vi, beforeEach } from "vitest";

// Java-only: push subscriptions persist exclusively through the Java app-state client.
vi.mock("@/lib/api/appstate", () => ({
  savePushApi: vi.fn(async () => true),
  deletePushApi: vi.fn(async () => true),
  allPushApi: vi.fn(async () => null),
  markPushSentApi: vi.fn(async () => true),
}));
import { savePushApi, deletePushApi, allPushApi, markPushSentApi } from "@/lib/api/appstate";
import { savePushSubscription, deletePushSubscription, allPushSubscriptions, markPushSent } from "./push";

const save = vi.mocked(savePushApi);
const del = vi.mocked(deletePushApi);
const all = vi.mocked(allPushApi);
const mark = vi.mocked(markPushSentApi);

beforeEach(() => {
  save.mockReset();
  save.mockResolvedValue(true);
  del.mockReset();
  del.mockResolvedValue(true);
  all.mockReset();
  all.mockResolvedValue(null);
  mark.mockReset();
  mark.mockResolvedValue(true);
});

const sub = { endpoint: "https://push/x", p256dh: "key", auth: "auth", lat: 52.5, lon: 13.4 };

describe("savePushSubscription", () => {
  it("forwards the subscription to the Java client and returns true", async () => {
    expect(await savePushSubscription(sub)).toBe(true);
    expect(save).toHaveBeenCalledWith(sub);
  });

  it("fails SOFT (returns false) when the backend write fails", async () => {
    save.mockResolvedValue(false);
    await expect(savePushSubscription(sub)).resolves.toBe(false);
  });
});

describe("deletePushSubscription", () => {
  it("deletes by endpoint and returns true", async () => {
    expect(await deletePushSubscription("https://push/x")).toBe(true);
    expect(del).toHaveBeenCalledWith("https://push/x");
  });

  it("fails soft to false on backend error", async () => {
    del.mockResolvedValue(false);
    await expect(deletePushSubscription("e")).resolves.toBe(false);
  });
});

describe("allPushSubscriptions", () => {
  it("passes the backend rows through", async () => {
    const row = {
      endpoint: "e", p256dh: "p", auth: "a", lat: 1, lon: 2, lang: "de", units: "metric",
      name: "X", countryCode: "DE", lastAlert: null, lastSentAt: null,
    };
    all.mockResolvedValue([row]);
    expect(await allPushSubscriptions()).toEqual([row]);
  });

  it("returns [] (never throws) when the backend is unavailable", async () => {
    all.mockResolvedValue(null);
    await expect(allPushSubscriptions()).resolves.toEqual([]);
  });
});

describe("markPushSent", () => {
  it("forwards endpoint + alertId to the Java client", async () => {
    await markPushSent("https://push/x", "alert-42");
    expect(mark).toHaveBeenCalledWith("https://push/x", "alert-42");
  });
});
