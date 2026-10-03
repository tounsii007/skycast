import { tint } from "@/lib/colors";

/**
 * Wo ein Messwert in seinem Bereich steht — als Leiter unter der Zahl.
 *
 * Die acht Kacheln der Strandseite sahen alle gleich aus. „93 %" Luftfeuchte und „UV 6" trugen
 * denselben Rahmen, dasselbe Gewicht, dieselbe Größe — obwohl das eine eine Randnotiz ist und
 * das andere der Grund, mittags in den Schatten zu gehen. Die Zahl allein beantwortet
 * außerdem nicht die Frage, die man an sie stellt: „1,2 m" ist eine Tatsache, „eher am oberen
 * Ende" ist die Auskunft.
 *
 * Deshalb eine Leiter aus so vielen Feldern, wie der Messwert Stufen hat, in der Farbe der
 * jeweiligen Stufe — die aktive voll, die übrigen als Andeutung, damit die ganze Skala als
 * Rampe lesbar bleibt und nicht nur ein Feld irgendwo aufleuchtet.
 *
 * Bewusst `aria-hidden`: die Tatsache steht als Zahl daneben und die Stufen stehen in Worten
 * im Erklärtext der Kachel. Eine Leiter, die ihre Felder einzeln vorliest, wiederholt beides,
 * ohne etwas hinzuzufügen.
 */
export function BandScale({ colors, active, className = "" }: { colors: readonly string[]; active: number | null; className?: string }) {
  if (active == null) return null;
  return (
    <span aria-hidden="true" className={`mt-1.5 flex h-1 w-full gap-0.5 ${className}`}>
      {colors.map((c, i) => (
        <span
          key={i}
          className="h-full flex-1 rounded-full"
          // 14 % statt 0: die unbesetzten Stufen sollen die Rampe andeuten, nicht verschwinden.
          style={{ background: i === active ? c : tint(c, 14) }}
        />
      ))}
    </span>
  );
}
