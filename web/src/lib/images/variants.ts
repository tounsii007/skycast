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
 * Die Adresse desselben Bildes in der gewuenschten Breite.
 *
 * Gibt die Ausgangsadresse unveraendert zurueck, wenn der Anbieter keine Umrechnung kennt oder
 * die Adresse nicht das erwartete Muster hat — lieber ein zu grosses Bild als ein kaputtes.
 */
export function widthVariant(provider: ImageProviderId, url: string, width: number): string {
  try {
    switch (provider) {
      case "pexels":
        return pexelsWidth(url, width);
      case "wikimedia":
        return commonsWidth(url, nearestWidth("wikimedia", width));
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
function pexelsWidth(url: string, width: number): string {
  const u = new URL(url);
  u.searchParams.set("w", String(width));
  u.searchParams.delete("h");
  // `dpr` multipliziert die Breite nochmals — die Verdopplung steckt schon in der
  // gewaehlten Breite, also hier fest auf 1.
  u.searchParams.set("dpr", "1");
  if (!u.searchParams.has("auto")) u.searchParams.set("auto", "compress");
  if (!u.searchParams.has("cs")) u.searchParams.set("cs", "tinysrgb");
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
function commonsWidth(url: string, width: number): string {
  const u = new URL(url);
  const segs = u.pathname.split("/");
  const last = segs[segs.length - 1];

  if (u.pathname.includes("/thumb/")) {
    const m = /^(\d+)px-(.+)$/.exec(last);
    if (!m) return url;
    segs[segs.length - 1] = `${width}px-${m[2]}`;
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
  u.pathname = [...segs.slice(0, i + 1), "thumb", a, ab, last, `${width}px-${last}`].join("/");
  return u.toString();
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
