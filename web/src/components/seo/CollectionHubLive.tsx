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
import { collectionLive, type CollectionVertical, type DetailPart } from "@/lib/seo/collection-live";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";
import { SEA_STATE_RAMP, WAVE_CUTS, bandIndexOf } from "@/lib/seo/beach-score";
import { summitTempColor, windAloftColor } from "@/lib/seo/mountain-bands";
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

/** Legenden-Groessen zuerst, in der Reihenfolge der Legende; alles Uebrige dahinter. */
function detailOrder(parts: DetailPart[], legendKeys: DetailPart["key"][]): DetailPart[] {
  const named = legendKeys.map((k) => parts.find((p) => p.key === k)).filter((p): p is DetailPart => !!p);
  return [...named, ...parts.filter((p) => !legendKeys.includes(p.key))];
}

/** Die Wellenhoehe in derselben Einstufung wie auf der Strandseite. */
function waveColor(v: number): { color: string } | undefined {
  const i = bandIndexOf(v, WAVE_CUTS);
  return i == null ? undefined : { color: SEA_STATE_RAMP[i] };
}

/**
 * Der Wind in derselben Einstufung wie auf der Berg-Ortsseite und der Gipfelseite.
 *
 * Am Meer ist er eine Nebenangabe; am Berg ist er DIE Zahl, an der eine Tour umkehrt — ab
 * 25 km/h spuerbar, ab 40 anstrengend, ab 60 ist ein ausgesetzter Grat kein Ort mehr zum Sein.
 * Die zweite Chipzeile fuehrte ihn in derselben Tintenfarbe, ob 5 oder 70 km/h dranstand.
 * Die Schnitte stehen in lib/seo/mountain-bands.ts, damit die Farbe hier und auf der
 * Detailseite dasselbe heisst.
 */
function windTint(v: number): { color: string } | undefined {
  const c = windAloftColor(v);
  return c === "var(--color-ink-dim)" ? undefined : { color: c };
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

  // NACH WERT GEORDNET, wo die Ordnung eine Frage beantwortet. Die Auswahl der zwoelf bleibt
  // die geografische Streuung (siehe spreadSample) — nur die Reihenfolge wechselt. Am Meer ist
  // "waermstes Wasser zuerst" bzw. "groesste Welle zuerst" genau die Frage, mit der Leute auf
  // diese Seite kommen; am Berg waere "waermster Gipfel zuerst" das Gegenteil einer Auskunft,
  // deshalb behalten ski und mountain ihre Reihenfolge.
  const ranked = vertical === "beach" || vertical === "surf";

  // DIE ZAHL TRAEGT IHRE EINSTUFUNG. Vorher standen 34 °C und 16 °C in derselben Tintenfarbe
  // nebeneinander — der eine ist badewannenwarm, der andere braucht einen Neoprenanzug, und
  // die Reihe sagte darueber nichts. Dieselben Baender wie auf der Strandseite, damit die
  // Farbe hier und dort dasselbe heisst.
  const bandColor: ((v: number | null) => string | null) | null =
    vertical === "beach"
      ? (v) => {
          const k = seaComfortOf(v);
          return k ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(k)] : null;
        }
      : vertical === "surf"
        ? (v) => {
            const i = bandIndexOf(v, WAVE_CUTS);
            return i == null ? null : SEA_STATE_RAMP[i];
          }
        : vertical === "mountain" || vertical === "ski"
          // Am Berg ist die Frostgrenze das Band. Die Reihe stand in einer Tintenfarbe: -22 Grad
          // am Gipfel und +12 Grad am naechsten sahen gleich aus. Geordnet wird trotzdem nicht
          // ("waermster Gipfel zuerst" waere das Gegenteil einer Auskunft) - nur eingestuft.
          ? (v) => summitTempColor(v)
          : null;

  const order = picked.map((_, i) => i);
  if (ranked) order.sort((a, b) => (live.values[b] ?? -Infinity) - (live.values[a] ?? -Infinity));

  // DAS ETIKETT STEHT EINMAL UEBER DER REIHE, NICHT ZWOELFMAL DARIN.
  //
  // Gemessen am 03.10.2026 auf /de/beach-weather bei 390 px: die zweite Chipzeile lautete
  // zwoelfmal „Wellenhöhe: 0,6 m · Periode: 10 s" — 252 Zeichen Etikett gegen 97 Zeichen
  // Messwert, 72 % Etikett. Sechs der zwoelf Chips brachen allein deswegen auf zwei Zeilen um.
  // Dieselbe Begruendung wie bei der Groesse am Hauptwert, nur eine Zeile tiefer.
  //
  // Nur Groessen, die in JEDER gezeigten Zeile vorkommen, duerfen nach oben: sonst stimmt die
  // Zuordnung nach Stellung nicht mehr. Was nur manchmal gemessen wurde, behaelt sein Etikett
  // an der Zahl. Die Reihenfolge der Legende ist die Reihenfolge in den Zeilen.
  const rows = order.map((i) => live.details?.[i] ?? []).filter((d) => d.length > 0);
  const legendKeys = rows.length >= 4
    ? (rows[0] ?? []).map((p) => p.key).filter((k) => rows.every((r) => r.some((p) => p.key === k)))
    : [];
  const legend = legendKeys
    .map((k) => rows[0].find((p) => p.key === k)!.label)
    .join(" · ");

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby={headingId}>
      {/* Die Ueberschrift nennt, was die Chips zeigen — und NUR das. Hier stand
          `{Weltweit} ? {Wassertemperatur}`: ein woertliches Fragezeichen als Trennzeichen, auf
          allen vier Sammel-Hubs in 34 Sprachen. „Weltweit" faellt mit weg, denn der Zaehlsatz
          direkt darunter beginnt selbst mit „Weltweit: 2.405 Strände auf dieser Seite" — genau
          das stand auch schon im Kommentar, der hier vorher gegen den Code sprach. */}
      <h2 id={headingId} className="text-sm font-semibold text-ink">{live.chipLabel}</h2>
      {live.prose && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{live.prose}</p>}
      {/* Fuer das Auge: die Zuordnung der zweiten Zeile. Fuer einen Screenreader NICHT — dort
          haengt das Etikett an jeder einzelnen Zahl, und eine blosse Wortliste davor waere
          eine zweite, gegenstandslose Ansage. */}
      {legend && <p aria-hidden="true" className="mt-3 text-xs text-ink-dim">{legend}</p>}
      <ul className="mt-2 flex flex-wrap gap-2">
        {order.map((i) => {
          const e = picked[i];
          const band = bandColor?.(live.values[i] ?? null) ?? null;
          return (
            <li key={e.href}>
              <Link href={`${prefix}${e.href}`} className="chip-icon">
                <Flag code={e.countryCode} className="-ms-0.5" />
                {e.label ?? e.name}
                {live.chips[i] && (
                  <span dir="ltr" className="tnum font-semibold" style={band ? { color: band } : undefined}>
                    {live.chips[i]}
                    {/* Die Groesse steht EINMAL in der Ueberschrift darueber, nicht zwoelfmal
                        in der Reihe. Fuer einen Screenreader bleibt sie an jedem Wert: „30 °C"
                        neben einem Ortsnamen ist sonst eine Zahl ohne Gegenstand. */}
                    <span className="sr-only"> {live.chipLabel}</span>
                  </span>
                )}
                {/* Kein `block` am Textknoten: der Chip ist ein inline-flex, das Kind also ein
                    Flex-Element — die Klasse stand hier, tat aber nie etwas. Die zweite Zeile
                    entstand frueher dadurch, dass der LANGE Text im Element selbst umbrach. */}
                {(live.details?.[i]?.length ?? 0) > 0 && (
                  <span className="text-xs text-ink-soft">
                    {detailOrder(live.details![i], legendKeys).map((p, k) => (
                      <span key={p.key}>
                        {k > 0 && " · "}
                        {/* Was die Legende nicht traegt, nennt sich selbst. */}
                        {!legendKeys.includes(p.key) && `${p.label}: `}
                        <span
                          dir="ltr"
                          className="tnum"
                          // Und die Welle traegt ihre Einstufung, mit DEMSELBEN Band wie auf der
                          // Strandseite: 0,2 m und 1,8 m standen hier in derselben Farbe.
                          style={p.key === "waveHeight" ? waveColor(p.raw) : p.key === "wind" && (vertical === "mountain" || vertical === "ski") ? windTint(p.raw) : undefined}
                        >
                          {p.value}
                        </span>
                        {legendKeys.includes(p.key) && <span className="sr-only"> {p.label}</span>}
                      </span>
                    ))}
                  </span>
                )}
                {/* Die Flagge traegt das Land visuell; ein Screenreader braucht es ausgeschrieben. */}
                <span className="sr-only">{localizedCountry(e.countryCode, lang, countryName(e.countryCode))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
