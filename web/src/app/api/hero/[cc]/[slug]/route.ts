// DIE HERO-AUFLOESUNG ALS JSON — fuer die Flaechen, die ihren Ort erst im Browser kennen.
//
// Die Ortsseite braucht diese Route nicht: dort steht der Ort in der URL, und `CityWeather`
// loest ihn serverseitig auf. Die UEBERSICHT dagegen zeigt den Ort des Besuchers, und den
// kennt erst der Client — nach der Geolokalisierung oder nach einer Suche. Sie holt sich die
// Auflösung also hier.
//
// Was hier NICHT passiert, ist eine Anbietersuche. Diese Route liest dieselbe Ablage wie der
// Server und antwortet in Millisekunden; kennt sie den Ort noch nicht, stoesst sie die Suche
// im Hintergrund an und antwortet "Wetterverlauf". Ein Besucher wartet nie auf Pexels (§8/§36).
//
// KEINE Bildadresse eines Dritten in der Antwort. `HeroResolution.src` zeigt immer auf den
// eigenen Bildproxy — der Browser erfaehrt gar nicht, wo das Foto herkommt (§48). Die
// Quellenangabe nennt Fotograf und Dienst, denn die MUSS sichtbar sein (§10); das ist ein
// Name und ein Link, keine Anfrage an einen Dritten.
import { withApiCounter } from "@/lib/api-stats";
import { countryName } from "@/lib/seo/country";
import { resolveLocationHero } from "@/lib/images/resolver";
import type { PlaceHint } from "@/lib/images/types";
import { isAutomatedAgent, lookupPolicy } from "@/lib/images/lookup-gate";

/**
 * Kurz zwischenspeichern, nicht lang.
 *
 * Die Antwort aendert sich genau einmal: wenn die Hintergrundsuche fuer diesen Ort fertig ist.
 * Fuenf Minuten heisst, dass ein Besucher, der einen noch unbekannten Ort als erster oeffnet,
 * das Foto beim naechsten Besuch sieht statt erst in einem halben Tag — und dass die Route
 * trotzdem nicht bei jedem Seitenwechsel neu gerechnet wird.
 */
const CACHE = "public, max-age=60, s-maxage=300, stale-while-revalidate=3600";

const HINTS = new Set<PlaceHint>(["beach", "coast", "mountain", "ski", "island", "desert", "lake"]);

/** "sankt-poelten" → "Sankt Poelten". Der Slug ist die sprachunabhaengige Form des Namens. */
function ausSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function clean(raw: string | null, max: number): string {
  return (raw ?? "").trim().slice(0, max);
}

async function __GET(req: Request, ctx: { params: Promise<{ cc: string; slug: string }> }): Promise<Response> {
  const { cc, slug } = await ctx.params;
  const a = decodeURIComponent(cc ?? "").trim().toLowerCase();
  const b = decodeURIComponent(slug ?? "").trim().toLowerCase();
  // Dieselbe enge Pruefung wie im Bildproxy: ein Laendercode sind zwei Buchstaben, ein Slug
  // ist das, was auch die URL der Seite traegt.
  if (!/^[a-z]{2}$/.test(a) || !/^[a-z0-9-]{1,120}$/.test(b)) {
    return Response.json({ type: "weather-fallback" }, { status: 400, headers: { "cache-control": "no-store" } });
  }

  const url = new URL(req.url);
  // `Number(null)` ist 0, nicht NaN: OHNE die Vorpruefung auf einen vorhandenen Wert wurde aus
  // einer Anfrage ohne Koordinaten der Punkt 0,0 im Golf von Guinea — und die Pruefung darunter
  // liess sie durch. Die Geosuche lief dann fuer einen Ort, den niemand gemeint hat, auf Kosten
  // des Anfragebudgets, und haette im schlimmsten Fall ein Bild von dort unter dem Schluessel
  // dieses Ortes abgelegt.
  const zahl = (name: string): number => {
    const raw = url.searchParams.get(name);
    return raw === null || raw.trim() === "" ? Number.NaN : Number(raw);
  };
  const lat = zahl("lat");
  const lon = zahl("lon");
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    // Ohne Koordinaten kann die Geosuche nicht laufen. Das ist kein Fehler — es heisst nur,
    // dass fuer einen noch unbekannten Ort nichts gefunden werden kann.
    return Response.json({ type: "weather-fallback" }, { headers: { "cache-control": CACHE } });
  }

  const hintRaw = clean(url.searchParams.get("hint"), 12) as PlaceHint;

  // ORT UND LAND KOMMEN AUS DEM PFAD, nicht aus der Anfrage — und das ist der Punkt.
  //
  // Der Aufrufer ist die Uebersicht, und die kennt ihren Ort so, wie der Geokode ihn in der
  // SPRACHE DES BESUCHERS geliefert hat: `/api/geocode?q=nurnberg&lang=de` antwortet mit
  // "Nürnberg" und "Deutschland". Damit ging die Commons-Suche als "Nürnberg Deutschland
  // skyline" hinaus statt als "Nuremberg Germany skyline" — gegen die ausdrueckliche Absicht
  // aus queries.ts, dass die Begriffe in JEDER Sprachfassung englisch sind.
  //
  // Schlimmer als die Begriffe ist die FOLGE: das Ergebnis liegt unter dem Ortsschluessel,
  // also entscheidet der ERSTE Besucher mit seiner Sprache, welches Foto alle anderen sehen.
  // Zwei Besucher, zwei Sprachen, ein Ort — und das Bild haengt davon ab, wer zuerst kam.
  //
  // Der Pfad traegt beides sprachunabhaengig: `<cc>/<slug>` ist genau die Form, die auch die
  // Ortsseite fuehrt. Was der Aufrufer schickt, wird zur ALIAS-Schreibweise: sie geht nicht in
  // die Suchbegriffe, aber in die Ortssignal-Pruefung, damit "Skyline von Nürnberg.jpg" nicht
  // an der Schreibweise scheitert.
  const gesendeterName = clean(url.searchParams.get("name"), 120);
  const gesendetesLand = clean(url.searchParams.get("country"), 80);
  const kanonischerName = ausSlug(b);
  const kanonischesLand = countryName(a.toUpperCase());

  // Ein Crawler, der nach einem kleinen Ort fragt, loest keine Suche aus (lookup-gate.ts).
  const population = Number(url.searchParams.get("pop")) || undefined;
  const politik = lookupPolicy({ population, automated: isAutomatedAgent(req.headers.get("user-agent")) });

  const hero = await resolveLocationHero({
    placeKey: `${a}:${b}`,
    name: kanonischerName || gesendeterName || b,
    nameAliases: gesendeterName && gesendeterName !== kanonischerName ? [gesendeterName] : undefined,
    country: kanonischesLand || gesendetesLand,
    countryCode: a.toUpperCase(),
    region: clean(url.searchParams.get("region"), 80) || undefined,
    lat,
    lon,
    population,
    hint: HINTS.has(hintRaw) ? hintRaw : undefined,
    lookup: politik,
  });

  // EINE VORLAEUFIGE ANTWORT WIRD NICHT ZWISCHENGESPEICHERT. Mit dem langen Cache-Kopf lag
  // "noch kein Bild" bis zu einer Stunde (stale-while-revalidate) in Browser und Zwischenspeicher,
  // waehrend das Foto laengst gefunden war — gemessen am 21.09.2026: 54 s nach dem Oeffnen der
  // Uebersicht antwortete die Route schon mit `photo`, die Seite zeigte weiter den Verlauf.
  //
  // Ebenso nicht die Absage an einen Automaten: die Antwort haengt am User-Agent, und ein
  // Zwischenspeicher gaebe sie sonst fuenf Minuten lang auch einem Menschen, der suchen lassen
  // duerfte.
  const kopf = hero.pending || (politik === "never" && hero.type !== "photo") ? "no-store" : CACHE;
  return Response.json(hero, { headers: { "cache-control": kopf } });
}

export const GET = withApiCounter("hero", "GET", __GET);
