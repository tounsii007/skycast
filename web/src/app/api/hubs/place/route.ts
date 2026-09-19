// Der fertig gerechnete und fertig uebersetzte Ortsblock fuer die Hubs /pollen und
// /air-quality (components/seo/HubPlaceNow). Begruendung der Bauform: lib/seo/hub-place-block.
//
// Der ORTSNAME ist der des GEWAEHLTEN Ortes — nicht der des naechsten Eintrags im
// Ortsverzeichnis.
//
// Bis zum 19.09.2026 loeste ihn diese Route selbst aus den Koordinaten auf
// (nearestCityToCoord). Die Begruendung dafuer war die richtige Sorge — der Name soll in der
// Sprache der Seite stehen und kein freier Text des Clients sein — aber die Umsetzung
// beantwortete eine andere Frage als die Seite stellt. nearestCityToCoord liefert den
// naechstgelegenen DATENSATZ, und das ist bei einer Stadt oft ein Stadtteil oder der Nachbarort:
// fuer 50,8021 / 8,7667 („Marburg an der Lahn") antwortete die Route „Südviertel", fuer andere
// Koordinaten „Ortenberg". Die Ueberschrift derselben Seite sagte „Marburg an der Lahn", die
// Verweiszeile ebenso — und mitten darin ein Satz mit einem dritten Namen. Auf einer Seite, die
// eine Auskunft ueber DEINEN Ort verspricht, ist das kein Schoenheitsfehler.
//
// Jetzt schickt der Client Namen und Laenderkennung des gewaehlten Ortes, und die Route bildet
// daraus GENAU DENSELBEN Ausdruck, den die Ueberschrift bildet: localizedCity(name, lang, cc)
// — siehe components/shell/PageHeading. Damit ist die Gleichheit nicht zugesichert, sondern
// konstruiert. Beide urspruenglichen Sorgen bleiben gewahrt: lokalisiert wird weiterhin hier,
// und der Name geht durch `safeName` (Laengenschnitt, keine Steuerzeichen, keine spitzen
// Klammern). Fehlt er, bleibt es beim alten Weg ueber die Koordinaten.
//
// Koordinaten kommen vom Client bereits grob gerundet (coarsenCoord, ~100 m). Das genuegt
// fuer „wie ist es hier" und haelt die Zahl der Cache-Schluessel klein.
import { withApiCounter } from "@/lib/api-stats";
import { nearestCityToCoord } from "@/lib/db/seo";
import { localizedCity } from "@/lib/place-i18n";
import { pollenHubBlock, airHubBlock } from "@/lib/seo/hub-place-block";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { finiteNum, jsonError } from "../../_upstream";

// Kurz am Rand, lange mit Revalidierung: die Messung wandert stuendlich, der Block darf sie
// nicht ueberholen — aber zwei Besucher derselben Stadt sollen den Upstream nicht zweimal
// kosten.
const CACHE = "public, max-age=300, s-maxage=900, stale-while-revalidate=3600";

/**
 * Der mitgeschickte Ortsname, auf das Mass zurechtgeschnitten, das ein Ortsname braucht.
 *
 * Er wird ausschliesslich als Textknoten gerendert (React maskiert), trotzdem gilt hier die
 * engere Regel: nichts, was in einem Satz wie eine Auszeichnung aussehen koennte, und nichts,
 * was laenger ist als der laengste echte Ortsname. „Llanfairpwllgwyngyllgogerychwyrndrobwll-
 * llantysiliogogogoch" hat 58 Zeichen; 80 laesst Raum fuer Zusaetze wie „an der Lahn".
 */
function safeName(raw: string | null): string {
  const s = (raw ?? "").normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, "").trim();
  if (!s || s.length > 80) return "";
  if (/[<>{}\\]|https?:/i.test(s)) return "";
  return s;
}

/** ISO-3166-alpha-2, sonst nichts — localizedCity schlaegt damit die Exonym-Tabelle auf. */
function safeCc(raw: string | null): string {
  const s = (raw ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(s) ? s : "";
}

async function __GET(req: Request): Promise<Response> {
  const u = new URL(req.url);
  const kind = (u.searchParams.get("kind") ?? "").trim();
  if (kind !== "pollen" && kind !== "air-quality") return jsonError("bad_request", 400);

  const lat = finiteNum(u.searchParams.get("lat"));
  const lon = finiteNum(u.searchParams.get("lon"));
  if (lat == null || lon == null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return jsonError("bad_request", 400);
  }
  const langRaw = (u.searchParams.get("lang") ?? "").trim();
  const lang: PageLang = (SEO_LANGS as readonly string[]).includes(langRaw) ? (langRaw as PageLang) : "en";

  const picked = safeName(u.searchParams.get("name"));
  const cc = safeCc(u.searchParams.get("cc"));

  // Kein Treffer im Ortsverzeichnis (offene See, Wueste) → der Satz nennt keinen Ort, sondern
  // faellt auf den generischen Fall zurueck; die Kacheln stimmen trotzdem.
  let city = "";
  if (picked) {
    city = localizedCity(picked, lang, cc);
  } else {
    try {
      const near = await nearestCityToCoord(lat, lon);
      if (near) city = localizedCity(near.name, lang, near.countryCode);
    } catch {
      /* Ortsverzeichnis nicht erreichbar → ohne Namen weiter */
    }
  }

  const block = kind === "pollen" ? await pollenHubBlock(lat, lon, lang, city) : await airHubBlock(lat, lon, lang, city);
  // null heisst: hier gibt es nichts Belastbares zu zeigen (keine CAMS-Abdeckung, Upstream
  // tot). Kein Fehler — der Block blendet sich beim Client einfach nicht ein.
  return Response.json({ block }, { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
//
// BEWUSST OHNE coordCached: dessen Schluessel besteht nur aus lat/lon (+tz) — `kind` und
// `lang` stehen nicht darin. Ein deutscher Pollenblock wuerde also an eine franzoesische
// Luftqualitaetsanfrage derselben Koordinate ausgeliefert. Die Entlastung des Upstreams
// leisten hier ohnehin getAirExtCached und der fetch-Cache von Next; die Antwort selbst
// haengt am Rand-Cache, und der schluesselt auf die volle URL.
export const GET = withApiCounter("hubs/place", "GET", __GET);
