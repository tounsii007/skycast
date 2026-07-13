import { describe, it, expect, vi, afterEach } from "vitest";

// dbConfig/serverConfig are read from env at module load, so each env permutation needs a
// fresh module copy.
async function load(env: Record<string, string> = {}) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import("./env");
}

afterEach(() => vi.unstubAllEnvs());

describe("db/env — defaults with no environment", () => {
  it("uses the local-dev fallbacks (match docker-compose)", async () => {
    const { dbConfig, serverConfig } = await load();
    expect(dbConfig).toMatchObject({
      host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast",
      poolMax: 10, ssl: false, url: "",
    });
    expect(serverConfig).toMatchObject({ appPort: 3000, frontendPort: 8080, instances: 1, instanceId: "app-1" });
  });
});

describe("int parser (via POSTGRES_PORT / POSTGRES_POOL_MAX)", () => {
  it("parses a valid integer", async () => {
    expect((await load({ POSTGRES_PORT: "6543" })).dbConfig.port).toBe(6543);
  });
  it("truncates a float", async () => {
    expect((await load({ POSTGRES_PORT: "12.9" })).dbConfig.port).toBe(12);
  });
  it("falls back on non-numeric / empty", async () => {
    expect((await load({ POSTGRES_PORT: "abc" })).dbConfig.port).toBe(5432);
    expect((await load({ POSTGRES_PORT: "" })).dbConfig.port).toBe(5432);
  });
});

describe("bool parser (via POSTGRES_SSL)", () => {
  it("treats 1/true/yes/on (any case) as true", async () => {
    for (const v of ["1", "true", "TRUE", "yes", "On"]) {
      expect((await load({ POSTGRES_SSL: v })).dbConfig.ssl, v).toBe(true);
    }
  });
  it("treats everything else as false", async () => {
    for (const v of ["0", "false", "no", "off", "maybe"]) {
      expect((await load({ POSTGRES_SSL: v })).dbConfig.ssl, v).toBe(false);
    }
    expect((await load()).dbConfig.ssl).toBe(false); // default
  });
});

describe("str parser + DATABASE_URL precedence", () => {
  it("uses a provided string, falls back on empty", async () => {
    expect((await load({ POSTGRES_HOST: "db.internal" })).dbConfig.host).toBe("db.internal");
    expect((await load({ POSTGRES_HOST: "" })).dbConfig.host).toBe("localhost");
  });
  it("DATABASE_URL passes through verbatim when set (managed-DB precedence)", async () => {
    const url = "postgres://u:p@h:5432/d";
    expect((await load({ DATABASE_URL: url })).dbConfig.url).toBe(url);
  });
});
