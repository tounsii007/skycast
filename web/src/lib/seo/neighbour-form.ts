// ZWEI NACHBARN ZIEHEN NICHT DIESELBE VORLAGE.
//
// WARUM ES DAS GIBT — gemessen am 12.10.2026, vor und nach dem Deployment von v1.41.21, an den
// achtzehn Orten, die der AdSense-Pruefcrawl vom 01.10. am Stueck ablief:
//
//     bereinigte Aehnlichkeit, Median        34,5 %  →  32,2 %     besser
//     Cupertino / Saratoga                   42,5 %  →  46,2 %     SCHLECHTER
//
// Der Median fiel, das vom Auftrag genannte Paar stieg. Der Grund steht in den beiden
// Absaetzen: Cupertino und Saratoga zogen DIESELBE der drei Fassungen. Rund 150 Zeichen Rahmen
// sind dann identisch, der eigene Teil ist rund 160 — in einer Dreiergruppen-Aehnlichkeit wiegt
// der geteilte Rahmen schwerer, als der eigene Inhalt ihn aufwiegt.
//
// Das war die Bestaetigung dessen, was der v1.41.11-Lauf schon notiert hatte: „bei drei
// Fassungen teilt IMMER ein Drittel der Nachbarn den Rahmen. Rahmenvielfalt kann
// Nachbaraehnlichkeit nicht loesen, nur unterschiedlicher INHALT kann das."
//
// DIESES MODUL LOEST DIE ANDERE HAELFTE: nicht mehr Fassungen (drei gegen vier macht aus dem
// Drittel ein Viertel), sondern die NACHBARSCHAFT in die Wahl einbeziehen.
//
// ── WARUM DIE ENDGUELTIGE WAHL DER NACHBARN, NICHT IHRE BASIS ────────────────────────────
//
// Der erste Entwurf liess jeden Ort nur der BASIS-Wahl seiner groesseren Nachbarn ausweichen —
// also dem rohen Streuwert, ohne deren eigenes Ausweichen. Gemessen hat das die Kollisionen
// unter nahen Paaren halbiert (10 → 5 von 20) und AUSGERECHNET das genannte Paar nicht
// geloest: Cupertinos Basis ist 1, seine endgueltige Wahl 0; Saratoga wich der 1 aus und landete
// ebenfalls auf 0. Ein Ausweichen vor einem Wert, den der andere gar nicht mehr traegt, ist
// kein Ausweichen.
//
// Darum loest `resolveNeighbourForms` die Nachbarschaft in EINER Ordnung auf — absteigend nach
// Einwohnern, bei Gleichstand nach Slug. „Groesser" ist eine strikte Ordnung, der Graph also
// kreisfrei: der groesste Ort hat keinen groesseren Nachbarn und behaelt seine Basis, jeder
// weitere kennt die ENDGUELTIGEN Wahlen aller, denen er ausweichen muss. Keine Rekursion, kein
// Festpunkt, und das Ergebnis haengt nicht davon ab, welche Seite gerade gerendert wird.
//
// GENAU INNERHALB DES SICHTBAREN HAUFENS: die Seite kennt ihre eigene Nachbarliste, nicht die
// Nachbarn ihrer Nachbarn. Fuer einen dichten Haufen — und nur dort entsteht das Problem — ist
// die Liste dieselbe, also ist die Aufloesung exakt. Am Rand kann ein Ort fehlen; dann ist das
// Ergebnis so gut wie vorher, nie schlechter.
//
// WAS ES NICHT TUT, und das ist Absicht: es aendert KEINEN Text. Jeder Ort bekommt denselben
// Satz Fassungen wie bisher, nur eine andere daraus. Der Eingriff ist vollstaendig reversibel
// und kann keine Aussage falsch machen.
//
// ── DIE STREUFUNKTION KOMMT VOM AUFRUFER, UND ZWAR AUS GUTEM GRUND ──────────────────────
//
// `us-city-copy` traegt eine EIGENE lokale `stableHash` (FNV-1a), nicht die geteilte aus
// lib/seo/stable-hash.ts (djb2-ish x31); `gb-city-copy` hat ihre eigene `pick` mit
// Nachmischung, `au-city-copy` nutzt die geteilte. Drei Module, drei Funktionen. Wer hier eine
// davon fest einbaut, rechnet fuer zwei der drei die falschen Indizes aus — und das faellt
// NICHT auf, weil das Ergebnis trotzdem plausibel aussieht. Diese Falle hat in diesem Haus
// schon zweimal zugeschlagen (v1.41.11 bei der Verteilungsmessung, und beim ersten Entwurf
// dieses Moduls). Darum reicht der Aufrufer seine eigene Funktion herein.
//
// ── DER SCHLUESSEL IST DER SLUG, UND ZWAR DERSELBE WIE IN DER BASIS-WAHL ────────────────
//
// Die Basis-Wahl der drei Module streut `place.slug`. Ein Nachbar aus `/nearby` traegt den Slug
// aber nur OPTIONAL (`PlaceJson.slug?`, geerbt von `City`): fehlt er, wuerde ein Rueckfall auf
// `name` „palo alto" statt „palo-alto" streuen — ein anderer Index fuer denselben Ort, lautlos
// falsch. Darum `slug ?? slugify(name)`, genau die Ableitung, die auch `cityPath` fuer eine Seite
// ohne gespeicherten Slug nimmt. Ohne beides gibt es keinen Schluessel und damit keine Aussage —
// dann bleibt es bei der Basis-Wahl statt bei einem geratenen Wert.
//
// Dieselbe Stille hat diese Messung schon einmal verdorben: die erste Sonde reichte `self` ohne
// Slug herein, `keyOf` gab null, die Aufloesung brach ab und das Ergebnis war „10 → 10, nichts
// geaendert" — kein Befund, sondern ein abgeschalteter Mechanismus. Darum prueft der Waechter
// ausdruecklich, dass ein Ort OHNE Slug die Basis-Wahl behaelt und einer MIT ihr ausweicht.
import { DOORWAY_RADIUS_KM, doorwayDistanceKm } from "@/lib/ads/doorway-gate";
import { slugify } from "@/lib/slug";

/** Das Noetigste eines Ortes fuer diese Frage — absichtlich nicht `City`, damit die Regel ohne
 *  den halben Ortsspeicher pruefbar ist (dieselbe Enthaltsamkeit wie bei DoorwayPlace). */
export interface FormPlace {
  lat: number;
  lon: number;
  pop: number;
  slug?: string;
  name?: string;
}

const keyOf = (p: FormPlace): string | null => p.slug ?? (p.name ? slugify(p.name) : null);

/** Absteigend nach Einwohnern, bei Gleichstand nach Schluessel — eine TOTALE Ordnung, damit die
 *  Aufloesung unten nicht von der Reihenfolge der API-Antwort abhaengt. */
function byRank(a: [string, FormPlace], b: [string, FormPlace]): number {
  return b[1].pop - a[1].pop || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
}

/**
 * Die ENDGUELTIGEN Fassungen der groesseren Nachbarn in Brueckenseiten-Naehe.
 *
 * @param place   der Ort, um den es geht
 * @param nearby  seine Nachbarliste (die Seite hat sie ohnehin — das Anzeigen-Tor nutzt sie)
 * @param pool    Zahl der Fassungen
 * @param pick    die Streufunktion DES AUFRUFERS (siehe Kopf: drei Module, drei Funktionen)
 */
export function resolveNeighbourForms(
  place: FormPlace,
  nearby: readonly FormPlace[] | null | undefined,
  pool: number,
  pick: (slug: string) => number,
  radiusKm = DOORWAY_RADIUS_KM,
): number[] {
  const ownKey = keyOf(place);
  if (!ownKey || pool <= 1 || !nearby?.length) return [];

  const alle = new Map<string, FormPlace>([[ownKey, place]]);
  for (const n of nearby) {
    const k = keyOf(n);
    if (k && !alle.has(k)) alle.set(k, n);
  }
  const geordnet = [...alle.entries()].sort(byRank);

  const nah = (a: FormPlace, b: FormPlace) =>
    doorwayDistanceKm(a.lat, a.lon, b.lat, b.lon) < radiusKm;

  const endgueltig = new Map<string, number>();
  for (let i = 0; i < geordnet.length; i++) {
    const [k, p] = geordnet[i];
    // Alles VOR mir in der Ordnung ist groesser (oder gleich gross mit kleinerem Schluessel) —
    // deren endgueltige Wahl steht schon fest.
    const belegt: number[] = [];
    for (let j = 0; j < i; j++) {
      const [k2, p2] = geordnet[j];
      if (nah(p, p2)) belegt.push(endgueltig.get(k2)!);
    }
    endgueltig.set(k, formAvoidingNeighbours(pool, pick(k), belegt));
  }

  const out: number[] = [];
  for (const [k, p] of geordnet) {
    if (k === ownKey) continue;
    if (p.pop <= place.pop && !(p.pop === place.pop && k < ownKey)) continue;
    if (!nah(place, p)) continue;
    out.push(endgueltig.get(k)!);
  }
  return out;
}

/**
 * Die erste Fassung ab `own`, die keiner der belegten Werte ist.
 *
 * Ist alles belegt (mehr nahe groessere Nachbarn als Fassungen), bleibt es bei `own` — eine
 * Kollision ist dann unvermeidlich, und eine willkuerliche Verschiebung waere keine Verbesserung.
 */
export function formAvoidingNeighbours(
  poolLength: number,
  own: number,
  taken: readonly number[],
): number {
  if (poolLength <= 1 || !taken.length) return own;
  const belegt = new Set(taken);
  if (belegt.size >= poolLength) return own;
  for (let i = 0; i < poolLength; i++) {
    const idx = (own + i) % poolLength;
    if (!belegt.has(idx)) return idx;
  }
  return own;
}
