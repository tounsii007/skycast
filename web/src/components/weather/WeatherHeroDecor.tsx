/**
 * DIE WETTER-DEKO ueber dem Hero-Grund (§13).
 *
 * Jede Lage bekommt eine eigene, stille Ebene: eine Sonnenkorona, ein Mondschein, ziehende
 * Wolkenbaender, Regenstreifen, ein Blitzschein. Sie traegt keine Information — der Zustand
 * steht als Wort und als Symbol daneben —, sie traegt die Atmosphaere. Deshalb durchgehend
 * `aria-hidden` (§39: "dekorative Wetterlayer: aria-hidden").
 *
 * REINES CSS, KEIN CANVAS. §17 verlangt es fuer den Regen ausdruecklich ("KEINE
 * performanceintensive Canvas-Animation"), und der Grund gilt fuer alle Lagen: der
 * Seitenhintergrund (WeatherBackground) betreibt bereits ein Partikelsystem, und ein zweites
 * im Hero waere auf einem Mittelklasse-Telefon ein zweiter Dauerverbraucher direkt neben dem
 * LCP-Element. Was hier steht, sind Verlaeufe und wiederholte Muster — der Compositor zeichnet
 * sie einmal.
 *
 * BEWEGUNG NUR, WENN SIE ERWUENSCHT IST. Jede Animation haengt an `motion-safe:`, also an
 * `prefers-reduced-motion: no-preference`. Ohne die Einwilligung steht dieselbe Ebene still —
 * sie verschwindet nicht, sie bewegt sich nur nicht.
 *
 * UEBER EINEM FOTO WENIGER. Ein Stadtfoto hat seinen eigenen Himmel; eine zweite Sonne darueber
 * ist ein Fehler, kein Effekt. Mit Foto bleiben nur die Lagen, die als WETTER ueber dem Bild
 * liegen koennen (Regen, Nebel), und auch die leiser.
 */
import type { CSSProperties } from "react";
import type { HeroAsset } from "@/lib/weather/themes";

interface Props {
  asset: HeroAsset;
  /** Die Akzentfarbe der Oberflaeche — Sonne, Mond und Blitz leihen sie sich. */
  accent: string;
  /** Liegt ein Foto darunter? Dann faellt die Himmelsdeko weg und der Rest wird leiser. */
  hasPhoto: boolean;
}

export function WeatherHeroDecor({ asset, accent, hasPhoto }: Props) {
  switch (asset) {
    case "sun":
      // Ueber einem Foto nicht: das Bild hat seine eigene Sonne.
      return hasPhoto ? null : <Glow accent={accent} x="78%" y="-10%" size="60%" strength={0.55} />;

    case "moon":
      return hasPhoto ? null : <Glow accent={accent} x="80%" y="-6%" size="44%" strength={0.3} />;

    case "haze":
      return hasPhoto ? null : <Glow accent={accent} x="70%" y="-14%" size="72%" strength={0.42} />;

    case "clouds":
      return hasPhoto ? null : <Clouds />;

    case "mist":
      return <Mist strength={hasPhoto ? 0.35 : 1} />;

    case "rain":
      return <Rain density={hasPhoto ? 0.5 : 1} />;

    case "heavyRain":
      return <Rain density={hasPhoto ? 0.7 : 1.4} />;

    case "storm":
      return (
        <>
          <Rain density={hasPhoto ? 0.7 : 1.3} />
          <Flash accent={accent} />
        </>
      );

    case "snow":
      return <Snow density={hasPhoto ? 0.5 : 1} />;

    default:
      return null;
  }
}

/** Ein weicher Lichtschein — Sonne, Mond, Hitzedunst. Ein Verlauf, keine Animation. */
function Glow({ accent, x, y, size, strength }: { accent: string; x: string; y: string; size: string; strength: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background: `radial-gradient(circle ${size} at ${x} ${y}, ${accent} 0%, transparent 70%)`,
        opacity: strength,
        // `screen` laesst den Schein den Grund AUFHELLEN, statt ihn zu ueberdecken — sonst
        // liegt ein farbiger Fleck auf dem Verlauf statt Licht darin.
        mixBlendMode: "screen",
      }}
    />
  );
}

/** Zwei sehr weiche, langsam ziehende Baender — Wolken, nicht Wolkenformen. */
function Clouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -left-1/4 top-[6%] h-[38%] w-[150%] motion-safe:animate-[heroDrift_60s_linear_infinite]"
        style={{
          background:
            "radial-gradient(60% 100% at 20% 50%, rgba(255,255,255,0.20) 0%, transparent 70%), radial-gradient(50% 100% at 62% 40%, rgba(255,255,255,0.14) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -left-1/3 top-[22%] h-[30%] w-[150%] motion-safe:animate-[heroDrift_92s_linear_infinite]"
        style={{ background: "radial-gradient(55% 100% at 40% 50%, rgba(255,255,255,0.12) 0%, transparent 72%)" }}
      />
    </div>
  );
}

/** Nebel: waagerechte Schleier, die den unteren Bildrand verschlucken. */
function Mist({ strength }: { strength: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        opacity: strength,
        background:
          "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.10) 38%, rgba(255,255,255,0.16) 55%, transparent 78%)",
      }}
    />
  );
}

/**
 * Regen als gekachelter Verlauf, bewegt per `transform`.
 *
 * DIE KACHEL IST DER PUNKT. Ein `repeating-linear-gradient` allein laesst sich nicht als Regen
 * bewegen: das Muster ist ENTLANG der Streifen unveraenderlich, eine Bewegung in diese Richtung
 * ist also unsichtbar — und die einzige sichtbare Richtung steht quer dazu und sieht aus wie
 * seitliches Driften, nicht wie Fallen.
 *
 * Mit einer Kachel fester Groesse (`background-size`) gibt es dagegen eine Periode: verschiebt
 * man die Ebene um GENAU eine Kachelhoehe nach unten, ist das Bild wieder identisch. Die
 * Schleife ist damit nahtlos, und weil sie ein `transform` ist, laeuft sie im Compositor — kein
 * Neuzeichnen, kein Layout. Das ist der Unterschied zu einem Canvas mit hundert Tropfen je Bild
 * (§17: "KEINE performanceintensive Canvas-Animation").
 *
 * Die Kachelhoehe steht als `--hero-tile-h` am Element, damit ein einziges Keyframe fuer alle
 * Ebenen reicht (siehe globals.css).
 */
function Rain({ density }: { density: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -inset-y-1/2 inset-x-0 motion-safe:animate-[heroFall_0.9s_linear_infinite]"
        style={
          {
            opacity: Math.min(1, 0.26 * density),
            backgroundImage:
              "linear-gradient(104deg, transparent 44%, rgba(255,255,255,0.62) 44%, rgba(255,255,255,0.62) 47%, transparent 47%)",
            backgroundSize: "14px 60px",
            "--hero-tile-h": "60px",
          } as CSSProperties
        }
      />
    </div>
  );
}

/** Schnee: zwei versetzte Punktkacheln, langsamer als der Regen und mit eigener Periode. */
function Snow({ density }: { density: number }) {
  const dots = (size: number, alpha: number) =>
    `radial-gradient(circle ${size}px at ${size * 3}px ${size * 4}px, rgba(255,255,255,${alpha}) 0 ${size}px, transparent ${size}px)`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -inset-y-1/2 inset-x-0 motion-safe:animate-[heroFall_14s_linear_infinite]"
        style={
          {
            opacity: 0.6 * density,
            backgroundImage: dots(2, 0.9),
            backgroundSize: "56px 72px",
            "--hero-tile-h": "72px",
          } as CSSProperties
        }
      />
      <div
        className="absolute -inset-y-1/2 inset-x-0 motion-safe:animate-[heroFall_22s_linear_infinite]"
        style={
          {
            opacity: 0.4 * density,
            backgroundImage: dots(1.4, 0.8),
            backgroundSize: "38px 54px",
            "--hero-tile-h": "54px",
          } as CSSProperties
        }
      />
    </div>
  );
}

/**
 * Der Blitzschein.
 *
 * Er blitzt kurz und selten (alle acht Sekunden, 6 % der Zeit sichtbar). Bewusst ein SCHEIN
 * und keine gezeichnete Blitzfigur: eine Figur an fester Stelle wird nach dem zweiten Mal zur
 * Schleife, ein Schein bleibt Wetter. Und bewusst in der Akzent- statt einer Warnfarbe — §18:
 * "Rote Warnfarben nur verwenden, wenn tatsaechlich eine Wetterwarnung existiert."
 */
function Flash({ accent }: { accent: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-0 motion-safe:animate-[heroFlash_8s_ease-out_infinite]"
      style={{
        background: `radial-gradient(70% 50% at 62% 12%, ${accent} 0%, transparent 62%)`,
        mixBlendMode: "screen",
      }}
    />
  );
}
