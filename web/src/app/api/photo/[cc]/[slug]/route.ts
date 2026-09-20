// SAME-ORIGIN BILDPROXY fuer die Hero-Ortsfotos.
//
// WARUM ES IHN GIBT. §48 verlangt "keine unnoetigen Drittanbieterrequests direkt aus dem
// Browser", und die CSP dieses Projekts ist genau darauf gebaut: `connect-src` und `img-src`
// kollabieren auf 'self', weil jede Karte, jede Flagge und jeder Wetterabruf serverseitig durch
// eigene /api/*-Routen laeuft (siehe next.config.ts). Ein `<img src="https://images.pexels.com/…">`
// waere die erste Ausnahme davon — und wuerde jedem Besucher der Ortsseite eine Anfrage an einen
// Dritten mit Referer und IP schicken.
//
// WARUM ER KEIN OFFENES RELAIS IST. Die Adresse traegt NICHT das Ziel, sondern den ORTSSCHLUESSEL
// (`/api/photo/de/marburg`). Was
// geholt wird, entscheidet allein die eigene Ablage: nur eine Adresse, die der Resolver selbst
// gefunden, bewertet und gespeichert hat, kann hier ueberhaupt abgerufen werden. Die
// Host-Pruefung darunter ist die zweite Sperre fuer den Fall, dass je ein Eintrag mit fremder
// Adresse in die Ablage geraet.
import { withApiCounter } from "@/lib/api-stats";
import { getHeroImage, invalidateHeroImage } from "@/lib/images/store";
import { isHeroWidth, widthVariant } from "@/lib/images/variants";

/** Ein Ortsfoto aendert sich unter seiner Adresse nie — die Adresse traegt die Orts-Id, und ein
 *  Wechsel des Bildes laeuft ueber `invalidateHeroImage`, nicht ueber dieselbe Adresse. */
const PHOTO_CACHE = "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400";
const UPSTREAM_TIMEOUT_MS = 8000;

/**
 * Die Hosts, von denen ueberhaupt geholt werden darf.
 *
 * Zweite Sperre, nicht die erste (siehe Kopf). Exakte Hosts, keine Wildcards: ein
 * `.endsWith(".pexels.com")` haette `evil-pexels.com` durchgelassen, und eine Subdomain, die
 * spaeter dazukommt, soll eine bewusste Zeile sein.
 */
const ALLOWED_HOSTS = new Set([
  "images.pexels.com",
  // Wikimedia liefert Bilder ueber ZWEI Hosts, und welchen, entscheidet die API selbst: ein
  // skaliertes Vorschaubild kommt von `thumb.`, ein unskaliert durchgereichtes Original von
  // `upload.`. Gemessen am 20.09.2026 an der Geosuche fuer Marburg — in derselben Antwort
  // standen beide. Nur `upload.` zu erlauben hiess: jedes skalierte Bild, also der Regelfall,
  // scheiterte am eigenen Proxy mit 502 (`forbidden_upstream`).
  "thumb.wikimedia.org",
  "upload.wikimedia.org",
]);

function allowed(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return null;
    return ALLOWED_HOSTS.has(u.hostname) ? u : null;
  } catch {
    return null;
  }
}

/** Die Breite aus der Abfrage. Nur die angebotenen Stufen — jede andere waere ein eigener
 *  Cache-Eintrag und ein kostenloser Rechenauftrag beim Anbieter. */
function requestedWidth(url: string): number {
  const w = Number(new URL(url).searchParams.get("w"));
  return isHeroWidth(w) ? w : 1280;
}

/** Der Ortsschluessel aus den beiden Pfadsegmenten. Siehe PlaceKey in lib/images/types. */
function placeKeyOf(cc: string, slug: string): string | null {
  const a = decodeURIComponent(cc ?? "").trim().toLowerCase();
  const b = decodeURIComponent(slug ?? "").trim().toLowerCase();
  // Eng gefasst: ein Laendercode sind zwei Buchstaben, ein Slug ist das, was die URL der
  // Seite auch traegt. Alles andere ist kein Schluessel, den dieses Haus je vergeben hat.
  if (!/^[a-z]{2}$/.test(a)) return null;
  if (!/^[a-z0-9-]{1,120}$/.test(b)) return null;
  return `${a}:${b}`;
}

async function __GET(req: Request, ctx: { params: Promise<{ cc: string; slug: string }> }): Promise<Response> {
  const { cc, slug } = await ctx.params;
  const placeKey = placeKeyOf(cc, slug);
  if (!placeKey) {
    return new Response("bad_request", { status: 400, headers: { "cache-control": "no-store" } });
  }

  const { image } = await getHeroImage(placeKey);
  if (!image) {
    // Kein Bild heisst hier wirklich "kein Bild" — der Hero zeigt dann den Wetterverlauf und
    // fragt gar nicht erst. Ein 404 ist die ehrliche Antwort; er darf kurz gecacht werden,
    // damit ein Crawler ihn nicht dauernd neu stellt.
    return new Response("not_found", {
      status: 404,
      headers: { "cache-control": "public, max-age=300" },
    });
  }

  const target = allowed(widthVariant(image.provider, image.imageUrl, requestedWidth(req.url)));
  if (!target) {
    return new Response("forbidden_upstream", { status: 502, headers: { "cache-control": "no-store" } });
  }

  let res: Response;
  try {
    res = await fetch(target, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      // Wikimedia verlangt eine sprechende Kennung mit Kontakt (User-Agent-Policy); Pexels
      // stoert sie nicht.
      headers: { "user-agent": "WeathervioBot/1.0 (https://weathervio.com/contact; info@weathervio.com)" },
      cache: "no-store",
    });
  } catch {
    return new Response("upstream_timeout", { status: 504, headers: { "cache-control": "no-store" } });
  }

  if (res.status === 404 || res.status === 410) {
    // "Wenn Bild URL nicht mehr gueltig ist: invalid markieren und spaeter neu aufloesen" (§36).
    await invalidateHeroImage(placeKey);
    return new Response("gone", { status: 404, headers: { "cache-control": "no-store" } });
  }
  if (!res.ok || !res.body) {
    return new Response("upstream_error", { status: 502, headers: { "cache-control": "no-store" } });
  }

  const type = res.headers.get("content-type") ?? "";
  // Ein Anbieter, der auf eine Bildadresse HTML antwortet (Fehlerseite, Einwilligungsabfrage),
  // darf nicht als Bild durchgereicht werden.
  if (!type.startsWith("image/")) {
    return new Response("not_an_image", { status: 502, headers: { "cache-control": "no-store" } });
  }

  return new Response(res.body, {
    status: 200,
    headers: {
      "content-type": type,
      "cache-control": PHOTO_CACHE,
      // Damit ein Zwischenspeicher die Breiten auseinanderhaelt, falls je jemand `Vary`
      // braucht — die Breite steht in der Abfrage, also reicht der Standard; der Hinweis
      // bleibt fuer die Fehlersuche.
      "x-hero-width": String(requestedWidth(req.url)),
      "x-hero-provider": image.provider,
    },
  });
}

export const GET = withApiCounter("photo", "GET", __GET);
