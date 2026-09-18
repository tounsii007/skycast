// Der fertig gerechnete und fertig uebersetzte Ortsblock fuer die Hubs /pollen und
// /air-quality (components/seo/HubPlaceNow). Begruendung der Bauform: lib/seo/hub-place-block.
//
// Der ORTSNAME wird hier serverseitig aufgeloest (nearestCityToCoord + localizedCity), nicht
// vom Browser mitgeschickt: erstens steht er dann in derselben Sprache und Schreibweise wie
// auf der Zielseite (auf /ar/pollen sonst lateinisch), zweitens waere ein vom Client frei
// gewaehlter Name unkontrollierter Text in einem Satz, den die Seite als eigene Aussage
// zeigt.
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

  // Kein Treffer im Ortsverzeichnis (offene See, Wueste) → der Satz nennt keinen Ort, sondern
  // faellt auf den generischen Fall zurueck; die Kacheln stimmen trotzdem.
  let city = "";
  try {
    const near = await nearestCityToCoord(lat, lon);
    if (near) city = localizedCity(near.name, lang, near.countryCode);
  } catch {
    /* Ortsverzeichnis nicht erreichbar → ohne Namen weiter */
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
