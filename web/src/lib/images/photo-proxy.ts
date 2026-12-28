import "server-only";

const PHOTO_HOSTS = new Set(["images.pexels.com", "thumb.wikimedia.org", "upload.wikimedia.org"]);
const RASTER_TYPES = new Set(["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"]);
const REDIRECT_STATUS = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECTS = 3;
const UPSTREAM_TIMEOUT_MS = 8000;

export function photoPlaceParts(cc: string, slug: string): { cc: string; slug: string } | null {
  try {
    const country = decodeURIComponent(cc).trim().toLowerCase();
    const place = decodeURIComponent(slug).trim().toLowerCase();
    return /^[a-z]{2}$/.test(country) && /^[a-z0-9-]{1,120}$/.test(place)
      ? { cc: country, slug: place }
      : null;
  } catch {
    return null;
  }
}

function approvedPhotoUrl(raw: string, base?: URL): URL | null {
  try {
    const url = new URL(raw, base);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && PHOTO_HOSTS.has(url.hostname)
      ? url
      : null;
  } catch {
    return null;
  }
}

export function discardPhotoBody(response: Response | null): void {
  void response?.body?.cancel().catch(() => {});
}

export async function fetchPhoto(raw: string, callerSignal: AbortSignal): Promise<Response> {
  let url = approvedPhotoUrl(raw);
  const signal = AbortSignal.any([callerSignal, AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)]);
  for (let redirects = 0; url && redirects <= MAX_REDIRECTS; redirects++) {
    const response = await fetch(url, {
      signal,
      redirect: "manual",
      cache: "no-store",
      headers: { "user-agent": "WeathervioBot/1.0 (https://weathervio.com/contact; info@weathervio.com)" },
    });
    if (!REDIRECT_STATUS.has(response.status)) return response;

    const location = response.headers.get("location");
    discardPhotoBody(response);
    url = location ? approvedPhotoUrl(location, url) : null;
  }
  return new Response(null, { status: 502 });
}

export function photoContentType(response: Response): string | null {
  const type = response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  return type && RASTER_TYPES.has(type) ? type : null;
}
