import "server-only";

const token = (process.env.SKYCAST_INTERNAL_API_TOKEN ?? "").trim();
const auth: Record<string, string> = token
  ? { "x-skycast-internal-token": token }
  : {};

export const INTERNAL_API_CONFIGURED = token.length > 0;
export const INTERNAL_AUTH_HEADERS = Object.freeze(auth);
export const INTERNAL_ACCEPT_HEADERS = Object.freeze({
  ...auth,
  accept: "application/json",
});
export const INTERNAL_JSON_HEADERS = Object.freeze({
  ...auth,
  "content-type": "application/json",
});
