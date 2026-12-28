import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import copy from "@/lib/recovery-copy-data.json";

const script = readFileSync("public/sw.js", "utf8");
const origin = "https://local.example";
type BrowserClients = { matchAll: () => Promise<unknown[]>; openWindow: (url: string) => Promise<void> };
function worker(options: { bodyBytes?: number; quotaFailures?: number; denyStorage?: boolean; clients?: BrowserClients } = {}) {
  const stores = new Map<string, Map<string, Response>>();
  const listeners: Record<string, (event: Record<string, unknown>) => void> = {};
  let offline = false;
  let status = 200;
  let cacheControl = "public, max-age=60";
  let failures = options.quotaFailures ?? 0;
  const key = (request: string | { url: string }) => new URL(typeof request === "string" ? request : request.url, origin).href;
  const store = (name: string) => { if (!stores.has(name)) stores.set(name, new Map()); return stores.get(name)!; };
  const fetcher = async (request: string | { url: string }) => {
    if (offline) throw new TypeError("offline");
    const url = key(request);
    return new Response(options.bodyBytes ? "x".repeat(options.bodyBytes) : `<html><h1>${new URL(url).pathname === "/" ? "Cached London home" : url}</h1></html>`, {
      status, headers: { "content-type": "text/html", "cache-control": cacheControl, date: new Date().toUTCString() },
    });
  };
  const caches = { keys: async () => [...stores.keys()], delete: async (name: string) => stores.delete(name), open: async (name: string) => {
    if (options.denyStorage) throw Object.assign(new Error("storage disabled"), { name: "SecurityError" });
    return {
    match: async (request: string | { url: string }) => store(name).get(key(request))?.clone(),
    put: async (request: string | { url: string }, response: Response) => {
      if (name !== "weathervio-precache-test" && failures-- > 0) throw Object.assign(new Error("quota"), { name: "QuotaExceededError" });
      store(name).set(key(request), response.clone());
    },
    keys: async () => [...store(name).keys()].map((url) => new Request(url)),
    delete: async (request: string | { url: string }) => store(name).delete(key(request)),
  }; } };
  const showNotification = vi.fn(async () => {});
  runInNewContext(script, { self: { location: { href: origin + "/sw.js?v=test", origin }, addEventListener: (name: string, fn: typeof listeners[string]) => { listeners[name] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {}, ...options.clients }, registration: { showNotification } }, caches, fetch: fetcher, URL, Request, Response, Headers, Date, Promise, console });
  return {
    stores, setOffline: (value: boolean) => { offline = value; },
    setStatus: (value: number) => { status = value; },
    setCacheControl: (value: string) => { cacheControl = value; },
    showNotification,
    async lifecycle(name: string) { let pending: unknown; listeners[name]({ waitUntil: (promise: unknown) => { pending = promise; } }); await pending; },
    async notificationClick(url: string) {
      let pending: unknown;
      listeners.notificationclick({ notification: { close: () => {}, data: { url } }, waitUntil: (promise: unknown) => { pending = promise; } });
      await pending;
    },
    async push(payload: unknown) {
      let pending: unknown;
      listeners.push({ data: { json: () => payload }, waitUntil: (promise: unknown) => { pending = promise; } });
      await pending;
    },
    async request(path: string, mode = "navigate", headers?: HeadersInit, destination = "") {
      let pending: Promise<Response> | undefined;
      const tasks: Promise<unknown>[] = [];
      listeners.fetch({ request: { method: "GET", url: origin + path, mode, destination, headers: new Headers(headers) }, respondWith: (promise: Promise<Response>) => { pending = promise; }, waitUntil: (task: Promise<unknown>) => { tasks.push(task); } });
      const response = pending ? await pending : null;
      for (let i = 0; i < tasks.length; i++) await tasks[i];
      return response;
    },
  };
}

describe("service worker route identity", () => {
  it.each(Object.entries(copy))("serves the uncached route in %s without a network dependency", async (locale, messages) => {
    const w = worker(); await w.lifecycle("install"); w.setOffline(true);
    const response = await w.request(`/${locale === "en" ? "en-US" : locale}/weather/uncached`);
    const html = await response!.text();
    expect(response?.status).toBe(503);
    expect(html).toContain(`lang="${locale}" dir="${["ar", "fa"].includes(locale) ? "rtl" : "ltr"}"`);
    expect(html).toContain(messages[7]);
    expect(html).toContain(messages[8]);
  });

  it("never serves another route's homepage for an unknown offline location", async () => {
    const w = worker(); await w.lifecycle("install"); w.setOffline(true);
    const response = await w.request("/de/airport-weather/ber");
    expect(response?.status).toBe(503);
    const body = await response!.text();
    expect(body).toContain('lang="de"');
    expect(body).toContain("Du bist offline");
    expect(body).not.toContain("Cached London home");
  });
  it("keeps the matching saved route, with an explicit offline signal", async () => {
    const w = worker(); await w.lifecycle("install");
    await w.request("/de/weather/germany/berlin"); w.setOffline(true);
    const response = await w.request("/de/weather/germany/berlin");
    expect(await response!.text()).toContain("/de/weather/germany/berlin");
    expect(response?.headers.get("x-weathervio-offline")).toBe("cached");
    expect(response?.headers.get("server-timing")).toContain("wv-offline");
  });
  it("still leaves weather API requests to the network", async () => {
    const w = worker(); await w.lifecycle("install"); w.setOffline(true);
    expect(await w.request("/api/forecast", "cors")).toBeNull();
  });

  it("leaves Next.js router payloads outside the asset cache", async () => {
    const w = worker();
    expect(await w.request("/de/weather/germany/berlin?_rsc=next", "cors")).toBeNull();
    expect(await w.request("/de/weather/germany/berlin", "cors", { rsc: "1" })).toBeNull();
    expect(await w.request("/de/weather/germany/berlin.segments/_tree.segment.rsc", "cors")).toBeNull();
  });

  it("uses the saved page during a temporary server outage and preserves real 404s", async () => {
    const w = worker();
    const path = "/de/weather/germany/berlin";
    await w.request(path);
    w.setStatus(503);
    expect((await w.request(path))?.headers.get("x-weathervio-offline")).toBe("cached");
    expect((await w.request("/de/not-saved"))?.status).toBe(503);
    w.setStatus(404);
    expect((await w.request(path))?.status).toBe(404);
    w.setOffline(true);
    expect((await w.request(path))?.headers.get("x-weathervio-offline")).toBe("unavailable");
  });

  it("does not precache a private homepage and respects the precache byte limit", async () => {
    const privateHome = worker();
    privateHome.setCacheControl("private, max-age=60");
    await privateHome.lifecycle("install");
    privateHome.setOffline(true);
    expect((await privateHome.request("/"))?.headers.get("x-weathervio-offline")).toBe("unavailable");
    const largeHome = worker({ bodyBytes: 2 * 1024 * 1024 + 1 });
    await largeHome.lifecycle("install");
    expect(largeHome.stores.get("weathervio-precache-test")?.has(origin + "/")).toBe(false);
  });

  it("removes a previously saved homepage when the server withdraws permission to store it", async () => {
    const w = worker();
    await w.lifecycle("install");
    await w.request("/");
    w.setCacheControl("no-store");
    expect((await w.request("/"))?.status).toBe(200);
    w.setOffline(true);
    expect((await w.request("/"))?.headers.get("x-weathervio-offline")).toBe("unavailable");
  });

  it("keeps ordinary data and byte ranges out of the media cache while serving the precached icon", async () => {
    const w = worker();
    await w.lifecycle("install");
    w.setOffline(true);
    expect(await w.request("/api", "cors")).toBeNull();
    expect(await w.request("/some-data", "cors")).toBeNull();
    expect(await w.request("/_next/static/app.js", "cors", { range: "bytes=0-4" }, "script")).toBeNull();
    expect((await w.request("/pwa-icon.svg", "cors", undefined, "image"))?.status).toBe(200);
  });
});

describe("notification links", () => {
  it("shows a generic notification for a JSON payload without notification fields", async () => {
    const w = worker();
    await w.push(null);
    expect(w.showNotification).toHaveBeenCalledWith("Weathervio", expect.objectContaining({ body: "" }));
  });

  it("uses the subscribed coordinates even with a warning tab for another city", async () => {
    const focus = vi.fn(async () => {});
    const navigate = vi.fn(async () => ({ focus }));
    const openWindow = vi.fn(async () => {});
    const w = worker({ clients: {
      matchAll: async () => [{ url: origin + "/de/severe-weather?lat=52.52&lon=13.405", navigate, focus }],
      openWindow,
    } });
    const target = "/de/severe-weather?lat=48.14&lon=11.57#local-warnings";
    await w.notificationClick(target);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(origin + target);
    expect(focus).toHaveBeenCalledOnce();
    expect(openWindow).not.toHaveBeenCalled();
  });

  it("focuses the exact warning tab before navigating any other open tab", async () => {
    const navigateOther = vi.fn(async () => ({ focus: async () => {} }));
    const focusOther = vi.fn(async () => {});
    const focusTarget = vi.fn(async () => {});
    const openWindow = vi.fn(async () => {});
    const target = "/de/severe-weather?lat=48.14&lon=11.57#local-warnings";
    const w = worker({ clients: {
      matchAll: async () => [
        { url: origin + "/de/weather", navigate: navigateOther, focus: focusOther },
        { url: origin + target, focus: focusTarget },
      ],
      openWindow,
    } });
    await w.notificationClick(target);
    expect(focusTarget).toHaveBeenCalledOnce();
    expect(focusOther).not.toHaveBeenCalled();
    expect(navigateOther).not.toHaveBeenCalled();
    expect(openWindow).not.toHaveBeenCalled();
  });

  it("opens the warning route in a new tab when navigation cannot reuse one", async () => {
    const openWindow = vi.fn(async () => {});
    const w = worker({ clients: {
      matchAll: async () => [{ url: origin, navigate: async () => null, focus: async () => {} }],
      openWindow,
    } });
    const target = "/severe-weather?lat=48.14&lon=11.57#local-warnings";
    await w.notificationClick(target);
    expect(openWindow).toHaveBeenCalledExactlyOnceWith(origin + target);
  });
});

afterEach(() => vi.restoreAllMocks());
describe("service worker storage budgets and ownership", () => {
  it("bounds pages and flags independently while preserving the application assets", async () => {
    const w = worker(); await w.lifecycle("install");
    await w.request("/_next/static/app.js", "cors");
    for (let i = 0; i < 34; i++) await w.request(`/de/saved-${i}`);
    for (let i = 0; i < 90; i++) await w.request(`/flags/test-${i}.svg`, "cors");
    expect(w.stores.get("weathervio-pages-test")?.size).toBe(24);
    expect(w.stores.get("weathervio-media-test")?.size).toBe(64);
    expect(w.stores.get("weathervio-runtime-test")?.size).toBe(1);
    w.setOffline(true);
    expect((await w.request("/de/saved-0"))?.status).toBe(503);
    expect((await w.request("/de/saved-33"))?.headers.get("x-weathervio-offline")).toBe("cached");
  });
  it("honors the byte budget and skips oversized responses", async () => {
    const w = worker({ bodyBytes: 1024 * 1024 }); await w.lifecycle("install");
    for (let i = 0; i < 12; i++) await w.request(`/media/test-${i}.svg`, "cors", undefined, "image");
    expect(w.stores.get("weathervio-media-test")?.size).toBe(8);
    const large = worker({ bodyBytes: 2 * 1024 * 1024 + 1 });
    expect((await large.request("/too-large"))?.status).toBe(200);
    expect(large.stores.get("weathervio-pages-test")?.size ?? 0).toBe(0);
  });
  it("expires old saved pages instead of making old values look current", async () => {
    const now = Date.now(); const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    const w = worker(); await w.lifecycle("install"); await w.request("/de/weather/germany/berlin");
    clock.mockReturnValue(now + 8 * 86400000); w.setOffline(true);
    expect((await w.request("/de/weather/germany/berlin"))?.status).toBe(503);
  });
  it("discards cached pages when their recorded age is invalid", async () => {
    const w = worker();
    const path = "/de/weather/germany/berlin";
    await w.request(path);
    const pages = w.stores.get("weathervio-pages-test")!;
    pages.set(origin + path, new Response("broken cache entry", {
      headers: { "x-wv-stored-at": "unknown", "x-wv-size": "20" },
    }));
    w.setOffline(true);
    expect((await w.request(path))?.status).toBe(503);
    expect(pages.has(origin + path)).toBe(false);
  });
  it("recovers from a quota error without failing the network response", async () => {
    const w = worker({ quotaFailures: 1 }); await w.lifecycle("install");
    expect((await w.request("/de/weather/germany/berlin"))?.status).toBe(200);
    expect(w.stores.get("weathervio-pages-test")?.size).toBe(1);
  });
  it("still serves online pages when the browser denies cache storage", async () => {
    const w = worker({ denyStorage: true });
    expect((await w.request("/de/weather/germany/berlin"))?.status).toBe(200);
    w.setOffline(true);
    expect((await w.request("/de/weather/germany/berlin"))?.status).toBe(503);
  });
  it("deletes only old caches in explicitly owned namespaces", async () => {
    const w = worker(); await w.lifecycle("install");
    w.stores.set("weathervio-runtime-old", new Map());
    w.stores.set("weathervio-pages-old", new Map());
    w.stores.set("maplibre-tile-cache", new Map());
    w.stores.set("weathervio-other-feature", new Map());
    await w.lifecycle("activate");
    expect(w.stores.has("weathervio-runtime-old")).toBe(false);
    expect(w.stores.has("weathervio-pages-old")).toBe(false);
    expect(w.stores.has("weathervio-precache-test")).toBe(true);
    expect(w.stores.has("maplibre-tile-cache")).toBe(true);
    expect(w.stores.has("weathervio-other-feature")).toBe(true);
  });
});
