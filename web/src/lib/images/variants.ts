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

/** Die Breiten, die der Hero anbietet. Deckt 320 px bis 2x-Desktop ab. */
export const HERO_WIDTHS = [640, 960, 1280, 1600, 1920] as const;
export type HeroWidth = (typeof HERO_WIDTHS)[number];

/** Ist `w` eine der angebotenen Breiten? Der Bildproxy laesst nur diese durch — sonst waere
 *  jede beliebige Breite ein eigener Cache-Eintrag und ein kostenloser Rechenauftrag. */
export function isHeroWidth(w: number): w is HeroWidth {
  return (HERO_WIDTHS as readonly number[]).includes(w);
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
        return commonsWidth(url, width);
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
 * Eine Adresse OHNE `/thumb/` ist die Originaldatei; fuer die gibt es keine Umrechnung ueber
 * den Pfad, und sie wird unveraendert zurueckgegeben. Der Resolver fragt die Schnittstelle
 * ohnehin mit `iiurlwidth` an, bekommt also fast immer eine Vorschauadresse.
 */
function commonsWidth(url: string, width: number): string {
  const u = new URL(url);
  if (!u.pathname.includes("/thumb/")) return url;
  const segs = u.pathname.split("/");
  const last = segs[segs.length - 1];
  const m = /^(\d+)px-(.+)$/.exec(last);
  if (!m) return url;
  segs[segs.length - 1] = `${width}px-${m[2]}`;
  u.pathname = segs.join("/");
  return u.toString();
}

/**
 * Der `srcset`-Wert fuer den Hero.
 *
 * Alle Breiten zeigen auf den EIGENEN Bildproxy (§48: keine Drittanbieter-Anfrage aus dem
 * Browser), der die Umrechnung oben serverseitig anwendet.
 */
export function heroSrcSet(proxyBase: string): string {
  return HERO_WIDTHS.map((w) => `${proxyBase}?w=${w} ${w}w`).join(", ");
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
