/**
 * Kommentare aus Quelltext entfernen — für die Wächter, die den eigenen Code lesen.
 *
 * DIE REIHENFOLGE IST DER GANZE WITZ. Die erste Fassung entfernte Blockkommentare zuerst:
 *
 *     src.replace(/\/\*[\s\S]*?\*\//g, " ")
 *
 * In `lib/api/places.ts` steht in Zeile 2, mitten in einem ZEILENkommentar:
 *
 *     // SERVER-ONLY client for the Java backend's SEO/places tier (/api/v1/places/*). This is …
 *
 * Das `/*` in `places/*)` ist kein Blockanfang, sieht für die Regex aber genauso aus. Sie
 * verschlang alles bis zum nächsten `*​/` — **2.675 Zeichen echten Code**, darunter
 * `const RETRY_REVALIDATE_S = 60;`. Der Wächter, der genau diese Datei im Auge behalten soll
 * (`render-path-caching.test.ts`, geschrieben wegen eines `no-store` in eben dieser Datei),
 * schaute an einem Teil von ihr vorbei — und blieb grün, weil ein blinder Fleck nichts meldet.
 *
 * Deshalb jetzt: **erst die Zeilenkommentare, dann die Blöcke.** Ein `/*` innerhalb einer
 * `//`-Zeile ist dann schon weg, bevor die Block-Regex überhaupt hinsieht.
 *
 * Was diese Funktion NICHT kann und auch nicht können muss: ein `/*` in einem String-Literal
 * (`const s = "/*"`). Dafür bräuchte es einen Tokenizer. Sollte das je auftreten, meldet der
 * Wächter zu viel statt zu wenig — die Richtung, in die ein Wächter irren darf.
 */
export function stripComments(src: string): string {
  // SCHRITT 1 — nur die `//`-Zeilenkommentare, und NUR sie. Die Fortsetzungszeilen eines
  // Blocks (`* …`, `*/`) bleiben hier ausdrücklich stehen: löscht man sie zuerst, findet die
  // Block-Regex in Schritt 2 ihr Ende nicht mehr und frisst den Rest der Datei. Genau das
  // passierte im ersten Versuch dieser Reparatur — der Wächter meldete daraufhin, `places.ts`
  // enthalte gar keine Konstanten mehr.
  const ohneZeilen = src
    .split("\n")
    .map((zeile) => {
      if (zeile.trim().startsWith("//")) return "";
      // Ein `//` hinter Code — aber nicht das aus `https://`.
      const m = /(^|[^:])\/\//.exec(zeile);
      if (!m) return zeile;
      return zeile.slice(0, m.index + (m[1] ? 1 : 0));
    })
    .join("\n");
  // SCHRITT 2 — die Blöcke, jetzt ohne die Störer aus den Zeilenkommentaren.
  return ohneZeilen.replace(/\/\*[\s\S]*?\*\//g, " ");
}
