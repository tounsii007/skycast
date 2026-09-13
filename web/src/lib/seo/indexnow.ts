// IndexNow — instant URL submission to Bing / Yandex / Seznam (and, increasingly,
// signals Google reads via the shared protocol). A new domain's biggest problem is
// getting 5M URLs crawled at all; IndexNow lets us PUSH changed URLs the moment they
// publish instead of waiting to be pulled.
//
// Setup: set INDEXNOW_KEY to a 8–128 char hex string. The key is served at
// /indexnow-key.txt (see app/indexnow-key.txt/route.ts) and referenced via
// `keyLocation`, so the key file can live at a fixed, non-root path.
import { SITE_URL } from "@/lib/site";

// Trimmed: a value pasted into .env often carries a trailing newline / stray spaces,
// which would otherwise fail the strict key regex and silently disable IndexNow.
export const INDEXNOW_KEY = (process.env.INDEXNOW_KEY ?? "").trim();
export const indexNowConfigured = (): boolean => /^[a-zA-Z0-9-]{8,128}$/.test(INDEXNOW_KEY);

/** Absolute URL of the key file (referenced in every submission as `keyLocation`). */
export function indexNowKeyLocation(): string {
  return `${SITE_URL}/indexnow-key.txt`;
}

export interface IndexNowResult {
  ok: boolean;
  status: number;
  submitted: number;
  skipped?: string;
}

/** Submit up to 10,000 URLs (protocol cap) to the IndexNow API in one batch. URLs must
 *  be absolute and on SITE_URL's host. No-op (skipped) when INDEXNOW_KEY is unset. */
export async function submitIndexNow(urls: string[]): Promise<IndexNowResult> {
  if (!indexNowConfigured()) return { ok: false, status: 0, submitted: 0, skipped: "INDEXNOW_KEY unset" };
  const origin = new URL(SITE_URL).origin; // protocol + host, e.g. https://weathervio.com
  const host = new URL(SITE_URL).host;
  // De-dupe + keep only URLs on the EXACT same origin (IndexNow rejects cross-host lists;
  // a http:// URL for an https property is equally invalid, so match protocol too).
  const urlList = Array.from(new Set(urls))
    .filter((u) => {
      try {
        return new URL(u).origin === origin;
      } catch {
        return false;
      }
    })
    .slice(0, 10_000);
  if (urlList.length === 0) return { ok: false, status: 0, submitted: 0, skipped: "no valid same-host URLs" };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: indexNowKeyLocation(), urlList }),
  });
  // 200 = accepted, 202 = accepted (async). Anything else is a failure worth surfacing.
  const ok = res.status === 200 || res.status === 202;
  // Every outcome is logged, successes included: until 13.09.2026 only thrown errors reached the
  // log, so "no IndexNow line" could not tell "never called" from "called and accepted".
  // 400 malformed · 403 key not valid · 422 URL not on host · 429 too many submissions.
  const line = `[indexnow] status=${res.status} submitted=${urlList.length} host=${host}`;
  if (ok) {
    console.info(line);
  } else {
    const body = (await res.text().catch(() => "")).trim().slice(0, 300);
    console.warn(body ? `${line} body=${JSON.stringify(body)}` : line);
  }
  return { ok, status: res.status, submitted: urlList.length };
}
