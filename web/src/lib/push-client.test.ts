// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { urlBase64ToUint8Array, pushSupported, notificationPermission } from "./push-client";

const bytes = (a: number[]) => Uint8Array.from(a);
/** Reference base64url encoder (Node Buffer) to build round-trip fixtures. */
const toB64url = (u: Uint8Array) => Buffer.from(u).toString("base64url");

describe("urlBase64ToUint8Array — VAPID key decode (base64url → bytes)", () => {
  it("round-trips arbitrary byte sequences", () => {
    for (const arr of [[0], [255], [0, 127, 128, 255], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]) {
      const b = bytes(arr);
      expect(Array.from(urlBase64ToUint8Array(toB64url(b)))).toEqual(arr);
    }
  });

  it("decodes URL-SAFE chars ('-' and '_') that plain atob would reject or mis-read", () => {
    // 0xFB,0xFF encodes to "-_8" in base64url ('+/' → '-_'). A decoder that forgot the
    // char swap would throw or produce wrong bytes.
    const src = bytes([0xfb, 0xff]);
    const b64url = toB64url(src);
    expect(b64url).toMatch(/[-_]/); // fixture really exercises the url-safe alphabet
    expect(Array.from(urlBase64ToUint8Array(b64url))).toEqual([0xfb, 0xff]);
  });

  it("adds the right padding for every length residue (2- and 3-char tails)", () => {
    // 1 byte → 2 b64 chars (needs "=="); 2 bytes → 3 chars (needs "="); 3 bytes → 4 (none).
    expect(urlBase64ToUint8Array(toB64url(bytes([65]))).length).toBe(1);
    expect(urlBase64ToUint8Array(toB64url(bytes([65, 66]))).length).toBe(2);
    expect(urlBase64ToUint8Array(toB64url(bytes([65, 66, 67]))).length).toBe(3);
  });

  it("decodes a realistic 65-byte P-256 VAPID public key (87 unpadded base64url chars)", () => {
    const key = new Uint8Array(65);
    for (let i = 0; i < 65; i++) key[i] = (i * 37 + 11) & 0xff;
    const b64url = toB64url(key);
    expect(b64url.length).toBe(87); // 65 bytes → 87 base64url chars, no padding
    const decoded = urlBase64ToUint8Array(b64url);
    expect(decoded.length).toBe(65);
    expect(Array.from(decoded)).toEqual(Array.from(key));
  });

  it("returns an ArrayBuffer-backed Uint8Array (applicationServerKey contract)", () => {
    const out = urlBase64ToUint8Array(toB64url(bytes([1, 2, 3])));
    expect(out.buffer).toBeInstanceOf(ArrayBuffer);
    expect(out).toBeInstanceOf(Uint8Array);
  });
});

describe("capability guards", () => {
  it("pushSupported is false without a configured VAPID key (env unset in test)", () => {
    // VAPID_PUBLIC_KEY is empty in the test env, so support is gated off regardless of
    // whatever push APIs jsdom exposes — no crash, clean boolean.
    expect(pushSupported()).toBe(false);
  });

  it("notificationPermission returns a defined status or 'unsupported', never throws", () => {
    const p = notificationPermission();
    expect(["default", "granted", "denied", "unsupported"]).toContain(p);
  });
});

it("keeps browser credentials available for a retry until server-side removal succeeds", async () => {
  const credentials = { endpoint: "https://fcm.googleapis.com/fixture", keys: { p256dh: "fixture-key", auth: "fixture-auth" } };
  const unsubscribe = vi.fn(async () => true);
  const getSubscription = vi.fn(async () => ({ toJSON: () => credentials, unsubscribe }));
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true, value: { ready: Promise.resolve({ pushManager: { getSubscription } }) },
  });
  const post = vi.fn().mockResolvedValueOnce(Response.json({ ok: false }, { status: 503 })).mockResolvedValueOnce(Response.json({ ok: true }));
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("Notification", class {});
  vi.stubGlobal("fetch", post);
  vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "fixture-public");
  vi.resetModules();
  try {
    const { unsubscribeFromPush } = await import("./push-client");
    expect(await unsubscribeFromPush()).toBe(false);
    expect(unsubscribe).not.toHaveBeenCalled();
    expect(await unsubscribeFromPush()).toBe(true);
    expect(post).toHaveBeenNthCalledWith(2, "/api/push/unsubscribe", expect.objectContaining({ body: JSON.stringify({ subscription: credentials }) }));
    expect(unsubscribe).toHaveBeenCalledOnce();
  } finally {
    Reflect.deleteProperty(navigator, "serviceWorker");
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
