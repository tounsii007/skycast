// SERVER-ONLY — Live-Zeile und eigener Absatz fuer die EINSTIEGSSEITEN der vier
// Sammel-Vertikalen (/beach-weather, /ski-weather, /mountains, /surf-spots).
//
// Befund vom 19.09.2026, live gemessen NACH dem Deploy von v1.28.8: die Laender- und
// Kontinentseiten tragen jetzt eigene Texte und Messwerte — die Seiten EINE EBENE DARUEBER
// aber nicht, und genau die stehen in der Hauptnavigation:
//
//   /de/beach-weather   105 Woerter Fliesstext · 5.956 Woerter gesamt · 0 Messwerte
//   /de/ski-weather      86 · 1.216 · 0
//   /de/mountains       186 · 5.411 · 0
//   /de/surf-spots      145 ·   952 · 0
//
// Also dasselbe Muster wie vorher: eine Wand aus Namen, ein paar Saetze darueber, die
// beschreiben, was die DETAILSEITE zeigt. Dieselbe Maschine behebt es auch hier.
//
// WARUM EINE STICHPROBE und nicht die ganze Liste: /beach-weather fuehrt 2.405 Straende.
// Deren Werte zu holen waeren 13 gebuendelte Anfragen je Zwischenspeicher-Fenster — fuer eine
// Zeile, die ohnehin nur ein Dutzend Eintraege zeigt. Die Stichprobe ist deterministisch
// (Schrittweite, teilerfremd zur Listenlaenge) und global gestreut, hoechstens zwei je Land:
// zwoelf aufeinanderfolgende Eintraege waeren zwoelf spanische Straende, und die Spanne im
// Absatz saegte dann nichts aus.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { stableHash } from "@/lib/seo/stable-hash";
import { collectionLive, type CollectionVertical } from "@/lib/seo/collection-live";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import type { PageLang } from "@/lib/seo/i18n-seo";

/** Genug fuer eine aussagekraeftige Spanne, wenig genug fuer EINE gebuendelte Anfrage. */
const N = 12;

export interface HubEntry {
  name: string;
  /** Bereits lokalisierter Anzeigename, falls die Vertikale eine eigene Namenstabelle hat. */
  label?: string;
  countryCode: string;
  lat: number;
  lon: number;
  /** Zielpfad OHNE Sprachpraefix, z. B. "/beach-weather/tavira". */
  href: string;
  elevationM?: number;
}

/**
 * Streuende Stichprobe: Schrittweite statt am Stueck, hoechstens zwei je Land.
 *
 * Die Schrittweite muss TEILERFREMD zur Listenlaenge sein, sonst laeuft sie im Kreis — 17 auf
 * 119 Eintraegen trifft genau sieben Indizes. Derselbe Fehler ist mir in ViewHubLive schon
 * einmal passiert; deshalb hier dieselbe Hochzaehlung.
 *
 * Sie muss ausserdem GROSS genug sein. Mit fester Schrittweite 17 deckten zwoelf Griffe auf
 * 1.550 Gipfeln nur 187 Indizes ab — und weil die Gipfelliste nach Hoehe sortiert ist, waren
 * das zwoelf asiatische Siebentausender und kein Mont Blanc, kein Kilimandscharo, kein Aconcagua.
 * Der Schritt ist deshalb die Listenlaenge geteilt durch die Zahl der Griffe: dann spannen die
 * zwoelf Griffe genau einmal ueber die ganze Liste.
 */
export function spreadSample<T extends { countryCode: string }>(items: T[], n: number, seedKey: string): T[] {
  if (items.length <= n) return items;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  let step = Math.max(2, Math.floor(items.length / n));
  while (gcd(step, items.length) !== 1) step++;
  const start = stableHash(seedKey) % items.length;
  const out: T[] = [];
  const perCountry = new Map<string, number>();
  for (let i = 0; i < items.length && out.length < n; i++) {
    const c = items[(start + i * step) % items.length];
    const k = perCountry.get(c.countryCode) ?? 0;
    if (k >= 2) continue;
    perCountry.set(c.countryCode, k + 1);
    out.push(c);
  }
  return out;
}

export async function CollectionHubLive({
  vertical,
  lang,
  prefix,
  entries,
}: {
  vertical: CollectionVertical;
  lang: PageLang;
  /** "" fuer Englisch, sonst "/<lang>". */
  prefix: string;
  entries: HubEntry[];
}) {
  const picked = spreadSample(entries, N, `hub:${vertical}`);
  if (picked.length < 4) return null;

  const live = await collectionLive({
    entries: picked.map((e) => ({ name: e.label ?? e.name, lat: e.lat, lon: e.lon, elevationM: e.elevationM })),
    lang,
    vertical,
    region: ps(lang, "common.worldwide"),
    seedKey: `hub:${vertical}`,
    // Die Seite listet ALLE Eintraege; gemessen werden nur zwoelf. Ohne diese Angabe behauptet
    // der Zaehlsatz die Groesse der Stichprobe statt die der Liste.
    total: entries.length,
    // Und dieselbe Liste fuer die Geometrie: „die beiden Enden dieser Seite" muss die Enden
    // der 2.405 Straende nennen, nicht die der zwoelf gemessenen. Kostet keinen Abruf.
    geoAll: entries.map((e) => ({ name: e.label ?? e.name, lat: e.lat, lon: e.lon, elevationM: e.elevationM })),
  });

  // Alle Abrufe tot → der Block verschwindet, statt eine Ueberschrift ueber Namen ohne Werte
  // zu stellen. Das Verzeichnis darunter traegt die Seite dann allein, wie zuvor.
  if (!live.chips.some(Boolean)) return null;

  // Dieselbe Karte wie "Weltweit" auf der Wetterseite und in ViewHubLive (22.09.2026):
  // sichtbare Ueberschrift, Flagge, Name, Wert fett in Tintenfarbe.
  const headingId = `hub-live-${vertical}`;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby={headingId}>
      {/* Nicht "Weltweit": der Zaehlsatz darunter beginnt selbst mit "Weltweit: 2.405 Straende …"
          — die Ueberschrift nennt, was die Chips zeigen (die Werte von jetzt). */}
      <h2 id={headingId} className="text-sm font-semibold text-ink">{ps(lang, "common.worldwide")} ? {live.chipLabel}</h2>
      {live.prose && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{live.prose}</p>}
      <ul className="mt-3 flex flex-wrap gap-2">
        {picked.map((e, i) => (
          <li key={e.href}>
            <Link href={`${prefix}${e.href}`} className="chip-icon">
              <Flag code={e.countryCode} className="-ms-0.5" />
              {e.label ?? e.name}
              {live.chips[i] && (
                <span className="tnum font-semibold text-ink">
                  {live.chips[i]}
                  <span className="ms-1 text-xs font-normal text-ink-dim">{live.chipLabel}</span>
                </span>
              )}
              {live.details?.[i] && <span className="block text-xs text-ink-soft">{live.details[i]}</span>}
              {/* Die Flagge traegt das Land visuell; ein Screenreader braucht es ausgeschrieben. */}
              <span className="sr-only">{localizedCountry(e.countryCode, lang, countryName(e.countryCode))}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
