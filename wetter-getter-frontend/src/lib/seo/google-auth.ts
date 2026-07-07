import "server-only";
// Google service-account auth WITHOUT any SDK dependency — a signed JWT (RS256) is
// exchanged for an OAuth2 access token at the Google token endpoint. Used by the Search
// Console client. Dependency-free (node:crypto + fetch) so the image gains no npm weight.
//
// Config: GSC_SERVICE_ACCOUNT_JSON = the service-account key JSON, either raw or base64
// (base64 is safer in env files — no newline/quote escaping). Returns null when unset so
// every caller degrades to "GSC not configured" instead of throwing.
import { createSign } from "node:crypto";

interface ServiceAccount {
  client_email: string;
  private_key: string;
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";

/** Parse GSC_SERVICE_ACCOUNT_JSON (raw JSON or base64-of-JSON) → {client_email, private_key}, or null. */
function readServiceAccount(): ServiceAccount | null {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  let text = raw;
  if (!raw.startsWith("{")) {
    try {
      text = Buffer.from(raw, "base64").toString("utf8");
    } catch {
      return null;
    }
  }
  try {
    const j = JSON.parse(text) as ServiceAccount;
    if (!j.client_email || !j.private_key) return null;
    // Env-stored keys often have literal "\n" instead of real newlines — normalize.
    j.private_key = j.private_key.replace(/\\n/g, "\n");
    return j;
  } catch {
    return null;
  }
}

const b64url = (b: Buffer | string) =>
  (Buffer.isBuffer(b) ? b : Buffer.from(b)).toString("base64url");

// Cache the access token in-process until shortly before it expires.
let cached: { token: string; exp: number } | null = null;

/** Whether Search Console access is configured at all (service account + property set). */
export function gscConfigured(): boolean {
  return !!process.env.GSC_SERVICE_ACCOUNT_JSON && !!process.env.GSC_SITE_URL;
}

/** A valid Google OAuth2 access token for the webmasters (Search Console) read scope, or
 *  null when unconfigured. `nowSec` is injectable so JWT timing is deterministic in tests. */
export async function getGscAccessToken(nowSec = Math.floor(Date.now() / 1000)): Promise<string | null> {
  if (cached && cached.exp - 60 > nowSec) return cached.token;
  const sa = readServiceAccount();
  if (!sa) return null;

  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );
  const signingInput = `${header}.${claim}`;
  const signature = createSign("RSA-SHA256").update(signingInput).sign(sa.private_key);
  const assertion = `${signingInput}.${b64url(signature)}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!res.ok) {
    throw new Error(`Google token exchange failed: ${res.status} ${await res.text().catch(() => "")}`);
  }
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: nowSec + (j.expires_in ?? 3600) };
  return j.access_token;
}
