import { describe, it, expect, beforeEach } from "vitest";
import { createRequire } from "node:module";

/**
 * The per-replica Map in cache-handler.cjs is a FALLBACK for when Redis is away — and since
 * 21.09.2026 it is only written as one. Before, set() stored every entry there AND in Redis, while
 * get() reads the Map only on a Redis error: up to 2000 whole pages (1–2 GB) that nobody read, on
 * a replica with a 1600 MB heap that aborted on it every few hours.
 */
const require_ = createRequire(import.meta.url);
type Handler = { get(k: string): Promise<unknown>; set(k: string, d: unknown, ctx?: unknown): Promise<void> };
const mod = require_("../../cache-handler.cjs") as {
  new (o?: unknown): Handler;
  __test: {
    setRedis(c: unknown): void;
    memStats(): { size: number; bytes: number };
    memClear(): void;
    approxBytes(v: unknown): number;
  };
};
const { __test } = mod;

function fakeRedis(opts: { failWrites?: boolean } = {}) {
  const store = new Map<string, Buffer>();
  return {
    store,
    async getBuffer(k: string) {
      return store.get(k) ?? null;
    },
    async set(k: string, v: Buffer) {
      if (opts.failWrites) throw new Error("READONLY");
      store.set(k, v);
      return "OK";
    },
    pipeline() {
      return { sadd() {}, expire() {}, del() {}, exec: async () => [] };
    },
  };
}

const page = (kb: number) => ({ kind: "APP_PAGE", html: Buffer.alloc(kb * 1024, 97), rscData: Buffer.alloc(1024, 98) });

beforeEach(() => __test.memClear());

describe("cache-handler in-memory fallback", () => {
  it("does NOT keep a copy in memory while Redis accepts the write", async () => {
    const r = fakeRedis();
    __test.setRedis(r);
    const h = new mod();
    for (let i = 0; i < 20; i++) await h.set(`/page-${i}`, page(64));
    expect(__test.memStats().size).toBe(0);
    expect(r.store.size).toBe(20);
    expect(await h.get("/page-3")).toMatchObject({ value: { kind: "APP_PAGE" } });
  });

  it("keeps a copy when the Redis write fails, and serves it while Redis errors", async () => {
    const r = fakeRedis({ failWrites: true });
    __test.setRedis(r);
    const h = new mod();
    await h.set("/p", page(8));
    expect(__test.memStats().size).toBe(1);
    __test.setRedis({ getBuffer: async () => { throw new Error("down"); } });
    expect(await h.get("/p")).toMatchObject({ value: { kind: "APP_PAGE" } });
  });

  it("without any Redis the Map is bounded by BYTES, not just by count", async () => {
    __test.setRedis(null);
    const h = new mod();
    // 100 pages × ~1 MB = ~100 MB against the 64 MB default budget.
    for (let i = 0; i < 100; i++) await h.set(`/big-${i}`, page(1024));
    const { size, bytes } = __test.memStats();
    expect(bytes).toBeLessThanOrEqual(64 * 1024 * 1024);
    expect(size).toBeLessThan(100);
    expect(size).toBeGreaterThan(40);
    // The newest entries survive, the oldest were evicted.
    expect(await h.get("/big-99")).not.toBeNull();
    expect(await h.get("/big-0")).toBeNull();
  });

  it("weighs an entry by its Buffers and strings", () => {
    expect(__test.approxBytes(page(100))).toBeGreaterThan(100 * 1024);
    expect(__test.approxBytes({ s: "x".repeat(1000) })).toBeGreaterThanOrEqual(2000);
  });
});
