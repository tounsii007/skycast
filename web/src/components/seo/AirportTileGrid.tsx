// Die Kachelreihe des Flughafen-Hubs — reine Darstellung, KEINE Hooks und keine Direktive:
// so darf sie sowohl die SSR-Reihe (AirportHubBoard, Server) als auch der Block am
// Besucherort (AirportHubNearby, Client) einsetzen. Eine Komponente ohne "use client" und
// ohne server-only-Import erbt die Umgebung ihres Aufrufers.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { tint } from "@/lib/colors";
import type { AirportTile } from "@/lib/seo/airport-tiles";

export function AirportTileGrid({ tiles }: { tiles: AirportTile[] }) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map((t) => (
        <li key={t.iata}>
          <Link href={t.href} className="block rounded-2xl inset-surface px-3.5 py-3 transition hover:bg-veil">
            <span className="flex items-center gap-2">
              <span className="flag-dot">
                <Flag code={t.countryCode} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{t.label}</span>
              <span className="font-mono text-xs text-ink-dim">{t.iata}</span>
            </span>
            <span className="mt-2 flex flex-wrap items-baseline gap-2">
              <span
                className="inline-flex items-baseline rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{ background: tint(t.catColor, 16), color: t.catColor }}
              >
                {t.cat}
              </span>
              {t.distance ? <span className="tnum text-xs text-ink-dim">{t.distance}</span> : null}
            </span>
            <span className="sr-only">{t.country}</span>
            {/* Etikett OBEN, Wert darunter — nicht nebeneinander: auf 375 px teilen sich zwei
                Spalten rund 150 px, und „Wolkenuntergrenze" neben „Unbegrenzt" lief dort
                ineinander (Nutzerbefund 18.09.2026). Gestapelt hat jede Zeile die volle
                Spaltenbreite, und der Wert bleibt einzeilig. */}
            <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {t.facts.map((f) => (
                <span key={f.label} className="flex flex-col gap-0.5 text-[13px]" title={f.note}>
                  {/* Silbentrennung am Etikett. Gestapelt (siehe oben) hat es die volle
                      Spaltenbreite — „Wolkenuntergrenze" ist aber EIN deutsches Kompositum ohne
                      Umbruchstelle und lief bei 1024 px trotzdem 2 px darueber hinaus, zwoelf
                      Mal je Seite (gemessen 03.10.2026 auf /de/airport-weather und
                      /de/aviation-weather). Zwei Pixel sind wenig — aber es ist dieselbe
                      Ursache wie die 43 px auf der Surfseite, und die Behandlung ist dieselbe. */}
                  <span className="hyphens-auto text-[11px] leading-tight text-ink-dim [overflow-wrap:break-word]">{f.label}</span>
                  {/* Ein fehlender Wert wird BENANNT, nicht durch einen Strich ersetzt — und er
                      steht dann im Fliesstext-Stil, nicht im Ziffernsatz: „keine Meldung" in
                      tnum neben „36 km" liest sich wie ein weiterer Messwert. Die Begruendung
                      haengt als title an der Zelle (f.note). */}
                  <span className={f.missing ? "text-ink-dim" : "tnum whitespace-nowrap text-ink-soft"}>{f.value}</span>
                </span>
              ))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
