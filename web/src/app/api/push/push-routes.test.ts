import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const services = vi.hoisted(() => ({ save: vi.fn(), remove: vi.fn(), subscriptions: vi.fn(), mark: vi.fn(), clear: vi.fn(), read: vi.fn(), warnings: vi.fn(), forecast: vi.fn(), air: vi.fn(), derive: vi.fn(), send: vi.fn(), vapid: vi.fn(), translate: vi.fn() }));
vi.mock("@/lib/api-stats", () => ({ withApiCounter: <T>(_name: string, _method: string, handler: T) => handler }));
vi.mock("@/lib/db/push", () => ({ savePushSubscription: services.save, deletePushSubscription: services.remove, allPushSubscriptions: services.subscriptions, markPushSent: services.mark, clearPushAlert: services.clear }));
vi.mock("@/lib/api/appstate", () => ({ readPushLocationApi: services.read }));
vi.mock("@/lib/db/seo", () => ({ nearestNamedPlace: vi.fn(async () => null), regionDisplayName: vi.fn(async () => null) }));
vi.mock("@/lib/warnings/dispatch", () => ({ resolveWarningsResult: services.warnings }));
vi.mock("@/lib/forecast-server", () => ({ getForecastDirect: services.forecast, getAirQualityDirect: services.air }));
vi.mock("@/lib/seo/air-cached", () => ({ timezoneForCoords: vi.fn(async () => "Europe/Berlin") }));
vi.mock("@/lib/alerts", () => ({ deriveAlerts: services.derive }));
vi.mock("@/lib/i18n-server", () => ({ tstr: services.translate }));
vi.mock("web-push", () => ({ sendNotification: services.send, setVapidDetails: services.vapid }));
import { POST as subscribe, PUT as read } from "./subscribe/route";
import { POST as unsubscribe } from "./unsubscribe/route";

let requestNumber = 0;
const request = (body: unknown, headers: Record<string, string> = {}) => new Request("https://weathervio.com/api/push", {
  method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `192.0.2.${++requestNumber}`, ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
});
const registration = (endpoint = "https://fcm.googleapis.com/fcm/send/fixture") => ({
  subscription: { endpoint, keys: { p256dh: "fixture-key", auth: "fixture-auth" } }, lat: 52, lon: 13,
});
const alert = { id: "storm-1", severity: "warning", icon: "!", title: "Storm", detail: "Strong gusts" };
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("WEATHERVIO_TRUSTED_PROXY", "true");
  vi.stubEnv("PUSH_SEND_TOKEN", "fixture-send");
  vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "fixture-public");
  vi.stubEnv("VAPID_PRIVATE_KEY", "fixture-private");
  services.save.mockResolvedValue("saved"); services.remove.mockResolvedValue(true); services.clear.mockResolvedValue(true);
  services.subscriptions.mockResolvedValue([]); services.forecast.mockResolvedValue({}); services.air.mockResolvedValue({});
  services.send.mockResolvedValue({}); services.mark.mockResolvedValue(true);
  services.warnings.mockResolvedValue({ status: "ok", warnings: [], checkedAt: "2026-12-02T00:00:00Z" });
  services.translate.mockImplementation((_lang, key) => key);
  services.derive.mockImplementation((_forecast, _air, translate) => { translate("alert.storm"); return [alert]; });
});
afterEach(() => vi.unstubAllEnvs());

describe("push registration", () => {
  it("uses the browser credentials to look up its persisted place", async () => {
    const location = { lat: 52, lon: 13, name: "Berlin", countryCode: "DE" };
    services.read.mockResolvedValueOnce({ location });
    const response = await read(request({ subscription: registration().subscription }));
    expect(await response.json()).toEqual({ location });
    expect(response.headers.get("cache-control")).toBe("no-store");
    const { endpoint, keys } = registration().subscription;
    expect(services.read).toHaveBeenCalledExactlyOnceWith({ endpoint, ...keys });
    services.read.mockResolvedValueOnce(null);
    expect((await read(request(registration()))).status).toBe(503);
  });
  it.each(["http://fcm.googleapis.com/push", "https://attacker.example/push", "https://fcm.googleapis.com.attacker.example/push", "not-a-url"])("rejects an arbitrary or insecure endpoint: %s", async endpoint => {
    expect((await subscribe(request(registration(endpoint)))).status).toBe(400);
    expect(services.save).not.toHaveBeenCalled();
  });
  it.each(["https://android.googleapis.com/push", "https://updates.push.services.mozilla.com/push", "https://x.notify.windows.com/push", "https://x.push.apple.com/push", "https://x.push.microsoft.com/push"])("accepts a browser-owned push host: %s", async endpoint => {
    expect((await subscribe(request({ ...registration(endpoint), lat: "52", lang: "de-very-long", name: "x".repeat(150), units: "imperial", countryCode: "DE-extra" }))).status).toBe(200);
    expect(services.save).toHaveBeenCalledWith(expect.objectContaining({ endpoint, lat: 52, lang: "de-ve", units: "imperial", name: "x".repeat(120), countryCode: "DE" }));
  });
  it("rejects malformed bodies and missing coordinates without inventing a zero location", async () => {
    for (const body of ["{", null, {}, { ...registration(), lat: null }, { ...registration(), lat: "" }, { ...registration(), lat: 91 }])
      expect((await subscribe(request(body))).status).toBe(400);
    expect((await subscribe(request({}, { "content-length": "10000" }))).status).toBe(413);
    expect((await subscribe(request("x".repeat(10000)))).status).toBe(413);
    expect(services.save).not.toHaveBeenCalled();
  });
  it("returns retryable store failures and limits registration floods", async () => {
    services.save.mockResolvedValueOnce("unavailable");
    expect((await subscribe(request(registration()))).status).toBe(503);
    services.save.mockResolvedValueOnce("conflict");
    expect((await subscribe(request(registration()))).status).toBe(409);
    for (let index = 0; index < 20; index++) await subscribe(request({}, { "x-forwarded-for": "198.51.100.200" }));
    expect((await subscribe(request({}, { "x-forwarded-for": "198.51.100.200" }))).status).toBe(429);
  });
  it("requires both browser keys for deletion and reports store failure", async () => {
    const { subscription } = registration();
    for (const body of ["{", {}, { endpoint: subscription.endpoint }, { subscription: { ...subscription, keys: { p256dh: "fixture-key" } } }]) {
      expect((await unsubscribe(request(body))).status).toBe(400);
    }
    expect(services.remove).not.toHaveBeenCalled();
    expect((await unsubscribe(request({ subscription }))).status).toBe(200);
    expect(services.remove).toHaveBeenCalledWith({ endpoint: subscription.endpoint, ...subscription.keys });
    services.remove.mockResolvedValueOnce(false);
    expect((await unsubscribe(request({ subscription }))).status).toBe(503);
  });
  it("caps unsubscribe body size and requests", async () => {
    expect((await unsubscribe(request({}, { "content-length": "10000" }))).status).toBe(413);
    expect((await unsubscribe(request("x".repeat(10000)))).status).toBe(413);
    for (let index = 0; index < 20; index++) await unsubscribe(request({}, { "x-forwarded-for": "198.51.100.201" }));
    expect((await unsubscribe(request({}, { "x-forwarded-for": "198.51.100.201" }))).status).toBe(429);
  });
});

describe("scheduled push delivery (all transports mocked)", () => {
  const authorized = () => new Request("https://weathervio.com/api/push/send", { headers: { authorization: "Bearer fixture-send" } });
  const sender = async () => { vi.resetModules(); return import("./send/route"); };

  it("stays inert until sender token and VAPID keys are configured", async () => {
    vi.stubEnv("PUSH_SEND_TOKEN", "");
    expect((await (await sender()).POST(authorized())).status).toBe(503);
    vi.stubEnv("PUSH_SEND_TOKEN", "fixture-send");
    const enabled = await sender();
    expect((await enabled.POST(new Request("https://weathervio.com/api/push/send"))).status).toBe(401);
    vi.stubEnv("VAPID_PRIVATE_KEY", "");
    expect((await (await sender()).GET(authorized())).status).toBe(503);
    expect(services.subscriptions).not.toHaveBeenCalled();
  });
  it("shares provider work, deduplicates standing hazards and prunes only expired subscriptions", async () => {
    const base = { lat: 52, lon: 13, lang: "de", units: "metric", p256dh: "key", auth: "auth", name: "Berlin", lastAlert: null };
    services.subscriptions.mockResolvedValue([
      { ...base, endpoint: "https://push.fixture/ok" },
      { ...base, endpoint: "https://push.fixture/standing", lastAlert: "storm-1" },
      { ...base, endpoint: "https://push.fixture/expired" },
      { ...base, endpoint: "https://push.fixture/transient" },
    ]);
    services.send.mockResolvedValueOnce({}).mockRejectedValueOnce({ statusCode: 410 }).mockRejectedValueOnce({ statusCode: 503 });
    const response = await (await sender()).POST(authorized());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, checked: 4, sent: 1, pruned: 1, failed: 1 });
    expect(services.forecast).toHaveBeenCalledTimes(1);
    expect(services.remove).toHaveBeenCalledExactlyOnceWith({ endpoint: "https://push.fixture/expired", p256dh: "key", auth: "auth" });
    expect(services.mark).toHaveBeenCalledExactlyOnceWith("https://push.fixture/ok", expect.stringMatching(/^[a-f0-9]{64}$/));
    const payload = JSON.parse(services.send.mock.calls[0][1]);
    expect(payload).toMatchObject({ title: "! Modellhinweis", body: "Storm — Berlin — Strong gusts", severity: "warning" });
    expect(payload.url).toMatch(/^\/de\/severe-weather\?lat=52&lon=13&.*#local-warnings$/);
    expect(services.translate).toHaveBeenCalledWith("de", "alert.storm");
  });
  it("sends an official warning with its authority when forecasts fail", async () => {
    services.subscriptions.mockResolvedValue([{ lat: 52, lon: 13, name: "Berlin", countryCode: "DE", lang: "de", units: "metric", endpoint: "https://push.fixture/berlin" }]);
    services.forecast.mockRejectedValueOnce(new Error("provider unavailable"));
    services.warnings.mockResolvedValueOnce({ status: "partial", warnings: [{ ...alert, source: "DWD", kind: "wind", area: "Berlin" }] });
    await (await sender()).POST(authorized());
    const payload = JSON.parse(services.send.mock.calls[0][1]);
    expect(payload.title).toBe("! Amtliche Warnung · DWD");
    expect(payload.url).toContain("country=DE&name=Berlin");
  });

  it("reports a store outage separately from a successful empty run", async () => {
    const route = await sender();
    services.subscriptions.mockResolvedValueOnce(null);
    const unavailable = await route.POST(authorized());
    expect(unavailable.status).toBe(503);
    expect(await unavailable.json()).toEqual({ ok: false, error: "subscriptions_unavailable" });
    expect(services.forecast).not.toHaveBeenCalled();
    const empty = await route.POST(authorized());
    expect(empty.status).toBe(200);
    expect(await empty.json()).toMatchObject({ ok: true, checked: 0 });
  });

  it("retries marking a sent alert without sending the notification twice", async () => {
    services.subscriptions.mockResolvedValue([{ endpoint: "https://push.fixture/demo", p256dh: "key", auth: "auth", lat: 52, lon: 13, lang: "de", lastAlert: null }]);
    const route = await sender();
    services.mark.mockResolvedValueOnce(false);
    expect((await route.POST(authorized())).status).toBe(200);
    expect(services.send).toHaveBeenCalledTimes(1);
    expect(services.mark).toHaveBeenCalledTimes(2);

    services.send.mockClear();
    services.mark.mockClear().mockResolvedValue(false);
    const failed = await route.POST(authorized());
    expect(failed.status).toBe(503);
    expect(await failed.json()).toMatchObject({ ok: false, sent: 1, failed: 1, storeFailures: 1 });
    expect(services.send).toHaveBeenCalledTimes(1);
    expect(services.mark).toHaveBeenCalledTimes(2);
  });

  it("delivers concurrently with a bounded worker pool and shares per-place lookups", async () => {
    const base = { lat: 52, lon: 13, lang: "de", units: "metric", p256dh: "key", auth: "auth", name: "Berlin", countryCode: "DE", lastAlert: null };
    services.subscriptions.mockResolvedValue(Array.from({ length: 14 }, (_, i) => ({ ...base, endpoint: `https://push.fixture/${i}` })));
    let active = 0;
    let peak = 0;
    services.send.mockImplementation(async () => {
      active++;
      peak = Math.max(peak, active);
      await new Promise(resolve => setTimeout(resolve, 5));
      active--;
      return {};
    });
    const response = await (await sender()).POST(authorized());
    expect(await response.json()).toMatchObject({ ok: true, checked: 14, sent: 14, failed: 0 });
    expect(services.forecast).toHaveBeenCalledTimes(1);
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(6);
  });

  it("resets deduplication only after the feeds confirm that the previous alert cleared", async () => {
    services.subscriptions.mockResolvedValue([{ lat: 52, lon: 13, lang: "en", endpoint: "https://push.fixture/test", lastAlert: "previous" }]);
    services.derive.mockReturnValue([]);
    services.warnings.mockResolvedValueOnce({ status: "unavailable", warnings: [] });
    const route = await sender();
    await route.POST(authorized());
    expect(services.clear).not.toHaveBeenCalled();
    await route.POST(authorized());
    expect(services.clear).toHaveBeenCalledExactlyOnceWith("https://push.fixture/test", "previous");
  });
  it("does not send an unverified hazard when forecasts fail or only advisories exist", async () => {
    services.subscriptions.mockResolvedValue([{ lat: 52, lon: 13, lang: "en", units: "", name: "", endpoint: "https://push.fixture/test" }]);
    services.forecast.mockRejectedValueOnce(new Error("offline"));
    expect((await (await sender()).GET(authorized())).status).toBe(200);
    expect(services.send).not.toHaveBeenCalled();
    services.derive.mockReturnValueOnce([{ ...alert, severity: "advisory" }]);
    await (await sender()).POST(authorized());
    expect(services.send).not.toHaveBeenCalled();
    services.air.mockRejectedValueOnce(new Error("air offline"));
    await (await sender()).POST(authorized());
    expect(services.send).toHaveBeenCalledTimes(1);
  });
});
