import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * JEDE (intl)/[lang]-Route braucht `generateStaticParams` — oder steht hier namentlich als
 * Ausnahme.
 *
 * WARUM DAS EIN WAECHTER IST UND KEIN KOMMENTAR. Hinter dem `[lang]`-Segment rendert eine Route
 * OHNE diesen Export bei JEDER Anfrage; nichts erreicht den ISR-Speicher, und ein `revalidate`
 * daneben ist dann Dekoration. Der Fehler ist von aussen nicht zu sehen — die Seite antwortet
 * 200 und sieht richtig aus. Sichtbar wird er nur am ANTWORTKOPF, und auch dort nicht als
 * MISS, sondern als FEHLENDER `x-nextjs-cache`-Header.
 *
 * Gemessen an der Produktion am 10.10.2026, elf Hubs:
 *
 *     /about  /climate  /severe-weather  /weather-history  …   x-nextjs-cache vorhanden
 *     /de/about  /de/climate  /de/severe-weather  …            GAR KEIN Header
 *
 * Der EN-Zwilling braucht den Export nicht, weil er keinen dynamischen Parameter hat und darum
 * ohnehin vorgerendert wird — genau darin lag der Unterschied, und genau darum faellt es beim
 * Schreiben einer neuen `[lang]`-Route niemandem auf: der englische Gegenpart funktioniert ja.
 * 16 von 106 Routen hatten den Export nicht, rund 560 URL-Oberflaechen (16 x 35 Sprachen), die
 * bei jedem Abruf neu rendern — auch bei jedem Googlebot-Abruf.
 */

const INTL_ROOT = join(process.cwd(), "src", "app", "(intl)", "[lang]");

/**
 * Die Ausnahmen, je mit ihrem Grund. Eine Route hier einzutragen ist eine ENTSCHEIDUNG und
 * verlangt den Grund daneben — ein stillschweigender Eintrag waere genau die Luecke zurueck,
 * die dieser Waechter schliesst.
 */
const EXEMPT: Record<string, string> = {
  "search":
    "Abfragegetrieben (searchParams) und noindex. Eine gecachte Antwort waere fuer die zweite " +
    "Suchanfrage falsch, und indexiert werden soll die Seite ohnehin nicht.",
  "weather-map-forecast/[[...slug]]":
    "Optionaler Catch-all ueber zwei Dimensionen (Sprache x Kartenpfad). Welche Kombinationen " +
    "vorgerendert werden duerfen, ist eine eigene Frage — nicht blind mitnehmen.",
};

/** Alle Verzeichnisse unter (intl)/[lang], die eine page.tsx tragen, als Pfad relativ dazu. */
function pageRoutes(dir: string, prefix = ""): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir)) {
    const full = join(dir, e);
    if (!statSync(full).isDirectory()) continue;
    const rel = prefix ? `${prefix}/${e}` : e;
    if (readdirSync(full).includes("page.tsx")) out.push(rel);
    out.push(...pageRoutes(full, rel));
  }
  return out;
}

describe("(intl)/[lang] — der ISR-Schalter", () => {
  const routes = pageRoutes(INTL_ROOT);

  it("findet ueberhaupt Routen (sonst prueft der Waechter nichts)", () => {
    // Ohne diese Zusage wuerde ein kaputter Pfad oben als "alles gruen" durchgehen —
    // ein Waechter ueber einer leeren Grundgesamtheit bestaetigt sich selbst.
    expect(routes.length).toBeGreaterThan(80);
  });

  it.each(routes)("%s traegt generateStaticParams oder ist namentlich ausgenommen", (route) => {
    const src = readFileSync(join(INTL_ROOT, route, "page.tsx"), "utf8");
    if (route in EXEMPT) {
      // Die Ausnahme muss AUCH stimmen: traegt die Route den Export doch, gehoert sie hier raus.
      expect(src, `${route} ist ausgenommen, hat den Export aber — Eintrag entfernen`)
        .not.toContain("generateStaticParams");
      expect(EXEMPT[route].length, `${route}: Ausnahme ohne Begruendung`).toBeGreaterThan(40);
      return;
    }
    expect(
      src,
      `(intl)/[lang]/${route} hat kein generateStaticParams — die Route rendert damit bei JEDER ` +
      `Anfrage und erreicht den ISR-Speicher nie. Entweder den Export nachreichen ` +
      `(\`export function generateStaticParams() { return []; }\` reicht, die blosse Anwesenheit ` +
      `ist der Schalter) oder die Route in EXEMPT eintragen, MIT Grund.`,
    ).toContain("generateStaticParams");
  });

  it("fuehrt keine Ausnahme, die es gar nicht mehr gibt", () => {
    // Eine Ausnahme fuer eine geloeschte Route ist eine Erlaubnis, die niemand mehr liest —
    // und beim naechsten Anlegen desselben Namens gilt sie stillschweigend wieder.
    for (const route of Object.keys(EXEMPT)) {
      expect(routes, `EXEMPT nennt ${route}, die Route existiert aber nicht mehr`).toContain(route);
    }
  });
});
