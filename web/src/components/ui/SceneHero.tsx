// Der Kopf mit der animierten Szene — die Ueberschrift ueber einem Bild, nicht daneben.
//
// Strand- und Ski-Hub fuehrten diesen Kopf Zeile fuer Zeile gleich; nur die Szene, das Symbol
// und die Texte unterschieden sich. Beide tragen auch dieselben drei hart erarbeiteten Details,
// und die sind der Grund, warum das hier EIN Baustein ist und nicht zwei Kopien:
//
//   · Der Kasten waechst mit seinem Text (`min-h`, Inhalt im Fluss) statt auf festen 176 px. Auf
//     einem Telefon fuellten ein zweizeiliger Titel und ein dreizeiliger Vorspann die ganze Hoehe
//     und schoben den weissen Titel hinauf in den hellen Himmel, wo der Verlauf schon verblasst
//     war — im hellen Thema unlesbar (11.09.2026).
//   · Die Ueberschrift steht ZUERST im DOM, das schmueckende Symbol danach; `order-*` haelt die
//     Reihe optisch gleich. Warum das zaehlt: seo/heading-icon-order.guard.test.ts.
//   · `min-w-0` an der Ueberschrift. Die automatische Mindestbreite eines Flex-Kindes ist seine
//     min-content-Breite, also sein LAENGSTES WORT, und `break-words` aendert daran nichts — die
//     Regel wirkt beim Umbruch, nicht bei dieser Berechnung. Auf Finnisch ragte die Ski-
//     Ueberschrift dadurch bei 320 px um 57 px aus ihrem Kasten, und weil der `overflow-hidden`
//     traegt, rollte nichts: sie war schlicht abgeschnitten (24.09.2026).
//
// Keine Client-Direktive: der Baustein hat keine eigenen Haken und passt so in beide Welten.
import type { ReactNode } from "react";

export function SceneHero({
  scene,
  icon,
  title,
  intro,
}: {
  /** Die animierte Szene im Hintergrund (BeachScene, SkiScene, …). */
  scene: ReactNode;
  /** Das schmueckende Symbol neben der Ueberschrift — im DOM NACH ihr. */
  icon: ReactNode;
  title: string;
  intro: string;
}) {
  return (
    <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10">
      <div className="relative flex min-h-52 flex-col justify-end sm:min-h-56">
        {scene}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/5" />
        <div className="relative flex flex-col gap-2 p-5 pt-20 sm:p-6 sm:pt-24">
          <div className="flex items-center gap-3">
            <h1 className="order-2 min-w-0 text-2xl font-bold tracking-tight text-white drop-shadow-md text-balance hyphens-auto break-words sm:text-3xl">{title}</h1>
            <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
              {icon}
            </span>
          </div>
          <p className="text-sm text-white/85 drop-shadow">{intro}</p>
        </div>
      </div>
    </header>
  );
}
