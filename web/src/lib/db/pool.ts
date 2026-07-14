// One shared Postgres connection pool per server process. Each app instance
// (container) opens its own pool to the shared database, so N instances read the
// place data in real time over a bounded number of connections.
//
// SERVER-ONLY: never import from a "use client" module.
import { Pool, type QueryResultRow } from "pg";
import { dbConfig } from "./env";

let _pool: Pool | null = null;

/** The process-wide pool, created lazily on first use. */
export function getPool(): Pool {
  if (_pool) return _pool;
  // Validate the server cert by default when TLS is on; only skip for an explicit self-signed opt-in.
  const ssl = dbConfig.ssl ? { rejectUnauthorized: !dbConfig.sslInsecure } : undefined;
  // Bound every wait so an unreachable/slow DB (e.g. an offline build container, where
  // POSTGRES_HOST is a localhost with nothing listening) fails fast instead of hanging
  // the caller forever. node-postgres defaults connectionTimeoutMillis/query_timeout to
  // 0 (wait indefinitely) — SSG "page data" collection would otherwise stall the build.
  const timeouts = { connectionTimeoutMillis: 5000, query_timeout: 15000, statement_timeout: 15000 };
  _pool = dbConfig.url
    ? new Pool({ connectionString: dbConfig.url, max: dbConfig.poolMax, ssl, ...timeouts })
    : new Pool({
        host: dbConfig.host,
        port: dbConfig.port,
        database: dbConfig.database,
        user: dbConfig.user,
        password: dbConfig.password,
        max: dbConfig.poolMax,
        ssl,
        ...timeouts,
      });
  // A pooled client erroring in the background must never crash the process.
  _pool.on("error", (err) => {
    console.error("[db] idle client error:", err.message);
  });
  return _pool;
}

/** Run a parameterised query and return the typed rows. */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: ReadonlyArray<unknown>,
): Promise<T[]> {
  const res = await getPool().query<T>(text, params as unknown[]);
  return res.rows;
}

/** Close the pool (graceful shutdown / tests). */
export async function closePool(): Promise<void> {
  if (_pool) {
    await _pool.end();
    _pool = null;
  }
}
