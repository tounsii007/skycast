/** Allow browser requests from the application's origin and callers without browser metadata. */
export function isSameRequestOrigin(request: Request, trustProxy: boolean): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite !== null && fetchSite !== "same-origin") return false;

  const source = request.headers.get("origin") ?? request.headers.get("referer");
  if (source === null) return true;

  try {
    const url = new URL(request.url);
    const forwardedHost = trustProxy ? request.headers.get("x-forwarded-host") : null;
    const forwardedProto = trustProxy ? request.headers.get("x-forwarded-proto") : null;
    const host = forwardedHost ?? request.headers.get("host") ?? url.host;
    const protocol = forwardedProto === null ? url.protocol : `${forwardedProto}:`;
    if (!host || /[\s,/\\@?#]/.test(host) || (protocol !== "https:" && protocol !== "http:")) return false;
    const stated = new URL(source);
    return stated.protocol === protocol && stated.origin === new URL(`${protocol}//${host}`).origin;
  } catch {
    return false;
  }
}
