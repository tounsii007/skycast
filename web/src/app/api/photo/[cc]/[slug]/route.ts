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
import { type HeroFormat, isHeroWidth, negotiateFormat, widthVariant } from "@/lib/images/variants";

/** Ein Ortsfoto aendert sich unter seiner Adresse nie — die Adresse traegt die Orts-Id, und ein
 *  Wechsel des Bildes laeuft ueber `invalidateHeroImage`, nicht ueber dieselbe Adresse. */
const PHOTO_CACHE = "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400";

/**
 * WARUM DIESE ANTWORT `Vary: Accept` TRAGEN MUSS.
 *
 * Seit dem 12.10.2026 haengt der INHALT dieser Antwort am `Accept` des Anfragenden: derselbe
 * Pfad liefert einem heutigen Browser WebP oder AVIF und einem alten JPEG (siehe
 * `negotiateFormat` in lib/images/variants). Ohne diesen Kopf darf jeder Zwischenspeicher —
 * der Browser selbst, ein spaeteres CDN, ein Unternehmensproxy — die erste Antwort an alle
 * weiterreichen, und dann bekommt irgendwann ein Browser ohne AVIF genau das AVIF und zeigt
 * ein kaputtes Hero.
 *
 * Dass der Schluessel damit feiner wird, ist der Preis und hier tragbar: einen gemeinsamen
 * Zwischenspeicher gibt es vor diesem Server ohnehin nicht (kein CDN), und im Browser des
 * einzelnen Besuchers aendert sich sein eigener `Accept` nicht.
 */
const PHOTO_VARY = "Accept";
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

/**
 * Einen Versuch beim Anbieter — die Adresse bauen, pruefen, holen.
 *
 * Als eigene Funktion, weil es sie ZWEIMAL braucht: einmal mit dem ausgehandelten Format und,
 * wenn das schiefgeht, einmal schlicht (siehe Rueckfall unten).
 */
async function fetchUpstream(
  image: { provider: Parameters<typeof widthVariant>[0]; imageUrl: string },
  width: number,
  format: HeroFormat,
): Promise<Response | null> {
  const target = allowed(widthVariant(image.provider, image.imageUrl, width, format));
  if (!target) return null;
  try {
    return await fetch(target, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      // Wikimedia verlangt eine sprechende Kennung mit Kontakt (User-Agent-Policy); Pexels
      // stoert sie nicht.
      headers: { "user-agent": "WeathervioBot/1.0 (https://weathervio.com/contact; info@weathervio.com)" },
      cache: "no-store",
    });
  } catch {
    return null;
  }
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

  const width = requestedWidth(req.url);
  // Das Format entscheidet der Browser mit seinem eigenen `Accept` — siehe `negotiateFormat`.
  // Ein alter Browser, der nichts Modernes zusagt, bekommt hier "jpeg" und damit genau den
  // Weg, den es vor dem 12.10.2026 fuer alle gab.
  const format = negotiateFormat(req.headers.get("accept"));

  let res = await fetchUpstream(image, width, format);
  let served = format;

  // DER RUECKFALL, und warum er NICHT nur Hoeflichkeit ist.
  //
  // Die sparsame Adresse traegt zwei Zutaten, die der Anbieter kennen muss: das `qlow-`-Praefix
  // und ggf. ein angehaengtes `.webp`. Beide sind gemessen (12.10.2026) und beide koennen uns
  // der Anbieter eines Tages wegnehmen, ohne zu fragen. Faellt eine davon weg, antwortet
  // Commons mit 404 — und ohne diesen Zweig liefe das in den Pfad DARUNTER, der ein 404 als
  // "Bild ist weg" liest und den Eintrag per `invalidateHeroImage` wegwirft. Aus einer
  // Formatfrage wuerde so ein stiller Datenverlust ueber den ganzen Bestand.
  //
  // Darum: bei allem, was nicht 2xx ist, EINMAL die schlichte Adresse. Erst wenn auch die
  // nichts liefert, ist das Bild wirklich weg.
  if (format !== "jpeg" && (!res || !res.ok)) {
    res = await fetchUpstream(image, width, "jpeg");
    served = "jpeg";
  }

  if (!res) {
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
      // Die BREITE steht in der Abfrage und haelt sich damit von selbst auseinander; das
      // FORMAT steht im `Accept` und tut das nicht — dafuer ist dieser Kopf da.
      vary: PHOTO_VARY,
      // Die drei Hinweise sind reine Fehlersuche und kosten nichts: sie beantworten die drei
      // Fragen, die man an diese Route stellt, ohne das Bild herunterzuladen — welche Stufe,
      // welcher Anbieter, und welches Format am Ende wirklich gewaehlt wurde (das kann nach
      // dem Rueckfall oben ein anderes sein als das ausgehandelte).
      "x-hero-width": String(width),
      "x-hero-provider": image.provider,
      "x-hero-format": served,
    },
  });
}

export const GET = withApiCounter("photo", "GET", __GET);
