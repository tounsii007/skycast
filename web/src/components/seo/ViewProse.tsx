// The per-place prose of a view (site story, sun geometry, climate note …) as one card, placed
// right before the FAQ (v1.26.11).
//
// Fifteen secondary views opened with one to three of these paragraphs between the hero and the
// first number — on a phone a screen of text before the reading the visitor came for. They are
// the pages' unique, crawlable copy and stay in the server HTML word for word; only their place
// changed, from the top of the page to the bottom, next to the questions they belong with.
// Server component: no hooks, nothing hydrates.
/** Ab dieser Laenge lohnt sich der zweispaltige Satz fuer EINEN Absatz: rund dreieinhalb
 *  Zeilen bei 75 Zeichen, also zwei Spalten mit je zwei Zeilen. Darunter saehen zwei Spalten
 *  aus wie ein Versehen, und der Absatz behaelt seinen Deckel. */
export const PROSE_COLUMN_CHARS = 260;

/**
 * DER 75-ZEICHEN-DECKEL fuer einen EINZELNEN Absatz.
 *
 * Jenseits von rund 75 Zeichen verliert das Auge beim Ruecksprung die naechste Zeile. Die
 * Klassenkette stand bis v1.35.62 an vier Stellen abgeschrieben (proseSectionClass hier,
 * FaqList, HomeExplore, WeatherInsights) — `prose-width.guard` verlangt zu Recht, dass sie
 * an einer steht. Wer den Deckel braucht, holt ihn hier ab.
 *
 * Fuer eine Karte mit MEHREREN Absaetzen ist `proseSectionClass` das richtige Werkzeug: sie
 * setzt Spalten statt eines Deckels, damit die Karte nicht halb leer endet.
 */
export const PROSE_CAP = "max-w-[75ch]";

/**
 * Die Klassen der Prosakarte, abhaengig davon, WIE VIELE Absaetze sie traegt.
 *
 * Ab zwei Absaetzen und ab 1024 px in zwei Spalten: der 75-Zeichen-Deckel hat seinen Grund
 * (ungedeckelt liefen diese Absaetze 1.100–1.340 px breit, rund 180 Zeichen je Zeile), liess
 * aber die halbe Karte leer — auf einem 1700-px-Schirm endete der Text bei 696 von 1.328 px.
 * Spalten loesen beides: die Karte ist ausgenutzt UND die Zeile bleibt lesbar.
 *
 * Ein einzelner Absatz bekommt keine Spalten — er stuende sonst in der linken Haelfte und die
 * rechte waere leer. `break-inside-avoid` haelt jeden Absatz zusammen, sodass die Spalte
 * zwischen Absaetzen umbricht und nicht mitten im Satz.
 *
 * Hier und nicht zweimal abgeschrieben: dieselbe Karte steht auch in CityWeather, mit eigenen
 * Absaetzen (data-speakable, Quellenzeile) — aber derselben Regel.
 */
export function proseSectionClass(count: number, longest = 0): string {
  const base = "rounded-3xl glass p-5 text-sm leading-relaxed text-ink-soft";
  // `columns-[34rem]` statt `lg:columns-2`: die Spaltenzahl haengt an der SPALTENBREITE, nicht
  // an einem geratenen Breakpoint. Bei 1024 px war die Karte nur 742 px breit und zwei Spalten
  // waren je 334 px schmal — 42 Zeichen je Zeile, schlechter als der Deckel, den sie ersetzen.
  // So entsteht die zweite Spalte erst, wenn beide mindestens 34 rem (~68 Zeichen) bekommen,
  // und das Telefon bleibt einspaltig, ohne dass es jemand extra ausschalten muss.
  if (count >= 2) return `${base} columns-[34rem] gap-8 [&>p]:mb-3 [&>p:last-child]:mb-0 [&>p]:break-inside-avoid`;
  // EIN langer Absatz: dann darf die Spalte mitten im Absatz umbrechen — der Browser teilt ihn
  // in zwei gleich hohe Haelften, wie es jede Zeitung tut. Ohne das stuende er entweder als
  // 180-Zeichen-Zeile da oder in der linken Kartenhaelfte, die rechte leer.
  if (count === 1 && longest >= PROSE_COLUMN_CHARS) return `${base} columns-[34rem] gap-8`;
  return `${base} space-y-3 [&>p]:${PROSE_CAP}`;
}

export function ViewProse({ paragraphs }: { paragraphs: Array<string | null | undefined | false> }) {
  const list = paragraphs.filter((p): p is string => typeof p === "string" && p.trim().length > 0);
  if (!list.length) return null;
  return (
    <section className={proseSectionClass(list.length, Math.max(...list.map((x) => x.length)))}>
      {list.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </section>
  );
}
