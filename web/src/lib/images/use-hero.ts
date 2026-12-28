"use client";

/**
 * DIE HERO-AUFLOESUNG FUER EINE CLIENT-FLAECHE.
 *
 * Die Uebersicht kennt ihren Ort erst im Browser — nach der Geolokalisierung oder einer Suche.
 * Dieser Haken holt die Auflösung dazu von `/api/hero/<cc>/<slug>`.
 *
 * DER RUECKFALLWERT IST DER WETTERVERLAUF, nicht "laedt noch". Das ist der Kniff gegen den
 * Layout-Sprung (§37): der Hero hat vom ersten Anstrich an eine fertige Flaeche, und ein Foto
 * legt sich spaeter darueber, falls es eines gibt. Es gibt keinen Zustand, in dem die Seite
 * auf etwas wartet.
 *
 * `seed` ist die serverseitig aufgeloeste Antwort fuer den Ankerort, den HomeBody mitliefert.
 * Sie steht OHNE Zustand direkt im Rueckgabewert — nicht als Anfangswert eines `useState`.
 * Der Unterschied ist nicht kosmetisch: als Anfangswert braeuchte es einen Effekt, der ihn bei
 * einem Ortswechsel zurueck zum Ankerort wieder einsetzt, und ein `setState` unmittelbar im
 * Effekt loest Folgerenderdurchlaeufe aus (react-hooks/set-state-in-effect faengt genau das).
 * Abgeleitet statt gespeichert gibt es das Problem nicht.
 *
 * Der geholte Wert traegt SEINEN Schluessel mit sich. Ohne ihn stuende nach einem Ortswechsel
 * das Foto des alten Ortes ueber dem Wetter des neuen, bis die neue Antwort da ist.
 */
import { useEffect, useState } from "react";
import type { HeroResolution } from "./types";

const FALLBACK: HeroResolution = { type: "weather-fallback" };

export interface HeroPlace {
  countryCode: string;
  /** Der URL-Slug des Ortes, wie ihn auch `/weather/<land>/<slug>` traegt. */
  slug: string;
  name: string;
  country: string;
  region?: string;
  lat: number;
  lon: number;
  population?: number;
}

export function useHeroImage(place: HeroPlace | null, seed?: { key: string; hero: HeroResolution }): HeroResolution {
  const key = place ? `${place.countryCode.toLowerCase()}:${place.slug}` : "";
  const seedTrifft = !!seed && !!key && seed.key === key;
  const [geholt, setGeholt] = useState<{ key: string; hero: HeroResolution } | null>(null);

  useEffect(() => {
    // Der Ankerort ist serverseitig schon aufgeloest — nichts zu holen.
    if (!place || !key || seedTrifft) return;

    // Ein Ortswechsel waehrend der Anfrage darf die Antwort des ALTEN Ortes nicht mehr
    // einsetzen.
    let aktuell = true;
    const ctl = new AbortController();
    const q = new URLSearchParams({
      lat: String(place.lat),
      lon: String(place.lon),
      name: place.name,
      country: place.country,
    });
    if (place.region) q.set("region", place.region);
    if (place.population) q.set("pop", String(place.population));

    const adresse = `/api/hero/${encodeURIComponent(place.countryCode.toLowerCase())}/${encodeURIComponent(place.slug)}?${q}`;

    // NACHFRAGEN, SOLANGE GESUCHT WIRD. Beim ersten Besuch eines Ortes antwortet die Route
    // sofort mit dem Wetterverlauf und sucht im Hintergrund; das Foto liegt ein paar Sekunden
    // spaeter bereit. Frueher fragte der Haken genau EINMAL — und die Uebersicht blieb auf
    // dem Verlauf stehen, solange man sie ansah (gemessen am 21.09.2026 an Rabat: nach 54 s
    // antwortete die Route mit `photo`, die Seite zeigte weiter den Verlauf).
    //
    // Die Abstaende wachsen (2, 4, 8, 15, 30 s) und enden nach gut einer Minute: dauert die
    // Suche laenger, ist sie gescheitert oder das Budget erschoepft, und dann ist der Verlauf
    // die richtige Antwort. Ein Foto blendet ein, ohne dass etwas springt — der Hero hat
    // seine Hoehe schon (siehe WeatherHeroPhoto).
    const ABSTAENDE = [2_000, 4_000, 8_000, 15_000, 30_000];
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Ein FEHLER (Netz weg, Route 5xx, kaputtes JSON) ist nicht endgueltig: frueher endete
    // er sofort im Verlauf, auch wenn der naechste Versuch Sekunden spaeter das Foto
    // gebracht haette. Er teilt sich deshalb dasselbe wachsende Budget wie `pending`
    // (2, 4, 8, 15, 30 s, dann Schluss) — mehr als gut eine Minute Nachfragen waere
    // kein Wiederholen mehr, sondern Haemmern auf einer kaputten Route.
    const frage = (versuch: number) => {
      const spaeterNochmal = () => {
        if (versuch < ABSTAENDE.length) {
          timer = setTimeout(() => frage(versuch + 1), ABSTAENDE[versuch]);
        }
      }; 
      // Kein `cache: "no-store"` hier: die ROUTE schickt fuer eine vorlaeufige Antwort selbst
      // `Cache-Control: no-store`, und nur die darf nicht im Browser liegen bleiben. (Der
      // Waechter lib/api/render-path-caching.test.ts duldet no-store in lib/ grundsaetzlich
      // nicht — zu Recht, denn im Renderpfad nimmt es eine Route aus der ISR.)
      fetch(adresse, { signal: ctl.signal })
        .then((r) => {
          if (!r.ok) throw new Error(`hero ${r.status}`);
          return r.json();
        })
        .then((j: HeroResolution) => {
          if (!aktuell) return;
          if (j?.type === "photo") {
            setGeholt({ key, hero: j });
            return;
          }
          setGeholt({ key, hero: FALLBACK });
          if (j?.pending) spaeterNochmal(); 
        })
        .catch(() => {
          // Der Verlauf steht sofort (gestaltet, kein Fehlerzustand) — aber der Versuch
          // wird mit Backoff wiederholt statt endgueltig aufgegeben. Nach einem
          // Ortswechsel/Unmount (`aktuell` falsch, Abort) fragt nichts mehr nach.
          if (!aktuell) return;
          setGeholt({ key, hero: FALLBACK });
          spaeterNochmal(); 
        });
    };
    frage(0);

    return () => {
      aktuell = false;
      ctl.abort();
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, seedTrifft, place?.lat, place?.lon]);

  if (seedTrifft) return seed!.hero;
  return geholt?.key === key ? geholt.hero : FALLBACK;
}
