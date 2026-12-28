/**
 * DIE QUELLENANGABE ZUM ORTSFOTO (§10).
 *
 * Sie ist keine Hoeflichkeit, sondern eine Bedingung. Pexels verlangt in seinen Richtlinien
 * einen gut sichtbaren Link auf Pexels UND, wo moeglich, die Nennung des Fotografen mit Link
 * auf die Fotoseite ("Photo by John Doe on Pexels"); Commons-Bilder stehen unter Lizenzen, die
 * Urheber und Lizenz verlangen. Beides geprueft am 20.09.2026. §10 sagt dazu: "Die Attribution
 * darf nicht einfach entfernt werden."
 *
 * Sie darf aber leise sein, und das ist sie: eine Zeile am unteren Rand des Hero, in der
 * Sekundaerfarbe der Oberflaeche, klein. Wer sie sucht, findet sie; wer das Wetter sucht,
 * uebersieht sie.
 *
 * ZWEI LINKS, NICHT EINER. Der Name des Fotografen zeigt auf sein Profil, der Anbietername auf
 * die Seite des Bildes. Genau so verlangt es die Pexels-Richtlinie, und es ist auch das, was
 * der Leser erwartet: der Name fuehrt zum Menschen, der Dienst zum Bild.
 *
 * `rel="noopener nofollow"`: nofollow, weil das ein Pflichtlink ist und kein redaktioneller —
 * bei ~232.000 Ortsseiten waere das sonst die groesste ausgehende Linkflaeche der Domain.
 */
import type { ImageAttribution } from "@/lib/images/types";

interface Props {
  attribution: ImageAttribution;
  /**
   * Die lokalisierte Zeile. Bekommt zwei fertige Bausteine und setzt sie in die Sprache —
   * "Foto: {photographer} · {provider}", "Photo by {photographer} on {provider}".
   *
   * Als Funktion und nicht als fertige Zeichenkette, weil die beiden Bausteine LINKS sind:
   * eine fertige Zeichenkette muesste hier wieder zerlegt werden, und das geht in keiner
   * Sprache zuverlaessig.
   */
  label: (photographer: string, provider: string) => string;
  /** Schriftfarbe — die Sekundaerfarbe der Hero-Oberflaeche. */
  color: string;
}

export function LocationImageCredit({ attribution, label, color }: Props) {
  const { photographer: originalPhotographer, photographerUrl, providerName, providerUrl, license, licenseUrl } = attribution;
  // Some stored Commons credits prefix the author with a technical file title.
  // Remove only that prefix; retain every author, source link and licence.
  const photographer = originalPhotographer.replace(/^File:.*?\.(?:jpe?g|png|webp|tiff?|svg)\s*:\s*/i, "");

  // Die Zeile wird an den beiden Bausteinen zerlegt, damit genau sie zu Links werden und der
  // uebrige Text aus der Uebersetzung stammt — in jeder Wortstellung.
  const text = label(photographer, providerName);
  const parts = splitOnce(text, photographer, providerName);

  return (
    // KLEIN UND RECHTSBUENDIG (Wunsch des Betreibers, 21.09.2026). `text-end`, nicht
    // `text-right`: in Arabisch und Persisch ist das Ende der Zeile links, und dort gehoert
    // die Zeile dann auch hin. 10 px ist die Untergrenze — die Angabe muss lesbar bleiben
    // (§10: sie darf nicht entfernt werden, und unlesbar ist nur eine andere Form davon).
    <p className="text-end text-xs leading-snug [overflow-wrap:anywhere]" style={{ color }}>
      {parts.map((part, i) =>
        part.kind === "photographer" && photographerUrl ? (
          <a key={i} title={originalPhotographer !== photographer ? originalPhotographer : undefined} href={photographerUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:no-underline">
            {part.text}
          </a>
        ) : part.kind === "provider" && providerUrl ? (
          <a key={i} href={providerUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:no-underline">
            {part.text}
          </a>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
      {license && (
        <>
          {" · "}
          {licenseUrl ? (
            <a href={licenseUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:no-underline">
              {license}
            </a>
          ) : (
            <span>{license}</span>
          )}
        </>
      )}
    </p>
  );
}

type Part = { kind: "text" | "photographer" | "provider"; text: string };

/**
 * Zerlegt die uebersetzte Zeile an den beiden Bausteinen.
 *
 * Bewusst ueber die Fundstellen und nicht ueber Platzhalter: die Beschriftungsfunktion setzt
 * die fertigen Namen ein, weil dieselbe Funktion auch anderswo eine reine Textzeile liefern
 * koennen soll (ALT-Text, Bildunterschrift). Findet sich ein Baustein nicht — etwa weil ein
 * Fotograf keinen Namen hinterlegt hat —, bleibt die Zeile einfach ungeteilt stehen.
 */
function splitOnce(text: string, photographer: string, provider: string): Part[] {
  const marks: Array<{ at: number; len: number; kind: Part["kind"] }> = [];
  if (photographer) {
    const at = text.indexOf(photographer);
    if (at >= 0) marks.push({ at, len: photographer.length, kind: "photographer" });
  }
  if (provider) {
    // `lastIndexOf`, falls der Anbietername auch im Fotografennamen steckt.
    const at = text.lastIndexOf(provider);
    if (at >= 0 && !marks.some((m) => at >= m.at && at < m.at + m.len)) {
      marks.push({ at, len: provider.length, kind: "provider" });
    }
  }
  marks.sort((a, b) => a.at - b.at);

  const out: Part[] = [];
  let cursor = 0;
  for (const m of marks) {
    if (m.at > cursor) out.push({ kind: "text", text: text.slice(cursor, m.at) });
    out.push({ kind: m.kind, text: text.slice(m.at, m.at + m.len) });
    cursor = m.at + m.len;
  }
  if (cursor < text.length) out.push({ kind: "text", text: text.slice(cursor) });
  return out.length ? out : [{ kind: "text", text }];
}
