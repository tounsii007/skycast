/**
 * BREITENVARIANTEN — "kein riesiges Originalbild auf Mobile" (§35).
 *
 * Der Hero ist das LCP-Element. Ein 1880 px breites Foto auf ein 390-px-Telefon zu schicken
 * kostet dort ungefaehr das Fuenffache an Bytes fuer null sichtbaren Unterschied, und genau das
 * misst Lighthouse als "properly size images".
 *
 * Skaliert wird NICHT bei uns. §35 sagt ausdruecklich "CDN/provider transformations verwenden,
 * wenn erlaubt", und beide Anbieter koennen es selbst: Pexels nimmt die Zielbreite als
 * Abfrageparameter, Commons rendert Vorschaubilder unter einem Pfad, in dem die Breite steht.
 * Eine eigene sharp-Stufe im Bildproxy waere CPU auf dem Renderpfad fuer ein Ergebnis, das der
 * Anbieter gecacht schon hat.
 *
 * BILDFORMAT — gemessen am 12.10.2026, und das Ergebnis ist nicht das erwartete.
 *
 * Dieselbe Begruendung galt bis dahin auch fuer das FORMAT: der Proxy reichte durch, was der
 * Anbieter schickte, und das war ausnahmslos JPEG. Das LCP-Element einer Stadtseite wog damit
 * 253 KB (Berlin, w=960), und Lighthouse bezifferte allein das moderne Format auf 92,9 KB.
 *
 * Was die Messung ergab, Zeile fuer Zeile am echten Berliner Hero (960 px):
 *
 *   960px-….jpg            image/jpeg  252.925 B   (so lief es bisher)
 *   960px-….jpg.webp       image/webp  243.966 B   −3,5 %  ← der naheliegende Weg, fast nutzlos
 *   qlow-960px-….jpg       image/jpeg  110.075 B   −56,5 %
 *   qlow-960px-….jpg.webp  image/webp  124.046 B   −51,0 %
 *   (eigene sharp-Stufe, AVIF q62)     146.142 B   −42,2 %, dafuer 720 ms CPU je Bild/Breite)
 *
 * Zwei Dinge daran sind der Grund, warum diese Datei so umgebaut ist und nicht anders:
 *
 * ERSTENS verhandelt Commons NICHT ueber `Accept`. Ein `Accept: image/avif,image/webp` laesst
 * den Dienst voellig kalt — er liefert das JPEG. Das moderne Format muss in den PFAD, als
 * angehaengtes `.webp`; `.avif` beantwortet er mit 400. Pexels macht es genau umgekehrt: dort
 * ist `Accept` alles, was zaehlt (AVIF 94 KB gegen JPEG 142 KB bei w=960), und die URL bleibt
 * unberuehrt. Ein gemeinsamer Weg fuer beide Anbieter gibt es also nicht.
 *
 * ZWEITENS liegt der grosse Posten gar nicht im Format, sondern in der QUALITAETSSTUFE.
 * Commons' Vorschaubilder sind sehr hoch kodiert; das dokumentierte `qlow-`-Praefix liefert
 * dieselben Abmessungen (960x560, geprueft) deutlich sparsamer. Ueber vier Dateien und beide
 * Breiten gemessen: −56 bis −62 % als JPEG, −51 bis −69 % als WebP. Damit schlaegt der
 * ANBIETER unsere eigene AVIF-Kodierung (110 KB gegen 146 KB) — bei null CPU auf unserem
 * Renderpfad und mit seinem eigenen CDN davor. Das ist der Grund, warum die Entscheidung
 * gegen eine eigene `sharp`-Stufe oben nicht nur bestehen bleibt, sondern staerker wird.
 *
 * Zur Bildguete: das `qlow`-Bild hat gegenueber dem Vorschaubild einen PSNR von 25,0 dB, was
 * nach Zahl wenig klingt. Im Ausschnittvergleich 1:1 eines detailreichen Stadtpanoramas sind
 * beide nicht zu unterscheiden, und der Hero steht auf dem Telefon in 380 CSS-px hinter einem
 * Farbfilter und dem Seitentext. Die Zahl misst hochfrequentes Dachdetail, das an dieser
 * Stelle niemand liest.
 *
 * Reine Funktionen, kein Netz — darum ohne `server-only` und direkt testbar.
 */
import type { ImageProviderId } from "./types";

/**
 * Die Breiten, die der Hero anbietet — JE ANBIETER, und das ist keine Feinheit.
 *
 * Pexels rendert jede Breite, die man ihm nennt. WIKIMEDIA NICHT: es liefert nur einen festen
 * Satz und beantwortet jede andere Breite mit HTTP 400. Gemessen am 20.09.2026 ueber drei
 * verschiedene Commons-Dateien und beide Bildhosts, mit identischem Ergebnis:
 *
 *   320 400 480 512 600 640 700 768 800 900 1024 1600 2048  →  400
 *   960 1280 1920                                            →  200
 *
 * Das ist also eine Regel des Dienstes, kein Zufall einzelner Dateien. Die erste Fassung
 * dieser Datei schrieb die Breite einfach in den Pfad und nahm an, der Dienst erzeuge sie —
 * mit der Folge, dass ausgerechnet die KLEINSTE Variante (640, die fuer das Telefon) auf jedem
 * Commons-Bild mit 502 endete, waehrend die grosse funktionierte.
 *
 * Fuer Commons faengt die Leiter damit bei 960 an. Auf einem 390-px-Telefon mit doppelter
 * Pixeldichte werden 780 gebraucht — 960 ist die naechste Stufe darueber und damit vertretbar;
 * eine Stufe darunter GIBT es bei diesem Anbieter nicht, und selbst skalieren hiesse, das
 * Bild in unserem eigenen Prozess neu zu kodieren (§35 sagt ausdruecklich, die Umrechnung
 * gehoert zum Anbieter).
 */
const PEXELS_WIDTHS = [640, 960, 1280, 1600, 1920] as const;
const COMMONS_WIDTHS = [960, 1280, 1920] as const;

/** Alle je angebotenen Breiten — was der Bildproxy ueberhaupt durchlaesst. */
export const HERO_WIDTHS = [640, 960, 1280, 1600, 1920] as const;
export type HeroWidth = (typeof HERO_WIDTHS)[number];

/** Die Breitenleiter dieses Anbieters. */
export function heroWidthsFor(provider: ImageProviderId): readonly number[] {
  return provider === "wikimedia" ? COMMONS_WIDTHS : PEXELS_WIDTHS;
}

/** Ist `w` eine der angebotenen Breiten? Der Bildproxy laesst nur diese durch — sonst waere
 *  jede beliebige Breite ein eigener Cache-Eintrag und ein kostenloser Rechenauftrag. */
export function isHeroWidth(w: number): w is HeroWidth {
  return (HERO_WIDTHS as readonly number[]).includes(w);
}

/**
 * Die Breite, die dieser Anbieter fuer eine gewuenschte Breite tatsaechlich liefern kann.
 *
 * Die naechstgroessere Stufe, nie eine kleinere: ein zu grosses Bild ist unscharf in keiner
 * Richtung, ein zu kleines schon. Gibt es keine groessere, gilt die groesste.
 */
export function nearestWidth(provider: ImageProviderId, want: number): number {
  const ladder = heroWidthsFor(provider);
  return ladder.find((w) => w >= want) ?? ladder[ladder.length - 1];
}

/**
 * Die Formatstufen, die der Hero kennt — in der Reihenfolge "klein zuerst".
 *
 * `jpeg` ist keine Stufe wie die anderen, sondern der Boden: was ein Browser bekommt, der von
 * sich aus nichts Moderneres zusagt. Er wird nie geraten, sondern nur dann gewaehlt, wenn der
 * Client im `Accept` nichts Besseres anbietet.
 */
export type HeroFormat = "avif" | "webp" | "jpeg";

/**
 * Das Format, das dieser Client bekommt — allein aus seinem `Accept`.
 *
 * KEINE Browserkennung, kein Raten: ein Browser, der AVIF anzeigen kann, sagt das in jeder
 * Bildanfrage selbst. Damit ist der Weg fuer alte Browser derselbe wie fuer neue — sie
 * bekommen schlicht die Stufe, die sie zusagen —, und ein `<picture>`-Geruest braucht es
 * nicht. Das ist hier kein Schoenheitsargument, sondern der Grund, warum die ADRESSE des
 * Bildes fuer alle gleich bleibt: React 19 legt fuer jedes SSR-`<img>` von sich aus ein
 * `<link rel="preload" as="image">` in den Kopf (siehe `components/ui/Flag.tsx`). Stuende das
 * Format in der Adresse, zeigte dieser Vorablader auf eine andere Datei als die, die der
 * Browser dann nimmt — und das LCP-Bild kaeme ZWEIMAL. Mit Aushandlung ueber `Accept` kann das
 * per Konstruktion nicht passieren.
 *
 * Die Antwort darauf MUSS `Vary: Accept` tragen, sonst reicht ein Zwischenspeicher das AVIF
 * eines modernen Browsers an einen alten weiter (siehe die Route).
 */
export function negotiateFormat(accept: string | null | undefined): HeroFormat {
  const a = (accept ?? "").toLowerCase();
  if (a.includes("image/avif")) return "avif";
  if (a.includes("image/webp")) return "webp";
  return "jpeg";
}

/**
 * Das Format, das DIESER Anbieter von den dreien wirklich liefern kann.
 *
 * Commons kennt kein AVIF — `…jpg.avif` wird mit HTTP 400 beantwortet (gemessen 12.10.2026).
 * Ein Client, der AVIF zusagt, kann WebP immer auch; die Rueckstufung ist also verlustfrei.
 */
export function formatFor(provider: ImageProviderId, want: HeroFormat): HeroFormat {
  if (provider === "wikimedia" && want === "avif") return "webp";
  return want;
}

/**
 * Die Adresse desselben Bildes in der gewuenschten Breite und im gewuenschten Format.
 *
 * Gibt die Ausgangsadresse unveraendert zurueck, wenn der Anbieter keine Umrechnung kennt oder
 * die Adresse nicht das erwartete Muster hat — lieber ein zu grosses Bild als ein kaputtes.
 */
export function widthVariant(
  provider: ImageProviderId,
  url: string,
  width: number,
  format: HeroFormat = "jpeg",
): string {
  try {
    const fmt = formatFor(provider, format);
    switch (provider) {
      case "pexels":
        return pexelsWidth(url, width, fmt);
      case "wikimedia":
        return commonsWidth(url, nearestWidth("wikimedia", width), fmt);
      default:
        return url;
    }
  } catch {
    return url;
  }
}

/**
 * Pexels liefert seine `src`-Adressen mit angehaengten Parametern
 * (`?auto=compress&cs=tinysrgb&w=1880&h=…&dpr=1`). Die Breite wird ersetzt, die HOEHE muss
 * weg: bliebe sie stehen, wuerde der Anbieter auf das alte Format beschneiden und aus einem
 * 16:9-Foto bei 640 px ein verzerrtes Stueck machen.
 */
function pexelsWidth(url: string, width: number, format: HeroFormat): string {
  const u = new URL(url);
  u.searchParams.set("w", String(width));
  u.searchParams.delete("h");
  // `dpr` multipliziert die Breite nochmals — die Verdopplung steckt schon in der
  // gewaehlten Breite, also hier fest auf 1.
  u.searchParams.set("dpr", "1");
  if (!u.searchParams.has("auto")) u.searchParams.set("auto", "compress");
  if (!u.searchParams.has("cs")) u.searchParams.set("cs", "tinysrgb");
  // Das Format AUSDRUECKLICH benennen, obwohl Pexels auch ueber `Accept` verhandelt und beides
  // gemessen dasselbe Ergebnis liefert (w=960: AVIF 94.158 B, WebP 111.120 B, JPEG 141.718 B).
  // Ausdruecklich ist es trotzdem besser: so haengt das, was wir ausliefern, allein an dem
  // Format, das wir im eigenen `Vary`-Schluessel fuehren — und nicht daran, ob der Anbieter
  // einen durchgereichten Kopf heute so auslegt wie gestern.
  if (format === "jpeg") u.searchParams.delete("fm");
  else u.searchParams.set("fm", format);
  return u.toString();
}

/**
 * Commons-Vorschaubilder stehen unter
 * `…/commons/thumb/a/ab/Name.jpg/1880px-Name.jpg` — die Breite steht im letzten Segment.
 *
 * ZWEI FORMEN, und die zweite ist der Grund, warum diese Funktion mehr tut als eine Zahl zu
 * ersetzen. Die API liefert auf `iiurlwidth` nicht immer eine Vorschauadresse: ist das
 * Original schmaler als die gewuenschte Breite, reicht sie die ORIGINALADRESSE durch
 * (`…/commons/e/e8/Name.jpg`, von der API als "thumbnail_unscaled" markiert). Gaebe man die
 * unveraendert weiter, lieferte der Proxy einem 390-px-Telefon die Originaldatei — genau das,
 * was §35 verbietet. Aus der Originaladresse laesst sich die Vorschauadresse aber bilden: es
 * ist derselbe Pfad mit `thumb/` vor den beiden Hash-Segmenten und dem Breitensegment hinten.
 */
function commonsWidth(url: string, width: number, format: HeroFormat): string {
  const u = new URL(url);
  const segs = u.pathname.split("/");
  const last = segs[segs.length - 1];

  if (u.pathname.includes("/thumb/")) {
    const m = /^(?:qlow-|lossy-)?(\d+)px-(.+?)(?:\.webp)?$/.exec(last);
    if (!m) return url;
    segs[segs.length - 1] = commonsLeaf(width, m[2], format);
    u.pathname = segs.join("/");
    return u.toString();
  }

  // Original → Vorschau. `/wikipedia/commons/e/e8/Name.jpg`
  //            → `/wikipedia/commons/thumb/e/e8/Name.jpg/<w>px-Name.jpg`
  // Die beiden Segmente vor dem Dateinamen sind die Hash-Praefixe (ein Zeichen, zwei Zeichen);
  // passt das Muster nicht, bleibt die Adresse unangetastet — lieber ein zu grosses Bild als
  // eine erfundene Adresse.
  const i = segs.indexOf("commons");
  if (i < 0 || segs.length !== i + 4) return url;
  const [a, ab] = [segs[i + 1], segs[i + 2]];
  if (!/^[0-9a-f]$/.test(a) || !/^[0-9a-f]{2}$/.test(ab)) return url;
  u.pathname = [...segs.slice(0, i + 1), "thumb", a, ab, last, commonsLeaf(width, last, format)].join("/");
  return u.toString();
}

/**
 * Das letzte Pfadsegment eines Commons-Vorschaubildes — hier sitzt die ganze Formatfrage.
 *
 * Commons liest dieses eine Segment als Bauanweisung, und zwar in drei Teilen:
 *
 *   qlow-   960px-   Name.jpg   .webp
 *   └ Guete └ Breite └ Quelle   └ Zielformat
 *
 * `qlow-` ist der grosse Posten (−56 bis −62 %, siehe Kopf dieser Datei) und steht darum
 * IMMER davor, unabhaengig vom Format. Das angehaengte `.webp` kommt nur dazu, wenn der Client
 * WebP zugesagt hat; `.avif` gibt es bei diesem Dienst nicht (HTTP 400), weshalb `formatFor`
 * AVIF-Clients schon vorher auf WebP zurueckstuft.
 *
 * Dass `qlow-` bei Dateien greift, die gar kein JPEG sind (eine SVG-Vorschau etwa), ist
 * geprueft und unschaedlich: der Dienst liefert dann einfach das normale Bild mit 200. Den
 * verbleibenden Rest — ein Praefix, das ein Anbieterwechsel irgendwann nicht mehr kennt —
 * faengt der Rueckfall in der Bildproxy-Route ab, nicht diese reine Funktion.
 */
function commonsLeaf(width: number, name: string, format: HeroFormat): string {
  return `qlow-${width}px-${name}${format === "jpeg" ? "" : ".webp"}`;
}

/**
 * Der `srcset`-Wert fuer den Hero.
 *
 * Alle Breiten zeigen auf den EIGENEN Bildproxy (§48: keine Drittanbieter-Anfrage aus dem
 * Browser), der die Umrechnung oben serverseitig anwendet.
 */
export function heroSrcSet(proxyBase: string, provider: ImageProviderId): string {
  return heroWidthsFor(provider)
    .map((w) => `${proxyBase}?w=${w} ${w}w`)
    .join(", ");
}

/**
 * Der `sizes`-Wert.
 *
 * Er beschreibt, wie breit der Hero TATSAECHLICH steht — nicht, wie breit das Fenster ist.
 * Unter `lg` fuellt er die Spalte abzueglich der Seitenraender, ab `lg` steht links die
 * Navigationsleiste und rechts (auf sehr breiten Schirmen) die Seitenspalte, also bleibt
 * deutlich weniger als 100vw. Ein falsches `sizes` ist der haeufigste Grund, warum ein
 * korrektes `srcset` trotzdem das groesste Bild laedt.
 */
export const HERO_SIZES = "(min-width: 1536px) 900px, (min-width: 1024px) 66vw, calc(100vw - 2rem)";
