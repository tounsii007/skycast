// SERVER-ONLY — der eine Vergleich, den der Vergleichs-Hub selbst zeigt.
//
// Befund vom 04.10.2026: /weather-compare erklärt in sechs Kacheln, was ein Vergleich zeigt,
// listet zweiundzwanzig Paare als Textverweise — und zeigt auf der ganzen Seite kein einziges
// Ergebnis. Die Seite handelt von einer Gegenüberstellung und führt keine vor. Dieselbe Klasse
// wie die Strand-FAQ, die einen Live-Wert für ein Verzeichnis ohne eine einzige Zahl behauptete
// (siehe lib/seo/beach-hub).
//
// Das hier ist die billigste ehrliche Abhilfe: EIN Paar aus der kuratierten Liste, mit seinen
// echten Werten. Kosten pro ISR-Fenster (30 min): zwei Ortsauflösungen und EIN gebündelter
// Wetterabruf für beide Koordinaten — derselbe Aufruf, den jede Vergleichsseite ohnehin macht.
//
// Welches Paar, entscheidet das ISR-Fenster. Damit rotiert die Vorführung über die ganze
// kuratierte Liste, statt zweiundzwanzig Mal dasselbe Paar zu zeigen, und Googlebot bekommt
// über den Tag verteilt verschiedene der zweiundzwanzig Ziele prominent verlinkt.
//
// BEST-EFFORT, wie alles auf dieser Ebene: fällt eine der beiden Auflösungen aus oder liefert
// der Wetterabruf nichts, rendert der Block NICHTS. Ein Hub, dem eine Karte fehlt, ist in
// Ordnung; ein Hub mit einer Karte voller Striche ist es nicht.
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { getBriefsDirect } from "@/lib/forecast-server";
import { parseComparePair } from "@/components/seo/CompareDetailView";
import { localizedCity } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { weatherScore, scoreVerdict, scoreMargin } from "@/lib/seo/weather-score";
import { ALL_COMPARE_PAIRS } from "@/lib/seo/compare-showcase";
import { isrRotationSeed } from "@/lib/seo/compare-pairs";
import { localePath } from "@/lib/seo-url";
import { tstr } from "@/lib/i18n-server";
import { fmtNum } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { Flag } from "@/components/ui/Flag";

export async function CompareHubFeatured({ lang }: { lang: PageLang }) {
  const pairs = ALL_COMPARE_PAIRS;
  if (!pairs.length) return null;
  const pick = pairs[isrRotationSeed() % pairs.length];

  // DERSELBE Auflöser wie die Zielseite, nicht ein zweiter: `parseComparePair` kennt die
  // länderbezogene Tokenform, die kuratierten Ziele und die Stadtstaaten, und es lehnt genau
  // die Paare ab, die die Route mit 404 beantwortet. Ein eigener Lookup hier könnte eine Karte
  // für ein Paar bauen, dessen Verweis ins Leere führt.
  let pair, briefs;
  try {
    pair = await parseComparePair(pick.slug);
    if (!pair) return null;
    briefs = await getBriefsDirect([{ lat: pair[0].lat, lon: pair[0].lon }, { lat: pair[1].lat, lon: pair[1].lon }]);
  } catch {
    return null;
  }
  const [a, b] = pair;
  const [ba, bb] = briefs;
  if (!ba || !bb) return null;

  const tag = BCP47[lang as keyof typeof BCP47] ?? lang;
  const sides = [
    { city: a, brief: ba, score: weatherScore(ba), name: localizedCity(a.name, lang, a.countryCode), cc: pick.aCc },
    { city: b, brief: bb, score: weatherScore(bb), name: localizedCity(b.name, lang, b.countryCode), cc: pick.bCc },
  ];
  const margin = scoreMargin(sides[0].score, sides[1].score);
  const lead = margin.key === "tie" ? -1 : sides[0].score > sides[1].score ? 0 : 1;

  return (
    <Link
      href={localePath(`/weather-compare/${pick.slug}`, lang)}
      className="group block rounded-3xl glass p-5 outline-none transition hover:bg-veil focus-visible:ring-2 focus-visible:ring-brand/60"
      aria-label={`${sides[0].name} vs ${sides[1].name}`}
    >
      {/* BEWUSST OHNE Ueberschrift. Das Hub-Woerterbuch fuehrt keine, die hier stimmt: „Top-
          Vergleiche" ist die Ueberschrift der Liste weiter unten, „Deinen Standort vergleichen"
          die des Knopfes darueber, „Was du vergleichen kannst" die der Kacheln. Eine neue
          Zeichenkette in 34 Sprachen fuer drei Woerter waere der teuerste Weg zu einer Auskunft,
          die die Karte selbst gibt: zwei Staedte, zwei Werte, ein Tauschzeichen dazwischen. Der
          Vorlesetext benennt sie. */}
      <div className="flex items-stretch gap-2 sm:gap-4">
        {sides.map((s, i) => {
          const v = scoreVerdict(s.score);
          return (
            <div key={i} className="contents">
              {i === 1 && (
                <span className="grid size-8 shrink-0 place-items-center self-center rounded-full bg-veil text-ink-dim sm:size-9" aria-hidden="true">
                  <ArrowLeftRight className="size-4" />
                </span>
              )}
              <div
                className={`min-w-0 flex-1 rounded-2xl p-3 text-center transition ${lead === i ? "ring-1 ring-white/20" : ""}`}
                style={{ background: lead === i ? `color-mix(in srgb, ${v.color} 9%, transparent)` : undefined }}
              >
                <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink">
                  <Flag code={s.cc} className="shrink-0 text-base" />
                  <span className="min-w-0 truncate">{s.name}</span>
                </div>
                <div className="mt-1 text-2xl font-bold tnum" style={{ color: v.color }}>{fmtNum(s.score, tag)}</div>
                {/* Das Urteilswort aus dem Hausvokabular, dasselbe wie auf der Vergleichsseite —
                    die Zahl allein sagt einem Leser nichts, der die Schwellen nicht kennt. */}
                <div className="text-[11px] font-semibold leading-tight" style={{ color: v.color }}>{tstr(lang, v.labelKey)}</div>
                <div className="mt-1 truncate text-[11px] text-ink-dim">{localizedCondition(s.brief.weatherCode, lang)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Link>
  );
}
