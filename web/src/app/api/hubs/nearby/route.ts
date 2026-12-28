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
//
// Der Name kommt FERTIG in der Sprache der Seite (`lang`), aus denselben Tabellen, aus denen die
// Zielseite ihre H1 bildet. Der Block hatte Strände und Skigebiete nur über localizedCity benannt,
// und das kennt die Namenstabellen der Vertikalen nicht: auf /ar/beach-weather stand für einen
// Besucher in Hessen „Wangerooge · Katwijk · Noordwijk", obwohl alle drei eine arabische Zeile
// haben. Im Browser nachzuschlagen hiesse, die Strand-, Ski- und Gipfeltabellen jedem Hub
// mitzuschicken — dieselbe Rechnung wie oben beim Abstandsvergleich.
import { withApiCounter } from "@/lib/api-stats";
import { airportTiles, type AirportTile } from "@/lib/seo/airport-tiles";
import { nearbyMountains } from "@/lib/seo/mountains";
import { nearbyAirports, isIndexableAirport } from "@/lib/seo/airports";
import { airportLabel } from "@/lib/seo/airport-label";
import { nearbyDestinations } from "@/lib/seo/curated";
import { curatedSlug } from "@/lib/seo/curated";
import { curatedHubCities } from "@/lib/seo/hub-city-pool";
import { nearbyCities } from "@/lib/db/seo";
import { hubMetrics } from "@/lib/seo/hub-metrics";
import { hasHubMetric } from "@/lib/seo/hub-metric-views";
import { viewCityTarget } from "@/lib/seo/internal-links";
import { cityPath, countryName } from "@/lib/seo/place-format";
import { distanceKm } from "@/lib/travel";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { finiteNum, jsonError } from "../../_upstream";
import { getMarineSparse, getBriefsSparse } from "@/lib/forecast-server";
import { summitTempColor } from "@/lib/seo/mountain-bands";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";
import { beachStrings } from "@/lib/seo/beach-i18n";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { fmtTemp } from "@/lib/units";

const CACHE = "public, max-age=600, s-maxage=86400, stale-while-revalidate=86400";
// Mit Live-Werten darf NICHT einen Tag lang zwischengespeichert werden: die Kacheln des
// Flughafen-Hubs tragen Sicht, Wind und Bewoelkung, und die Flugkategorie kippt binnen einer
// Stunde von VFR auf IFR. Dieselbe Groessenordnung wie revalidate 1800 auf der Hub-Route.
const CACHE_LIVE = "public, max-age=300, s-maxage=900, stale-while-revalidate=1800";
const MAX_N = 12;

/** Was der Block anzeigt — bewusst nicht der ganze Datensatz-Eintrag. */
interface NearItem {
  slug: string;
  /** Anzeigename in der angefragten Sprache (`lang`, sonst Englisch). */
  name: string;
  countryCode: string;
  km: number;
  /** Nur bei Gipfeln: die Höhe in Metern. */
  elevationM?: number;
}

const KINDS = new Set(["summit", "beach", "ski", "airport", "city"]);

/** Nur Orte, deren eigene Unterseite ueberhaupt Inhalt tragen kann — unterhalb fuehrt der Block
 *  auf duenne Seiten, und „in der Naehe" meint den Ort, in dem man wohnt, nicht jedes Dorf
 *  dazwischen. Dieselbe Groessenordnung, die die Staedtelisten der Ortsseiten benutzen. */
const NEARBY_CITY_MIN_POP = 20_000;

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
  // Unbekanntes faellt auf Englisch zurueck — dieselbe Regel wie in HubNearby.
  const langRaw = (u.searchParams.get("lang") ?? "").trim();
  const lang: PageLang = (SEO_LANGS as readonly string[]).includes(langRaw) ? (langRaw as PageLang) : "en";

  let items: NearItem[];
  // Nur im Flughafen-Zweig belegt: der Live-Zweig unten baut daraus die Kacheln.
  let nearby: ReturnType<typeof nearbyAirports> = [];
  /** Die kuratierten Ziele dieses Laufs — festgehalten, damit der Meeresabruf unten
   *  index-gleich zu den Zeilen ist und nicht zu einer zweiten Berechnung. */
  let curated: ReturnType<typeof nearbyDestinations> = [];
  /** Dieselbe Rolle wie `curated` fuer Straende und Skigebiete: die Zeilen des Gipfel-Zweigs
   *  mit ihren Koordinaten, damit der Live-Abruf unten index-gleich dazu passt. */
  let summits: ReturnType<typeof nearbyMountains> = [];
  // Das Sprach-Praefix wird aus `lang` ABGELEITET, nicht aus der Anfrage uebernommen: ein
  // Parameter, der ungeprueft in ein href wandert, ist eine offene Weiterleitung.
  const prefix = lang === "en" ? "" : `/${lang}`;
  if (kind === "airport") {
    // Mehr holen, als gezeigt wird, und dann auf die indexierbaren Plaetze filtern: die
    // naechsten acht Flugplaetze an einer deutschen Mittelstadt sind zur Haelfte Segelflug-
    // und Landeplaetze, deren eigene Seite seit 16.09.2026 noindex antwortet. Der Block des
    // Hubs darf nicht auf sie zeigen — und „in der Naehe" meint hier ohnehin den Flughafen,
    // von dem man fliegt, nicht die naechste Graspiste.
    nearby = nearbyAirports(lat, lon, n * 6)
      .filter(isIndexableAirport)
      .slice(0, n);
    items = nearby
      .map((a) => ({
        slug: a.iata.toLowerCase(),
        name: `${airportLabel(a, lang)} (${a.iata})`,
        countryCode: a.countryCode,
        km: Math.round(distanceKm(lat, lon, a.lat, a.lon)),
      }));
  } else if (kind === "city") {
    // Der Nahbereich der sechs Vertikalen-Hubs: die naechsten Staedte MIT der Kennzahl dieser
    // Ansicht. Der Wert kommt aus derselben Funktion wie der Werteblock der Seite
    // (lib/seo/hub-metrics) — eine zweite Ableitung waere genau die Drift, die den Hub anders
    // urteilen laesst als die Seite dahinter. EIN gebuendelter Abruf fuer alle Zeilen.
    const view = (u.searchParams.get("view") ?? "").trim();
    if (!hasHubMetric(view)) return jsonError("bad_request", 400);
    // `excludeName` leer: der eigene Ort IST hier eine gueltige Antwort — ViewMyPlace darueber
    // verlinkt ihn, dieser Block nennt ihn mit seinem Wert.
    //
    // ZWEI QUELLEN, wie ueberall in dieser Vertikale: der Ortsspeicher ist die bessere (er kennt
    // jede Stadt), aber er darf ausfallen, und dann gibt er eine LEERE Liste zurueck statt eines
    // Fehlers — der Block waere wortlos verschwunden. Die kuratierte Reserve ist gebuendelt, steht
    // also immer, und ihre 119 Ziele im Betreiberzuschnitt liegen fuer Westeuropa, Nordamerika und
    // Japan dicht genug, dass „in der Naehe" etwas Sinnvolles trifft.
    const stored = await nearbyCities({ name: "", countryCode: "", lat, lon, pop: 0 }, n, NEARBY_CITY_MIN_POP);
    // Beide Quellen auf EINE Form bringen — der Pfad kommt dort her, wo er verlaesslich ist: beim
    // Ortsspeicher aus cityPath (es kann ein Exonym-Slug oder ein region-qualifizierter sein),
    // bei der Reserve aus dem Eintrag selbst.
    const near: Array<{ name: string; countryCode: string; lat: number; lon: number; path: string }> = stored.length
      ? stored.map((c) => ({ name: c.name, countryCode: c.countryCode, lat: c.lat, lon: c.lon, path: cityPath(c) }))
      : curatedHubCities(view, 200, 99)
          .map((c) => ({ ...c, km: distanceKm(lat, lon, c.lat, c.lon) }))
          .sort((a, b) => a.km - b.km)
          .slice(0, n);
    if (!near.length) return Response.json({ items: [] }, { headers: { "cache-control": CACHE_LIVE } });
    const metrics = await hubMetrics(view, near.map((c) => ({ lat: c.lat, lon: c.lon })), lang);
    const cityItems = near.map((c, i) => ({
      href: `${prefix}${viewCityTarget(view, c.path)}`,
      name: localizedCity(c.name, lang, c.countryCode),
      country: localizedCountry(c.countryCode, lang, countryName(c.countryCode)),
      countryCode: c.countryCode,
      km: Math.round(distanceKm(lat, lon, c.lat, c.lon)),
      value: metrics.rows[i]?.value ?? null,
      band: metrics.rows[i]?.band ?? null,
    }));
    // MIT Live-Werten: die kurze Frist, nicht die Tagesfrist — eine gefuehlte Temperatur und ein
    // Wellengang kippen binnen einer Stunde.
    return Response.json({ items: cityItems }, { headers: { "cache-control": CACHE_LIVE } });
  } else if (kind === "summit") {
    // Die Koordinaten FESTHALTEN, nicht neu rechnen: der gebuendelte Abruf unten muss genau zu
    // diesen Zeilen gehoeren, und Index-Gleichheit soll eine Tatsache sein, keine Annahme.
    summits = nearbyMountains(lat, lon, n);
    items = summits.map((m) => ({
      slug: m.slug,
      name: localizedMountainName(m.slug, m.name, lang),
      countryCode: m.countryCode,
      km: m.km,
      elevationM: m.summitM,
    }));
  } else {
    // nearbyDestinations liefert die Ziele bereits nach Abstand sortiert, aber ohne die
    // Zahl — die rechnen wir hier nach, damit der Block sie anzeigen kann.
    //
    // Die Zielliste wird FESTGEHALTEN, nicht zweimal berechnet: der Meeresabruf unten muss
    // genau zu diesen Zeilen gehoeren. Ein zweiter Aufruf waere zwar deterministisch, aber die
    // Index-Gleichheit waere dann eine Annahme statt einer Tatsache.
    curated = nearbyDestinations(kind as "beach" | "ski", lat, lon, n);
    items = curated.map((d) => {
      const slug = curatedSlug(d.name);
      // Wie BeachView/SkiView ihre eigene H1 bilden: Vertikalen-Tabelle, dann die Ortstabelle.
      const city = localizedCity(d.name, lang, d.countryCode);
      return {
        slug,
        name: kind === "ski" ? localizedSkiName(slug, city, lang) : localizedBeachName(slug, city, lang),
        countryCode: d.countryCode,
        km: Math.round(distanceKm(lat, lon, d.lat, d.lon)),
      };
    });
  }

  // „Straende in deiner Naehe" trug Namen und Entfernungen — und stand damit als einziger
  // Block des Hubs ohne die Groesse da, um die es auf dieser Seite geht. Die Reihe DARUEBER
  // nennt die Wassertemperatur von zwoelf Straenden der Welt, der Block darunter nicht die der
  // sechs vor der eigenen Haustuer. EIN gebuendelter Abruf, dieselbe Form wie beim Stadt- und
  // Flughafen-Nahbereich: fertig formatierter Wert, uebersetztes Bandwort, Bandfarbe.
  if (kind === "beach" && u.searchParams.get("live") === "1" && curated.length) {
    const marine = await getMarineSparse(curated.map((d) => ({ lat: d.lat, lon: d.lon })));
    const tag = BCP47[lang];
    const t = beachStrings(lang);
    const withWater = items.map((it, i) => {
      const w = marine[i]?.waterTemp ?? null;
      const key = seaComfortOf(w);
      return {
        ...it,
        value: w != null ? fmtTemp(w, "metric", true, tag) : null,
        band: key ? t(`sea.${key}`) : null,
        bandColor: key ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(key)] : null,
      };
    });
    // Mit Live-Werten die kurze Frist, nicht die Tagesfrist.
    return Response.json({ items: withWater }, { headers: { "cache-control": CACHE_LIVE } });
  }

  // „Gipfel in deiner Naehe" trug Namen, Hoehen und Entfernungen — und stand damit als
  // einziger Block des Hubs ohne die Groesse da, um die es geht. Die Reihe DARUEBER nennt die
  // Gipfeltemperatur von zwoelf Gipfeln der Welt, der Block darunter nicht die der sechs vor
  // der eigenen Haustuer. Dieselbe Form wie bei Strand und Flughafen: fertig formatierter
  // Wert, uebersetztes Wort fuer den Screenreader, Bandfarbe aus der Frostgrenze.
  //
  // Die Modellzelle statt des Gipfels ist dabei kein Problem: gemessen an 16 kuratierten
  // Gipfeln liegt sie im Mittel 83 m unter dem Gipfel (04.10.2026), also 0,5 bis 1,4 K.
  if (kind === "summit" && u.searchParams.get("live") === "1" && summits.length) {
    const briefs = await getBriefsSparse(summits.map((m) => ({ lat: m.lat, lon: m.lon }))).catch(() => []);
    const tag = BCP47[lang];
    const label = ps(lang, "summit.summitTemp");
    const withTemp = items.map((it, i) => {
      const t = briefs[i]?.temperature ?? null;
      return {
        ...it,
        value: t == null ? null : fmtTemp(t, "metric", true, tag),
        band: t == null ? null : label,
        bandColor: summitTempColor(t),
      };
    });
    return Response.json({ items: withTemp }, { headers: { "cache-control": CACHE_LIVE } });
  }

  // Der Flughafen-Hub will die Kacheln MIT Messwerten — „Flughaefen in deiner Naehe" stand
  // bis 18.09.2026 als nackte Namensliste unter einer Reihe, die Sicht, Wind und
  // Bewoelkung zeigte. Gerechnet wird hier, damit im Browser-Bundle keine Schwelle und kein
  // Etikett landet; die Vorhersagen sind je Flughafen zwischengespeichert, also teilen sich
  // alle Besucher derselben Region dieselben Abrufe.
  if (kind === "airport" && u.searchParams.get("live") === "1" && nearby.length) {
    const tiles: AirportTile[] = await airportTiles(
      nearby,
      lang,
      prefix,
      nearby.map((a) => Math.round(distanceKm(lat, lon, a.lat, a.lon))),
    );
    return Response.json({ items, tiles }, { headers: { "cache-control": CACHE_LIVE } });
  }

  return Response.json({ items }, { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("hubs/nearby", "GET", __GET);
