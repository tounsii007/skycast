/**
 * ORTSBILDER — die Typen, die UI und Anbieter trennen.
 *
 * Die Leitregel aus §47: die Oberflaeche darf NICHT wissen, ob hinter einem Hero-Bild Pexels,
 * Wikimedia oder gar nichts steckt. Sie bekommt `HeroResolution` und rendert. Alles darunter —
 * Suchbegriffe, Bewertung, Zwischenspeicher, Backoff — ist Sache des Resolvers.
 */

/** Wer das Bild geliefert hat. Bestimmt Quellenangabe UND Bildadresse. */
export type ImageProviderId = "curated" | "pexels" | "wikimedia";

/**
 * Der Schluessel, unter dem ein Ortsbild abgelegt ist: `<laendercode>:<slug>`, klein
 * geschrieben — also `de:marburg`.
 *
 * NICHT die GeoNames-Id, obwohl die naeher laege. Zwei Gruende, beide praktisch: die `City`,
 * mit der die Ortsseite arbeitet, TRAEGT keine Id (sie kommt aus der Java-Ortsdatenbank ohne),
 * und ein live geokodierter Ort hat ueberhaupt keine. Das Paar aus Laendercode und
 * URL-Slug dagegen steht auf jedem Weg zur Verfuegung, ist dasselbe Paar, das die URL der
 * Seite bildet, und ueberlebt einen Neuaufbau des Verzeichnisses, bei dem sich Ids
 * verschieben koennen.
 */
export type PlaceKey = string;

/**
 * Ein gespeichertes Hero-Bild — das Modell aus §8.
 */
export interface LocationHeroImage {
  placeKey: PlaceKey;
  provider: ImageProviderId;
  /** Die Id BEIM Anbieter (Pexels-Foto-Id, Commons-Dateiname). */
  providerImageId: string;
  /** Die Bildadresse beim Anbieter. Wird NIE direkt an den Browser gegeben (§48) — der
   *  Bildproxy holt sie serverseitig. */
  imageUrl: string;
  photographer: string;
  photographerUrl: string;
  /** Die Seite des Bildes beim Anbieter — das Ziel der Quellenangabe. */
  providerUrl: string;
  /** Lizenzkuerzel und -adresse ("CC BY-SA 4.0"), wo bekannt — CC BY-SA verlangt die Nennung. */
  license?: string;
  licenseUrl?: string;
  width: number;
  height: number;
  /** Mittlere Bildfarbe, als Platzhalter vor dem Laden (kein Layout-Sprung, §37). */
  dominantColor: string;
  /** `object-position`, z. B. "50% 42%" — damit eine Landmarke nicht abgeschnitten wird (§4). */
  objectPosition: string;
  /** Der Suchbegriff, der zu diesem Treffer gefuehrt hat. Reine Nachvollziehbarkeit. */
  queryUsed: string;
  /**
   * Der Titel beim Anbieter, so wie ihn die Bewertung gelesen hat.
   *
   * Er steht hier, damit eine spaetere Regelverschaerfung OHNE Netzabruf neu urteilen kann:
   * die Bildart erkennt man am Titel, und den zweimal zu holen kostet aus einem Kontingent
   * von 200 Anfragen je Stunde. Beim Kairo-Fall vom 21.09.2026 war genau das die Luecke —
   * die neue Regel konnte den gespeicherten Eintrag nur verwerfen, nicht pruefen.
   */
  title?: string;
  /** 0..1 aus `scoreCandidate`. Unter der Schwelle wird das Bild nicht ausgeliefert. */
  qualityScore: number;
  /**
   * Nach WELCHEN Regeln dieses Bild angenommen wurde (SCORING_RULES_VERSION).
   *
   * Ein Eintrag aus einer aelteren Fassung wird weiter ANGEZEIGT — ein vorhandenes Bild ist
   * besser als keines, und ein Neuaufloesen aller Orte auf einmal waere das Anfragebudget
   * mehrerer Monate. Er wird aber im Hintergrund nachgeprueft, sobald Budget da ist. Fehlt
   * das Feld (Eintraege von vor seiner Einfuehrung), gilt 0.
   */
  rulesVersion?: number;
  /** Von Hand bestaetigt? Ein bestaetigtes Bild wird nie durch einen Automaten ersetzt. */
  verified: boolean;
  /** ISO-Zeitpunkt der letzten Erreichbarkeitspruefung. */
  lastCheckedAt: string;
  /**
   * Der ALT-Text, sprachneutral gespeichert als Ortsbezeichnung. §39 verlangt "View of Marburg,
   * Germany" statt "weather background image123" — die Einleitung ("Blick auf …") kommt aus dem
   * i18n-System, hier steht nur der Ort.
   */
  place: string;
}

/** Ein Bewerbungsbild, bevor entschieden ist, ob es taugt. */
export interface ImageCandidate {
  provider: ImageProviderId;
  providerImageId: string;
  imageUrl: string;
  photographer: string;
  photographerUrl: string;
  providerUrl: string;
  width: number;
  height: number;
  dominantColor?: string;
  /** Titel/Beschreibung beim Anbieter — die Textquelle fuer die Ausschlussregeln aus §9. */
  title?: string;
  /**
   * HERKUNFTSANGABEN der Datei — Kategorien und Aufnahmedatum, roh aneinandergereiht.
   *
   * Sie gehen NUR in die Ausschlusspruefung, nie in die Ortssignal-Pruefung: die Kategorien
   * enthalten Ortsnamen ("History of Passau"), und ein Bild, das in einer Ortskategorie liegt,
   * ist deshalb noch kein Ortsbild.
   */
  provenance?: string;
  /** Entfernung zum Ort in Metern. Nur Wikimedia liefert das (Geosuche). */
  distanceM?: number;
  /**
   * Der DATEINAME ohne Endung, in Woerter zerlegt — nur bei Commons belegt.
   *
   * Er ist die zweite Signalflaeche neben `title`, und er ist noetig, weil `title` dort aus der
   * Bildbeschreibung kommt und die in JEDER Sprache stehen kann. Gemessen am 21.09.2026:
   * "Village around Cairo 1880 II.jpg" traegt als Beschreibung "Dorpsbeeld van een dorp rond
   * Cairo door Emille Wauters" — niederlaendisch, ohne Jahreszahl, ohne ein Wort, das eine
   * englische Sperrliste kennt. Der Dateiname sagt in drei Zeichen, was das Bild ist.
   */
  fileName?: string;

  /** Der Suchbegriff, der diesen Kandidaten gefunden hat — wandert in den Datensatz. */
  queryUsed?: string;
}

/** Was ein Anbieter koennen muss. */
export interface LocationImageProvider {
  readonly id: ImageProviderId;
  /** Ist der Anbieter ueberhaupt benutzbar (Schluessel gesetzt, kein Backoff)? */
  available(): boolean;
  /** Kandidaten fuer einen Ort. Wirft NIE — ein Fehler ist eine leere Liste. */
  search(req: ImageRequest): Promise<ImageCandidate[]>;
}

/** Was der Resolver ueber den Ort weiss. */
export interface ImageRequest {
  /** `<cc>:<slug>` — siehe {@link PlaceKey}. */
  placeKey: PlaceKey;
  /** Ortsname in der QUELLSPRACHE der Anbieter, also Englisch/lateinisch. */
  name: string;
  /**
   * WEITERE Schreibweisen desselben Ortes — der Endonym, die lokalisierte Form.
   *
   * Sie gehen NICHT in die Suchbegriffe (die bleiben englisch, siehe queries.ts), sondern nur
   * in die Ortssignal-Pruefung: eine Commons-Datei heisst oft "Skyline von Nürnberg.jpg", und
   * die wurde verworfen, weil der Titel den englischen Namen nicht traegt — ein gutes Bild,
   * weggeworfen an einer Schreibweise.
   */
  nameAliases?: string[];
  /**
   * Darf diese Anfrage eine Anbietersuche ausloesen? Siehe lookup-gate.ts. Fehlt das Feld, gilt
   * "allow" — so verhalten sich alle Aufrufer, die die Regel nicht kennen, wie bisher.
   */
  lookup?: "allow" | "defer" | "never";
  /** Englischer Landesname ("Germany") — Pexels indexiert englisch. */
  country: string;
  countryCode: string;
  /** Region/Bundesland, englisch. Nur zur Begriffsbildung. */
  region?: string;
  lat: number;
  lon: number;
  population?: number;
  /** GeoNames feature_code (PPLC = Hauptstadt, PPLA = Verwaltungssitz …). */
  featureCode?: string;
  /**
   * Was fuer ein Ort das ist, wenn die aufrufende Seite es besser weiss als die Einwohnerzahl.
   * Die Strandseite weiss, dass ihr Ort ein Strand ist; die Ortsseite weiss es nicht.
   */
  hint?: PlaceHint;
}

export type PlaceHint = "beach" | "coast" | "mountain" | "ski" | "island" | "desert" | "lake";

/** Das Ergebnis von `resolveLocationHero` (§47). */
export interface HeroResolution {
  type: "photo" | "weather-fallback";
  /** Nur bei `photo`: die SAME-ORIGIN Adresse des Bildproxys. */
  src?: string;
  /** Nur bei `photo`: Breitenvarianten fuer `srcset` (§35). */
  srcSet?: string;
  objectPosition?: string;
  /** Platzhalterfarbe, bis das Bild da ist. */
  dominantColor?: string;
  attribution?: ImageAttribution;
  /** Der Ortsname fuer den ALT-Text. */
  place?: string;
  /**
   * Nur beim Wetterverlauf: die Suche nach einem Bild LAEUFT GERADE.
   *
   * Der Unterschied zu einem endgueltigen "es gibt keins" ist der ganze Grund fuer dieses Feld.
   * Eine vorlaeufige Antwort darf weder zwischengespeichert noch als letztes Wort genommen
   * werden — sonst friert die Uebersicht beim ersten Besuch eines Ortes auf dem Verlauf ein,
   * obwohl das Foto Sekunden spaeter bereitliegt (gemessen am 21.09.2026 an Rabat).
   */
  pending?: boolean;
}

/** Die Quellenangabe (§10). Wird nie weggelassen, wenn ein Anbieter sie verlangt. */
export interface ImageAttribution {
  provider: ImageProviderId;
  /** Anzeigename des Anbieters ("Pexels", "Wikimedia Commons"). */
  providerName: string;
  /** Die Seite des Bildes beim Anbieter. */
  providerUrl: string;
  photographer: string;
  photographerUrl: string;
  /** Lizenzkuerzel, wo der Anbieter eines fuehrt (Commons: "CC BY-SA 4.0"). */
  license?: string;
  licenseUrl?: string;
}
