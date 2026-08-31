// Die kuratierten Ziele in der Nähe eines Punktes — für den „Antwort zuerst"-Block auf den
// Vertikalen-Hubs (components/seo/HubNearby): Gipfel, Strände, Skigebiete.
//
// Warum eine Route und kein Import im Browser: die kuratierten Datensätze
// (lib/mountains-data.ts ~47 KB, lib/travel-data.ts deutlich mehr) müssten sonst JEDEM
// Besucher eines Hubs mitgeschickt werden, nur um acht Zeilen daraus zu zeigen. Der
// Abstandsvergleich läuft deshalb hier, und über die Leitung geht nur das Ergebnis.
//
// Deterministisch für eine Koordinate, und die Datensätze ändern sich nur beim Bauen — also
// lange am Rand zwischenspeichern. Die Koordinaten kommen vom Client bereits gerundet
// (drei Nachkommastellen ≈ 100 m); das genügt für „was ist in der Nähe" und hält die Zahl
// der Cache-Schlüssel klein.
import { withApiCounter } from "@/lib/api-stats";
import { nearbyMountains } from "@/lib/seo/mountains";
import { nearbyDestinations } from "@/lib/seo/curated";
import { curatedSlug } from "@/lib/seo/curated";
import { distanceKm } from "@/lib/travel";
import { finiteNum, jsonError } from "../../_upstream";

const CACHE = "public, max-age=600, s-maxage=86400, stale-while-revalidate=86400";
const MAX_N = 12;

/** Was der Block anzeigt — bewusst nicht der ganze Datensatz-Eintrag. */
interface NearItem {
  slug: string;
  name: string;
  countryCode: string;
  km: number;
  /** Nur bei Gipfeln: die Höhe in Metern. */
  elevationM?: number;
}

const KINDS = new Set(["summit", "beach", "ski"]);

async function __GET(req: Request): Promise<Response> {
  const u = new URL(req.url);
  const kind = (u.searchParams.get("kind") ?? "").trim();
  if (!KINDS.has(kind)) return jsonError("bad_request", 400);

  const lat = finiteNum(u.searchParams.get("lat"));
  const lon = finiteNum(u.searchParams.get("lon"));
  if (lat == null || lon == null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return jsonError("bad_request", 400);
  }
  const nRaw = Number(u.searchParams.get("n"));
  const n = Number.isFinite(nRaw) && nRaw >= 1 ? Math.min(MAX_N, Math.round(nRaw)) : 8;

  let items: NearItem[];
  if (kind === "summit") {
    items = nearbyMountains(lat, lon, n).map((m) => ({
      slug: m.slug,
      name: m.name,
      countryCode: m.countryCode,
      km: m.km,
      elevationM: m.summitM,
    }));
  } else {
    // nearbyDestinations liefert die Ziele bereits nach Abstand sortiert, aber ohne die
    // Zahl — die rechnen wir hier nach, damit der Block sie anzeigen kann.
    items = nearbyDestinations(kind as "beach" | "ski", lat, lon, n).map((d) => ({
      slug: curatedSlug(d.name),
      name: d.name,
      countryCode: d.countryCode,
      km: Math.round(distanceKm(lat, lon, d.lat, d.lon)),
    }));
  }

  return Response.json({ items }, { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("hubs/nearby", "GET", __GET);
