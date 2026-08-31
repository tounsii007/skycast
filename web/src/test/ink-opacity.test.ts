// Wächter: keine zusätzliche Deckkraft auf den Ink-Stufen.
//
// globals.css sagt es ausdrücklich über `--color-ink-dim`: „Raised from #6c7794 to clear WCAG
// AA (4.5:1) for small text on glass." Die Stufe sitzt also GERADE EBEN auf der Schwelle.
// Ein `text-ink-dim/70` darauf ist damit kein Nuancieren, sondern ein Bruch — auf hellem Glas
// gerechnet:
//
//   /80 → 4,49:1     /70 → 3,64:1     /60 → 2,99:1     /50 → 2,28:1
//
// Am 31.08.2026 live gefunden: die „–"-Platzhalter zwischen Tages-Tief und -Hoch standen auf
// `text-ink-dim/50` (2,28:1), die Achsenbeschriftung der Kartenlegende auf /70, die inaktiven
// Reiter der Unwetter- und Flugwetter-Ansicht auf /60 und die Anzeigen-Kennzeichnung auf /80.
// Alle vier sind sichtbarer Text; keiner hielt AA.
//
// AUSNAHME: `/30` an DEAKTIVIERTEN Bedienelementen. WCAG 1.4.3 nimmt inaktive Elemente
// ausdrücklich von der Kontrastanforderung aus, und die Abblendung ist dort die Aussage.
// Der Test erlaubt darum genau die Kombination aus einer Deckkraft ≤ 30 % und einem
// `cursor-default`/`disabled` in derselben Klassenliste.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === ".next") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) sourceFiles(p, out);
    else if (/\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/** `text-ink`, `text-ink-soft`, `text-ink-dim` mit einem Deckkraft-Zusatz. */
const INK_ALPHA = /text-ink(?:-soft|-dim)?\/(\d{1,3})\b/g;

describe("Ink-Stufen ohne zusätzliche Deckkraft", () => {
  const offenders: string[] = [];

  for (const file of sourceFiles(SRC)) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(INK_ALPHA)) {
      const alpha = Number(m[1]);
      // Kontext: die umgebende Klassenliste (grob — bis zum nächsten Anführungszeichen
      // oder Backtick in beide Richtungen). Reicht, um „deaktiviert" zu erkennen.
      const from = Math.max(0, m.index - 200);
      const around = src.slice(from, m.index + 200);
      const disabled = /cursor-default|cursor-not-allowed|disabled:/.test(around);
      if (alpha <= 30 && disabled) continue;
      const line = src.slice(0, m.index).split("\n").length;
      offenders.push(`${file.slice(SRC.length)}:${line} → ${m[0]}`);
    }
  }

  it("verwendet nirgends text-ink*/<alpha> auf sichtbarem Text", () => {
    expect(
      offenders,
      "ink-dim haelt AA nur bei voller Deckkraft — siehe den Kopf dieser Datei:\n" + offenders.join("\n"),
    ).toEqual([]);
  });
});
