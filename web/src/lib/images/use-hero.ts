"use client";

/**
 * DIE HERO-AUFLOESUNG FUER EINE CLIENT-FLAECHE.
 *
 * Die Uebersicht kennt ihren Ort erst im Browser — nach der Geolokalisierung oder einer Suche.
 * Dieser Haken holt die Auflösung dazu von `/api/hero/<cc>/<slug>`.
 *
 * DER ANFANGSWERT IST DER WETTERVERLAUF, nicht "laedt noch". Das ist der ganze Kniff gegen den
 * Layout-Sprung (§37): der Hero hat vom ersten Anstrich an eine fertige Flaeche, und ein Foto
 * legt sich spaeter darueber, falls es eines gibt. Es gibt keinen Zustand, in dem die Seite
 * auf etwas wartet.
 *
 * `seed` ist die serverseitig aufgeloeste Antwort fuer den Ankerort, den HomeBody mitliefert.
 * Solange der Besucher bei diesem Ort bleibt — das ist der Normalfall auf der Startseite —
 * wird gar nichts geholt, und das serverseitig gerenderte Foto steht schon im HTML.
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
  const [hero, setHero] = useState<HeroResolution>(seed && seed.key === key ? seed.hero : FALLBACK);

  useEffect(() => {
    if (!place || !key) return;
    // Der Ankerort ist schon aufgeloest — keine Anfrage.
    if (seed && seed.key === key) {
      setHero(seed.hero);
      return;
    }

    // Ein Ortswechsel waehrend der Anfrage darf die Antwort des ALTEN Ortes nicht mehr
    // einsetzen — sonst stuende das Foto von Marburg ueber dem Wetter von Hamburg.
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

    fetch(`/api/hero/${encodeURIComponent(place.countryCode.toLowerCase())}/${encodeURIComponent(place.slug)}?${q}`, {
      signal: ctl.signal,
    })
      .then((r) => (r.ok ? r.json() : FALLBACK))
      .then((j: HeroResolution) => {
        if (aktuell) setHero(j?.type === "photo" ? j : FALLBACK);
      })
      .catch(() => {
        // Jeder Fehlerweg endet im Wetterverlauf — und der ist gestaltet, kein Fehlerzustand.
        if (aktuell) setHero(FALLBACK);
      });

    return () => {
      aktuell = false;
      ctl.abort();
    };
    // `seed` ist ueber die ganze Lebensdauer derselbe Wert (er kommt als Prop vom Server).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, place?.lat, place?.lon]);

  return hero;
}
