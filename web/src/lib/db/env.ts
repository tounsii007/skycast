// Central, typed configuration read from the environment (server-only). Covers the
// Postgres connection plus the per-instance server / frontend ports and the
// multi-instance topology the production deployment uses. Read once at module load.
//
// Every value has a sensible default so the app boots in local dev without a .env;
// production overrides them via the container environment (see docker-compose.yml
// and .env.example).

function str(name: string, fallback: string): string {
  const v = process.env[name];
  return v == null || v === "" ? fallback : v;
}
function int(name: string, fallback: number): number {
  const v = process.env[name];
  if (v == null || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}
function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v == null || v === "") return fallback;
  return /^(1|true|yes|on)$/i.test(v);
}

/** Postgres connection settings. `DATABASE_URL`, when set, takes precedence over
 *  the discrete parts (handy for managed-DB providers). */
export const dbConfig = {
  url: process.env.DATABASE_URL || "",
  host: str("POSTGRES_HOST", "localhost"),
  port: int("POSTGRES_PORT", 5432),
  // Defaults MUST match docker-compose.yml's ${POSTGRES_*:-skycast} fallbacks, so a
  // plain `docker compose up postgres` + `next dev/build` on the host just works.
  database: str("POSTGRES_DB", "skycast"),
  user: str("POSTGRES_USER", "skycast"),
  password: str("POSTGRES_PASSWORD", "skycast"),
  /** Max pooled connections PER app instance. With N instances the DB sees up to
   *  N × poolMax, so size it against the server's max_connections. */
  poolMax: int("POSTGRES_POOL_MAX", 10),
  ssl: bool("POSTGRES_SSL", false),
} as const;

/** Per-instance server + multi-instance topology. */
export const serverConfig = {
  /** Port THIS Next server instance listens on (inside its container). */
  appPort: int("APP_PORT", 3000),
  /** Public port the reverse proxy / load balancer exposes to the browser. */
  frontendPort: int("FRONTEND_PORT", 8080),
  /** How many app server instances the deployment runs (compose replicas). */
  instances: int("APP_INSTANCES", 1),
  /** Stable id for THIS instance (logging / sticky routing). */
  instanceId: str("INSTANCE_ID", "app-1"),
} as const;
