import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Keine festen Farbwerte in den Strand-Bausteinen.
 *
 * Ein Hexwert im Quelltext ist fast immer ein DUNKELMODUS-Ton — er entsteht beim Bauen im
 * dunklen Thema, sieht dort gut aus und wird nie wieder angesehen. `lib/colors.ts` schreibt
 * den Grund seit jeher auf: die hellen Toene muessen abgedunkelt werden, damit sie auf weissem
 * Glas lesbar bleiben, und genau das leisten die Token.
 *
 * Gemessen am 03.10.2026 am Tagesbalken der Sonnenkarte: der Verlauf stand fest auf
 * #ffb24c / #ffd24c / #ff9f43 und hatte im hellen Thema **1,05:1** gegen seine Schiene —
 * SC 1.4.11 verlangt 3:1 fuer ein bedeutungstragendes Grafikelement. Im dunklen Thema sahen
 * dieselben Werte mit 9:1 tadellos aus. Mit den Token: hell 4,2:1, dunkel 7,8-11:1.
 *
 * Zwei Dateien sind ausgenommen, und beide mit Grund:
 *  * `BeachScene.tsx` — eine Illustration mit fester Palette (Himmel, Meer, Sand). Sie wechselt
 *    mit TAG/NACHT, nicht mit hell/dunkel; Token waeren dort das falsche Werkzeug.
 *  * `beach-score.ts` — die Kopf-Farbleiter liegt auf genau dieser Illustration, unter einem
 *    dunklen Schleier. Ein im hellen Thema abgedunkeltes Token verschwaende dort (die
 *    Begruendung steht an der Leiter selbst).
 */
const WATCHED = [
  "src/components/seo/BeachView.tsx",
  "src/components/seo/SeaTideChart.tsx",
  "src/components/seo/BandScale.tsx",
  "src/components/seo/BeachHubView.tsx",
  "src/components/seo/BeachRegionHub.tsx",
  "src/components/seo/DestinationSuggestions.tsx",
];

/** Hexwerte in ECHTEM Code, nicht in Kommentaren oder Beschreibungen. */
function hexColors(src: string): string[] {
  const out: string[] = [];
  let inBlock = false;
  for (const raw of src.split("\n")) {
    let line = raw;
    if (inBlock) {
      const end = line.indexOf("*/");
      if (end < 0) continue;
      line = line.slice(end + 2);
      inBlock = false;
    }
    const open = line.indexOf("/*");
    if (open >= 0) {
      const close = line.indexOf("*/", open + 2);
      if (close < 0) { line = line.slice(0, open); inBlock = true; }
      else line = line.slice(0, open) + line.slice(close + 2);
    }
    const slash = line.indexOf("//");
    if (slash >= 0) line = line.slice(0, slash);
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) out.push(`${m[0]}  …${line.trim().slice(0, 70)}`);
  }
  return out;
}

describe("Farbtoken in den Strand-Bausteinen", () => {
  it("findet ueberhaupt Code — sonst prueft der Waechter nichts", () => {
    for (const f of WATCHED) expect(readFileSync(f, "utf8").length).toBeGreaterThan(200);
  });

  it("erkennt einen Hexwert im Code und ignoriert ihn im Kommentar", () => {
    // Nicht leerlaufen: der Waechter muss beweisen, dass er sieht, was er sehen soll — und die
    // Begruendungen in den Kommentaren NENNEN die alten Werte.
    expect(hexColors('const a = "#ffd24c";')).toHaveLength(1);
    expect(hexColors("// stand fest auf #ffd24c und hatte 1,05:1")).toEqual([]);
    expect(hexColors("/* Verlauf #ffb24c, #ffd24c */")).toEqual([]);
    expect(hexColors("/* mehrzeilig\n   #ffd24c\n*/\nconst b = 1;")).toEqual([]);
  });

  it("benutzt ueberall Token", () => {
    const hits: string[] = [];
    for (const f of WATCHED) for (const h of hexColors(readFileSync(f, "utf8"))) hits.push(`${f}: ${h}`);
    expect(
      hits,
      "Ein fester Hexwert ist fast immer ein Dunkelmodus-Ton. Die Token kippen mit dem\n" +
        `Farbmodus — siehe lib/colors.ts und den Tagesbalken (1,05:1 im hellen Thema):\n${hits.join("\n")}`,
    ).toEqual([]);
  });
});
