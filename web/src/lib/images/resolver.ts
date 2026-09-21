import "server-only";
/**
 * DER RESOLVER — die eine Stelle, die entscheidet, ob ein Hero ein Foto oder einen
 * Wetterverlauf bekommt (§47).
 *
 * Die wichtigste Eigenschaft steht in §8 und §36 und ist eine NEGATIVE: hier wird auf dem
 * Renderpfad NIE ein externer Anbieter gefragt. `resolveLocationHero` liest die Ablage und
 * antwortet — entweder mit dem gespeicherten Bild oder mit "Wetterverlauf". Ist ueber den Ort
 * noch nichts bekannt, stoesst es die Suche im HINTERGRUND an und antwortet trotzdem sofort.
 *
 * Der Unterschied ist nicht akademisch. Die Ortsseite ist ISR-gerendert; ein blockierender
 * Anbieteraufruf darin wuerde bei jedem kalten Aufruf 200 bis 6000 ms vor das erste Byte legen
 * — fuer ein Foto, das nur Schmuck ist. §51 sortiert die Prioritaeten ausdruecklich so:
 * Wetterinformation, Lesbarkeit, Vorhersage, Warnungen, Atmosphaere, Foto. Das Foto ist
 * letztes.
 */
import { curatedHero } from "./curated";
import { getHeroImage, putHeroImage, putHeroMiss } from "./store";
import { canAsk, inBackoff } from "./budget";
import { PexelsProvider } from "./pexels";
import { WikimediaProvider } from "./wikimedia";
import { contextOf, pickBest, SCORING_RULES_VERSION } from "./scoring";
import { HERO_SIZES, heroSrcSet, nearestWidth } from "./variants";
import type {
  HeroResolution,
  ImageAttribution,
  ImageRequest,
  LocationHeroImage,
  LocationImageProvider,
} from "./types";

/** Die Reihenfolge aus §6: kuratiert (in der Ablage), dann Pexels, dann Wikimedia. */
const PROVIDERS: LocationImageProvider[] = [PexelsProvider, WikimediaProvider];

/** Der Wetterverlauf — die Antwort, wenn es kein Foto gibt, geben darf oder geben kann. */
const FALLBACK: HeroResolution = { type: "weather-fallback" };

/** Anzeigenamen der Anbieter fuer die Quellenangabe. */
const PROVIDER_NAME: Record<string, string> = {
  pexels: "Pexels",
  wikimedia: "Wikimedia Commons",
  curated: "Weathervio",
};

/**
  * Same-origin-Adresse des Bildproxys (§48 — der Browser fragt nie den Anbieter).
  *
  * Der Schluessel `de:marburg` wird zu `/api/photo/de/marburg`: ein Doppelpunkt im Pfad ist
  * zwar erlaubt, aber im ERSTEN Segment einer relativen Adresse liest der Browser ihn als
  * Schema-Trenner — und eine Zwischenschicht, die Pfade normalisiert, darf ihn kodieren oder
  * auch nicht. Zwei Segmente sind hier schlicht die Form, ueber die niemand nachdenken muss.
  */
export function heroProxyPath(placeKey: string): string {
  const [cc, ...rest] = placeKey.split(":");
  return `/api/photo/${encodeURIComponent(cc)}/${encodeURIComponent(rest.join(":"))}`;
}

function attributionOf(img: LocationHeroImage): ImageAttribution {
  return {
    provider: img.provider,
    providerName: PROVIDER_NAME[img.provider] ?? img.provider,
    providerUrl: img.providerUrl,
    photographer: img.photographer,
    photographerUrl: img.photographerUrl,
    ...(img.license ? { license: img.license, licenseUrl: img.licenseUrl } : {}),
  };
}

function toResolution(img: LocationHeroImage): HeroResolution {
  const base = heroProxyPath(img.placeKey);
  return {
    type: "photo",
    // Die Standardbreite ist die, die der Anbieter fuer 1280 tatsaechlich liefert — bei
    // Commons ist die Leiter kuerzer als bei Pexels (siehe variants.ts).
    src: `${base}?w=${nearestWidth(img.provider, 1280)}`,
    srcSet: heroSrcSet(base, img.provider),
    objectPosition: img.objectPosition || "center",
    dominantColor: img.dominantColor || undefined,
    attribution: attributionOf(img),
    place: img.place,
  };
}

/** `sizes` gehoert zum Bild, nicht zum Aufrufer — hier exportiert, damit beide Heroes
 *  denselben Wert benutzen. */
export { HERO_SIZES };

/**
 * Die Funktion aus §47.
 *
 * Wirft nie. Jeder Fehlerweg endet im Wetterverlauf, und der ist gestaltet, kein
 * Fehlerzustand (§12).
 */
export async function resolveLocationHero(req: ImageRequest): Promise<HeroResolution> {
  try {
    const { image, known } = await getHeroImage(req.placeKey);
    if (image) {
      // Ein Bild aus einer AELTEREN Regelfassung wird weiter angezeigt — es ist besser als
      // keines —, aber im Hintergrund nachgeprueft. Von Hand bestaetigte Bilder nie: ihr
      // Urteil steht ueber dem des Automaten.
      if (!image.verified && (image.rulesVersion ?? 0) < SCORING_RULES_VERSION && (req.lookup ?? "allow") === "allow") {
        void scheduleLookup(req);
      }
      return toResolution(image);
    }
    // Noch nie nachgesehen: die Suche anstossen und OHNE sie zu erwarten antworten — aber
    // als VORLAEUFIGE Antwort gekennzeichnet (siehe HeroResolution.pending).
    if (!known && req.placeKey) {
      // Wer darf suchen lassen (lookup-gate.ts)? "defer": nicht jetzt, aber als offen melden,
      // damit der Browser eines Menschen nachfragt. "never": ein Automat fragt nach einem
      // kleinen Ort — Wetterverlauf, ohne Nachfrageschleife.
      const politik = req.lookup ?? "allow";
      if (politik === "never") return FALLBACK;
      if (politik === "allow") void scheduleLookup(req);
      return { ...FALLBACK, pending: true };
    }
    if (req.placeKey && inFlight.has(req.placeKey)) return { ...FALLBACK, pending: true };
    return FALLBACK;
  } catch {
    return FALLBACK;
  }
}

// ── Hintergrundsuche ──────────────────────────────────────────────────────────

/**
 * Was gerade schon gesucht wird.
 *
 * Ohne diese Menge stoesst jeder gleichzeitige Aufruf derselben Ortsseite eine eigene Suche
 * an — bei einem ISR-Renderburst also ein Dutzend Anbieteranfragen fuer einen Ort. Die Menge
 * ist prozesslokal und das reicht: das Budget in budget.ts ist geteilt und faengt den Rest.
 */
const inFlight = new Set<string>();

/**
 * Die Suche im Hintergrund.
 *
 * Bewusst KEIN `await` beim Aufrufer. Next beendet eine Serverless-Antwort nicht, bevor
 * offene Arbeit fertig ist, aber auf dem eigenen Node-Server (dieser hier laeuft als
 * `output: "standalone"`) laeuft die Zusage einfach weiter — und wenn der Prozess vorher
 * endet, ist nichts verloren: beim naechsten Aufruf steht der Ort wieder auf "unbekannt"
 * und die Suche beginnt erneut.
 */
async function scheduleLookup(req: ImageRequest): Promise<void> {
  const key = req.placeKey;
  if (!key || inFlight.has(key)) return;
  inFlight.add(key);
  try {
    await lookup(req, key);
  } catch {
    /* eine gescheiterte Hintergrundsuche ist kein Fehler der Seite */
  } finally {
    inFlight.delete(key);
  }
}

/**
 * Einen Ort tatsaechlich aufloesen: Anbieter der Reihe nach, bewerten, bestes speichern.
 *
 * Findet kein Anbieter etwas Brauchbares, wird der FEHLTREFFER gespeichert — siehe store.ts,
 * das ist die Bedingung dafuer, dass das Anfragebudget nicht von den bildlosen Orten
 * aufgefressen wird.
 */
async function lookup(req: ImageRequest, placeKey: string): Promise<void> {
  // Hat ueberhaupt EIN Anbieter fragen duerfen? Ohne diese Unterscheidung wird aus
  // "das Budget ist alle" ein "fuer diesen Ort gibt es kein Bild" — und der Fehltreffer
  // haelt MISS_TTL_S lang jede weitere Suche ab. Gemessen am 21.09.2026: Marburg hatte ein
  // gutes Bild (die Lahn im Winter), die Regelstandserhoehung stiess eine Nachpruefung an,
  // das Stundenbudget war von den Proben aufgebraucht — und die Uebersicht zeigte danach
  // den Wetterverlauf statt des Fotos.
  let gefragt = false;
  for (const provider of PROVIDERS) {
    if (!provider.available()) continue;
    // Rueckzug gilt je ANBIETER: liegt Pexels nach einem 429 still, darf Commons noch.
    //
    // Das BUDGET wird hier absichtlich nicht mehr genommen, sondern in den Anbietern, je
    // tatsaechlicher Anfrage. Eine Einheit je Ort war eine Fehlmessung: beide Anbieter
    // stellen mehrere Abrufe je Aufloesung (bis zu drei Suchbegriffe, bis zu drei Radien),
    // sodass ein Budget von 60 bis zu 180 Anfragen gegen ein Kontingent von 200 zuliess.
    // Ist das Budget erschoepft, antwortet der Anbieter mit einer leeren Liste — derselbe
    // Ausgang wie "nichts gefunden", nur ohne Anfrage.
    if (await inBackoff(provider.id)) continue;
    if (await canAsk(provider.id)) gefragt = true;

    const candidates = await provider.search(req);
    const best = pickBest(candidates, contextOf(req));
    if (!best) continue;

    const { candidate, score } = best;
    await putHeroImage({
      placeKey,
      provider: candidate.provider,
      providerImageId: candidate.providerImageId,
      imageUrl: candidate.imageUrl,
      photographer: candidate.photographer,
      photographerUrl: candidate.photographerUrl,
      providerUrl: candidate.providerUrl,
      width: candidate.width,
      height: candidate.height,
      dominantColor: candidate.dominantColor ?? "",
      // Ohne menschliches Urteil bleibt es bei der Mitte. `objectPosition` von Hand zu setzen
      // ist genau der Fall, fuer den es curated.ts gibt (§4).
      objectPosition: "center",
      queryUsed: candidate.queryUsed ?? "",
      title: candidate.title ?? "",
      qualityScore: score.value,
      rulesVersion: SCORING_RULES_VERSION,
      verified: false,
      lastCheckedAt: new Date().toISOString(),
      place: req.country ? `${req.name}, ${req.country}` : req.name,
    });
    return;
  }
  // Nur wenn wirklich gesucht wurde. Sonst bleibt der Ort "noch nie nachgesehen" und kommt
  // beim naechsten Aufruf wieder dran — das ist der richtige Zustand, wenn niemand gefragt hat.
  if (gefragt) await putHeroMiss(placeKey);
}

/** Nur fuer den Wartungslauf / Tests: dieselbe Aufloesung, aber mit Warten. */
export async function resolveNow(req: ImageRequest): Promise<HeroResolution> {
  if (req.placeKey) {
    const curated = curatedHero(req.placeKey);
    if (curated) return toResolution(curated);
    await lookup(req, req.placeKey);
  }
  return resolveLocationHero(req);
}
