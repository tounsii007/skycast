import { describe, it, expect, vi, beforeEach } from "vitest";

// Java-only: push subscriptions persist exclusively through the Java app-state client.
vi.mock("@/lib/api/appstate", () => ({
  savePushApi: vi.fn(async () => "saved"),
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
  save.mockResolvedValue("saved");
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
    expect(await savePushSubscription(sub)).toBe("saved");
    expect(save).toHaveBeenCalledWith(sub);
  });

  it("preserves conflict and store failure outcomes", async () => {
    save.mockResolvedValueOnce("conflict").mockResolvedValueOnce("unavailable");
    await expect(savePushSubscription(sub)).resolves.toBe("conflict");
    await expect(savePushSubscription(sub)).resolves.toBe("unavailable");
  });
});

describe("deletePushSubscription", () => {
  const credentials = { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth };
  it("forwards the browser credentials and returns true", async () => {
    expect(await deletePushSubscription(credentials)).toBe(true);
    expect(del).toHaveBeenCalledWith(credentials);
  });

  it("fails soft to false on backend error", async () => {
    del.mockResolvedValue(false);
    await expect(deletePushSubscription(credentials)).resolves.toBe(false);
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

  it("preserves an unavailable store distinctly from an empty list", async () => {
    all.mockResolvedValue(null);
    await expect(allPushSubscriptions()).resolves.toBeNull();
    all.mockResolvedValue([]);
    await expect(allPushSubscriptions()).resolves.toEqual([]);
  });
});

describe("markPushSent", () => {
  it("forwards endpoint + alertId to the Java client", async () => {
    mark.mockResolvedValue(false);
    expect(await markPushSent("https://push/x", "alert-42")).toBe(false);
    expect(mark).toHaveBeenCalledWith("https://push/x", "alert-42");
  });
});
