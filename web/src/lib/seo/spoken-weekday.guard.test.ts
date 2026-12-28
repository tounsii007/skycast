// EIN NUR GESPROCHENER SATZ NIMMT DEN AUSGESCHRIEBENEN WOCHENTAG, NICHT DIE ABKUERZUNG.
//
// WARUM. `weekday: "short"` ist fuer eine Diagrammspalte oder eine Pille richtig — 52 px
// tragen keinen Wochentagsnamen. Ein `sr-only`-Absatz hat keine Breite, und dort richtet die
// Abkuerzung Schaden an: ICU liefert fuer Japanisch 「木」 und fuer Koreanisch 「목」, je ein
// EINZELNES Zeichen, und eine Vorlesestimme liest das isolierte 木 als „ki" — also „Baum".
// Koreanisch bekommt 「목」, das allein „Hals" heisst. Estnisch bekommt den blanken Buchstaben
// „N", Litauisch „kt", Finnisch „to". In einer Spalte traegt die REIHE diese Formen; allein
// vor einem Doppelpunkt tragen sie nichts.
//
// WIE DER BEFUND GEFUNDEN WURDE, und warum es dafuer eine app-weite Ratsche braucht: zwei
// Gegenleser-Gruppen (CJK/RTL und finno-baltisch) haben ihn unabhaengig voneinander gemeldet,
// aber nur fuer `SkiView` — das war v1.37.34. Das zweite Tor der CJK-Gruppe hat danach
// nachgezaehlt und festgestellt, dass der Fix EINE von mehreren Stellen erwischt hatte. Ein
// Befund, der in einem Bauteil behoben und in vier weiteren offen ist, ist nicht behoben.
//
// DAS KRITERIUM. Jede Zeichenkette, die mit `". "` zu einem Satz verbunden wird und einen
// Wochentag voranstellt, muss den LANGEN nehmen. Erkannt wird das daran, dass in einem
// `.map(...)`-Ausdruck, der in `.join(". ")` muendet, der Kurzform-Formatierer (`wd`)
// auftaucht. Die Regenleiter macht es seit immer richtig (`MONTHS_LONG`), die Monats- und
// Tagesspalten duerfen die Abkuerzung behalten.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const VIEWS = join(process.cwd(), "src", "components", "seo");

const files = (): string[] =>
  readdirSync(VIEWS)
    .filter((f) => f.endsWith(".tsx") && !f.includes(".test."))
    .map((f) => join(VIEWS, f));

/** Ausdruecke, die den KURZFORM-Formatierer in eine Zeichenkette setzen, die zu einem Satz
 *  verbunden wird. Die Satzbindung steht meist ein paar Zeilen weiter (`.join(". ")`), also
 *  wird der umgebende Ausdruck betrachtet, nicht die einzelne Zeile. */
function spokenWithShort(src: string, file: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/\.map\(\([^)]*\)\s*=>\s*`([^`]*)`\s*\)\s*\n?\s*\.join\("\. "\)/g)) {
    const tpl = m[1];
    if (/\$\{wd\(/.test(tpl)) {
      const line = src.slice(0, m.index).split("\n").length;
      out.push(`${file}:${line}  …${tpl.slice(0, 54)}…`);
    }
  }
  return out;
}

describe("der vorgelesene Wochentag", () => {
  it("die Sonde liest wirklich Quellen", () => {
    const f = files();
    expect(f.length, "Ansichten").toBeGreaterThan(80);
    expect(f.map((p) => readFileSync(p, "utf8")).join("\n").length).toBeGreaterThan(500_000);
    // Und es gibt die Bauform ueberhaupt, nach der gesucht wird.
    const mitSatz = f.filter((p) => readFileSync(p, "utf8").includes('.join(". ")')).length;
    expect(mitSatz, 'Bauteile mit einem ". "-Satz').toBeGreaterThanOrEqual(10);
  });

  it("das Kriterium selbst findet die Kurzform und laesst die Langform durch", () => {
    const BAD = [
      "    const t = days",
      "      .map((d) => `${wd(d.date)}${labelSep(lang)}${deg(d.x)}`)",
      '      .join(". ");',
    ].join("\n");
    const GOOD = [
      "    const t = days",
      "      .map((d) => `${spokenDay(d.date)}${labelSep(lang)}${deg(d.x)}`)",
      '      .join(". ");',
    ].join("\n");
    expect(spokenWithShort(BAD, "probe.tsx")).toHaveLength(1);
    expect(spokenWithShort(GOOD, "probe.tsx")).toEqual([]);
  });

  it("kein vorgelesener Satz nimmt die Abkuerzung", () => {
    const tot = files().flatMap((p) => spokenWithShort(readFileSync(p, "utf8"), p.slice(p.indexOf("components"))));
    expect(tot, `Abkuerzung in einem vorgelesenen Satz:\n  ${tot.join("\n  ")}`).toEqual([]);
  });
});

// Die FUENFTE `capitalize`-Stelle. v1.37.35 hat vier Chips aufgeraeumt — die, die die
// Gegenleser namentlich genannt hatten. `MountainPage` war nicht darunter und trug dasselbe
// Muster: Etikett, dann Wochentag mit `capitalize`, dann ein Wert. Der Waechter von damals
// prueft eine LISTE von vier Stellen; dieser hier prueft die FORM, damit eine fuenfte nicht
// wieder durchrutscht.
describe("capitalize am Wochentag, app-weit", () => {
  // DIE GRENZE DES KRITERIUMS, und sie ist die Unterscheidung, die zwei Gegenleser selbst
  // gemacht haben: ein `<span>` ist ein Satzglied INNERHALB einer Phrase — dort steht der
  // Wochentag hinter einem Etikett oder einer Praeposition und wird kleingeschrieben. Eine
  // `<td>`-Zelle ist ALLEINSTEHEND; dort ist der Grossbuchstabe richtig, und
  // `ForecastConfidence` hat genau so eine Zelle (erste Spalte der Ensemble-Tabelle).
  //
  // Eine Formregel kann die beiden nur am ELEMENT unterscheiden. Das ist eine echte Grenze
  // und keine Feinheit: wer einen Chip aus einem `<div>` baut, entgeht diesem Waechter. Sie
  // steht hier, damit der naechste Durchgang sie kennt, statt sie fuer Vollstaendigkeit zu
  // halten.
  const sites = (src: string, file: string): string[] =>
    src
      .split(/\r?\n/)
      .map((l, i) => [l, i + 1] as const)
      .filter(([l]) => /<span[^>]*capitalize/.test(l) && /\{wd\(/.test(l))
      .map(([l, i]) => `${file}:${i}  ${l.trim().slice(0, 80)}`);

  it("die Sonde findet die Form ueberhaupt, und nur sie", () => {
    const CHIP = '<span className="font-medium capitalize opacity-80">{wd(peakDay.date)}</span>';
    expect(sites(CHIP, "probe.tsx"), "ein Chip-Span muss auffallen").toHaveLength(1);
    expect(sites('<span className="font-medium opacity-80">{wd(peakDay.date)}</span>', "probe.tsx")).toEqual([]);
    // Und die Zelle, die den Grossbuchstaben behalten DARF, faellt nicht auf.
    const ZELLE = '<td className="py-1.5 pe-3 capitalize text-ink-soft">{wd(d.date)}</td>';
    expect(sites(ZELLE, "probe.tsx"), "eine Tabellenzelle darf ihn behalten").toEqual([]);
  });

  it("kein Wochentag hinter einem Etikett wird grossgeschrieben", () => {
    const tot = files().flatMap((p) => sites(readFileSync(p, "utf8"), p.slice(p.indexOf("components"))));
    expect(tot, `capitalize am Wochentag:\n  ${tot.join("\n  ")}`).toEqual([]);
  });
});
