"use client";

/**
 * DER HERO DER ORTSSEITE, SOLANGE DAS FOTO NOCH GESUCHT WIRD.
 *
 * Die Ortsseite ist ISR-gerendert und bis zu 30 Minuten zwischengespeichert. Kennt die Ablage
 * den Ort beim Rendern noch nicht, stoesst der Resolver die Suche an und antwortet mit dem
 * Wetterverlauf (`pending`). Ohne diese Huelle stand dann eine halbe Stunde lang der Verlauf
 * auf der Seite, obwohl das Foto nach wenigen Sekunden bereitlag — dieselbe Luecke, die die
 * Uebersicht bis v1.33.31 hatte.
 *
 * NUR FUER DEN FALL `pending`. Ist das Bild beim Rendern bekannt (der Normalfall), bleibt der
 * Hero eine reine Server-Komponente und diese Huelle wird gar nicht geladen. Der SSR-Inhalt ist
 * in beiden Faellen derselbe: Temperatur, Ort und Zustand stehen im ausgelieferten HTML.
 *
 * Das Foto veraendert mehr als den Hintergrund — Schutzverlauf und Textfarben haengen daran
 * (heroSurface). Deshalb rendert die Huelle den GANZEN Hero neu, statt nur eine Fotoschicht
 * einzublenden.
 */
import { WeatherHero, type WeatherHeroProps } from "./WeatherHero";
import { useHeroImage, type HeroPlace } from "@/lib/images/use-hero";

type Props = Omit<WeatherHeroProps, "creditLabel" | "photoAlt"> & {
  /** Der Ort fuer `/api/hero/<cc>/<slug>` — derselbe Schluessel wie beim Server-Aufruf. */
  livePlace: HeroPlace;
  /** ALT-Text, falls ein Foto kommt ("Marburg, Deutschland"). */
  photoAltText: string;
  /** "Foto: {name} · {provider}" — als Vorlage, weil eine Funktion keine Server-Grenze passiert. */
  creditTemplate: string;
};

export function LiveWeatherHero({ livePlace, photoAltText, creditTemplate, hero, ...rest }: Props) {
  const geholt = useHeroImage(hero.pending ? livePlace : null);
  const aktiv = hero.pending && geholt.type === "photo" ? geholt : hero;
  return (
    <WeatherHero
      {...rest}
      hero={aktiv}
      photoAlt={aktiv.type === "photo" ? photoAltText : ""}
      creditLabel={(name, provider) => creditTemplate.replace("{name}", name).replace("{provider}", provider)}
    />
  );
}
