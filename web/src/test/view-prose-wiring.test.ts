// Waechter gegen den STILL VERWORFENEN Absatz.
//
// Befund vom 10.10.2026. In 16 Ansichtskomponenten stand je zweimal
//
//     const brContext = brCityCopy("air", lang, city);
//     const lusoContext = lusoCityCopy("air", lang, city);
//
// und in KEINER davon tauchten die beiden Bezeichner noch ein zweites Mal auf. Die Absaetze
// wurden also fuer jede brasilianische und jede lusofone Stadtseite gebaut, am Tor geprueft und
// mit Gabarit und Phaenomen gefuellt — und dann weggeworfen, weil niemand sie an
// `<ViewProse paragraphs={[...]} />` weitergereicht hat. Die einfuehrenden Commits (9f53f639 und
// 24db5760) haben Import und Deklaration gesetzt und die paragraphs-Zeile NICHT ANGEFASST; der
// erste behauptet in seinem Text sogar „eingehaengt an 18 Komponenten".
//
// DAS KONNTE DREI TAGE LANG NIEMAND SEHEN, weil nichts davon weh tut: ViewProse filtert
// `undefined` weg, ein nicht gelesener `const` ist in TypeScript kein Fehler, und die
// Korpuswaechter pruefen die VORLAGEN — br-city-copy.test.ts ist gruen, die Saetze sind in
// Ordnung — nicht, ob der fertige Satz je gezeichnet wird. Zwischen „der Absatz existiert" und
// „der Absatz steht auf der Seite" lag keine einzige Messung.
//
// Diese Datei schliesst die Luecke von der anderen Seite: nicht ob die Vorlage stimmt, sondern
// ob ihr Ergebnis ueberhaupt irgendwo landet.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL("..", import.meta.url));

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".tsx") && !p.includes(".test.")) out.push(p);
  }
  return out;
}

const FILES = walk(join(SRC, "components")).concat(walk(join(SRC, "app")));

// WORTGRENZE OHNE REGEX, und das ist Absicht. Eine fruehere Sonde dieser Klasse baute ihre
// Grenze als `new RegExp("\b" + id + "\b")`, verlor beim Schreiben durch die Shell die doppelten
// Backslashes und traf danach NIE — sie meldete „alle Bezeichner tot" und war selbst der ganze
// Befund. indexOf plus Nachbarzeichen hat keine Zeichenkette, die unterwegs kippen kann.
// Deshalb steht hier auch die Gegenprobe: ein Waechter, der nichts findet, weil er nichts
// prueft, ist von einem gruenen Waechter nicht zu unterscheiden.
function isWordChar(c: string | undefined): boolean {
  if (c === undefined) return false;
  return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9") || c === "_" || c === "$";
}

function countWord(text: string, id: string): number {
  let n = 0;
  let i = 0;
  for (;;) {
    const k = text.indexOf(id, i);
    if (k < 0) break;
    if (!isWordChar(text[k - 1]) && !isWordChar(text[k + id.length])) n += 1;
    i = k + id.length;
  }
  return n;
}

interface Decl {
  name: string;
  /** Der Funktionsname der rechten Seite, z. B. `brCityCopy` — die Schicht, um die es geht. */
  init: string;
}

/** Jedes `const <irgendwas>Context = <fn>(...)`. Zerlegungen (`const { a } = ...`) bleiben
 *  draussen: dort ist der Name kein eigener Bezeichner, den man zaehlen koennte. */
function declarations(text: string): Decl[] {
  const out: Decl[] = [];
  for (const line of text.split("\n")) {
    const at = line.indexOf("const ");
    if (at < 0) continue;
    const rest = line.slice(at + 6);
    const eq = rest.indexOf(" = ");
    if (eq < 0) continue;
    const name = rest.slice(0, eq).trim();
    if (!name.endsWith("Context")) continue;
    if (name.includes(" ") || name.includes("{") || name.includes("[")) continue;
    const init = rest.slice(eq + 3).trim();
    const paren = init.indexOf("(");
    out.push({ name, init: paren > 0 ? init.slice(0, paren) : init });
  }
  return out;
}

/** Deklariert und nirgends sonst im File benutzt. Einmal heisst: nur die Deklaration selbst. */
function deadContexts(text: string): string[] {
  return declarations(text)
    .filter((d) => countWord(text, d.name) < 2)
    .map((d) => d.name);
}

describe("ViewProse: kein Absatz wird gebaut und dann verworfen", () => {
  it("GEGENPROBE: die Sonde findet den toten Bezeichner UND verschont den lebenden", () => {
    const fixture = [
      '  const liveContext = xxCityCopy("air", lang, city);',
      '  const deadContext = yyCityCopy("air", lang, city);',
      "  const { packedContext } = somethingElse(lang);",
      "  <ViewProse paragraphs={[liveContext]} />",
    ].join("\n");
    // Genau einer der drei darf gemeldet werden. Faellt die Wortgrenze aus, meldet die Sonde
    // beide oder keinen — und dann wird DIESER Vergleich rot, nicht der Waechter gruen.
    expect(deadContexts(fixture)).toEqual(["deadContext"]);
    expect(countWord(fixture, "liveContext")).toBe(2);
    expect(countWord(fixture, "deadContext")).toBe(1);
    // Und die Grenze trennt wirklich: `liveContext` steckt nicht in `myLiveContextThing`.
    expect(countWord("const myLiveContextThing = 1;", "liveContext")).toBe(0);
  });

  it("laesst keinen <x>Context-Absatz ungenutzt stehen", () => {
    const hits: string[] = [];
    for (const f of FILES) {
      for (const name of deadContexts(readFileSync(f, "utf8"))) {
        hits.push(`${f.slice(SRC.length)}  ${name}`);
      }
    }
    expect(
      hits,
      "Diese Absaetze werden gebaut und weggeworfen — entweder an ViewProse weiterreichen\n" +
        "oder die Deklaration entfernen, aber nicht so stehen lassen:\n" +
        hits.join("\n"),
    ).toEqual([]);
  });

  it("findet ueberhaupt etwas, das es pruefen kann", () => {
    // Ohne das waere der Test oben auch gruen, wenn `walk` nichts liefert oder `declarations`
    // die Hausschreibweise nicht mehr trifft. Am 10.10.2026 gemessen: 460 Deklarationen.
    const total = FILES.reduce((n, f) => n + declarations(readFileSync(f, "utf8")).length, 0);
    expect(total).toBeGreaterThan(400);
    const air = declarations(readFileSync(join(SRC, "components/seo/AirQuality.tsx"), "utf8"));
    expect(air.map((d) => d.init)).toContain("brCityCopy");
    expect(air.map((d) => d.init)).toContain("lusoCityCopy");
  });
});

// ── DIE ZWEITE HAELFTE DESSELBEN FEHLERS ───────────────────────────────────────────────────
//
// „Deklariert und nie benutzt" faengt nicht alles. BestTimeView zeichnet ZWEI paragraphs-Listen
// — eine im degradierten Zweig, eine im vollen — und jede neue Sprachschicht wurde in die ERSTE
// eingehaengt, die in der Datei steht. Das ist die des Fallbacks. Dem vollen Zweig, den fast
// jeder Besucher und jeder Crawler sieht, fehlten dadurch Maghreb, Nordafrika, Polnisch,
// Russisch und Daenisch — und die Sonde oben sah nichts davon, weil die Bezeichner im Fallback
// durchaus benutzt werden. Zwei Listen fuer denselben Ort muessen dieselben sein.
function proseLists(text: string): string[][] {
  const needle = "ViewProse paragraphs={[";
  const out: string[][] = [];
  let i = 0;
  for (;;) {
    const k = text.indexOf(needle, i);
    if (k < 0) break;
    const start = k + needle.length;
    const end = text.indexOf("]}", start);
    if (end < 0) break;
    const inner = text.slice(start, end);
    // Auf Tiefe 0 trennen: `nlCityCopy("x", lang, city)` ist EIN Eintrag, nicht drei.
    const parts: string[] = [];
    let depth = 0;
    let buf = "";
    for (const ch of inner) {
      if (ch === "(" || ch === "[" || ch === "{") depth += 1;
      else if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
      if (ch === "," && depth === 0) {
        parts.push(buf.trim());
        buf = "";
      } else buf += ch;
    }
    if (buf.trim()) parts.push(buf.trim());
    out.push(parts.filter(Boolean));
    i = end;
  }
  return out;
}

/** Beide Schreibweisen auf EINEN Namen bringen: `nlContext` (ueber seine Deklaration) und das
 *  direkt hingeschriebene `nlCityCopy("climaterisk", ...)` sind dieselbe Schicht. */
function layerOf(entry: string, decls: Map<string, string>): string {
  const known = decls.get(entry);
  if (known) return known;
  const paren = entry.indexOf("(");
  return paren > 0 ? entry.slice(0, paren) : entry;
}

/** Dokumentiert asymmetrisch, nicht vergessen: ClimateRiskProfile sagt an seiner Liste selbst,
 *  dass Spanisch nur im datenlosen und Griechisch nur im vollen Zweig steht, und dass das
 *  bewusst unkorrigiert blieb („Annotato e non corretto"). Damit faellt es unter die Hausregel
 *  „begruendet statt still" und nicht unter diesen Waechter. Es bleibt ein offener Befund: der
 *  spanische Absatz erscheint auf keiner Seite, die wirklich Projektionen hat. */
const ASYMMETRISCH_BEGRUENDET = ["components/seo/ClimateRiskProfile.tsx"];

describe("ViewProse: zwei Listen fuer denselben Ort tragen dieselben Schichten", () => {
  function divergences(files: string[]): string[] {
    const out: string[] = [];
    for (const f of files) {
      const rel = f.slice(SRC.length).split("\\").join("/");
      if (ASYMMETRISCH_BEGRUENDET.some((a) => rel.endsWith(a))) continue;
      const text = readFileSync(f, "utf8");
      const lists = proseLists(text);
      if (lists.length < 2) continue;
      const decls = new Map(declarations(text).map((d) => [d.name, d.init]));
      const sets = lists.map((l) => new Set(l.map((e) => layerOf(e, decls))));
      const union = new Set<string>();
      for (const s of sets) for (const x of s) union.add(x);
      for (let j = 0; j < sets.length; j += 1) {
        const missing = [...union].filter((x) => !sets[j].has(x)).sort();
        if (missing.length) out.push(`${rel}  Liste ${j + 1} fehlt: ${missing.join(", ")}`);
      }
    }
    return out;
  }

  it("GEGENPROBE: die Sonde sieht eine Abweichung, wenn es eine gibt", () => {
    const lists = proseLists(
      [
        '<ViewProse paragraphs={[aContext, bCityCopy("x", lang, city), cContext]} />',
        "<ViewProse paragraphs={[aContext, cContext]} />",
      ].join("\n"),
    );
    expect(lists.length).toBe(2);
    // Der Eintrag mit Klammern bleibt EIN Eintrag — sonst zerfaellt er in drei und die Sonde
    // meldet Unsinn statt der echten Luecke.
    expect(lists[0]).toEqual(["aContext", 'bCityCopy("x", lang, city)', "cContext"]);
    expect(lists[1]).toEqual(["aContext", "cContext"]);
    const decls = new Map<string, string>();
    expect(lists[0].map((e) => layerOf(e, decls))).toContain("bCityCopy");
    expect(lists[1].map((e) => layerOf(e, decls))).not.toContain("bCityCopy");
  });

  it("findet BestTimeViews zwei Listen und sieht sie gleich", () => {
    const text = readFileSync(join(SRC, "components/seo/BestTimeView.tsx"), "utf8");
    expect(proseLists(text).length).toBe(2);
    expect(divergences([join(SRC, "components/seo/BestTimeView.tsx")])).toEqual([]);
  });

  it("laesst nirgends eine Liste hinter der anderen zurueck", () => {
    const hits = divergences(FILES);
    expect(
      hits,
      "Dieselbe Seite, zwei Zweige, verschiedene Absaetze — der zweite Zweig wurde beim\n" +
        "Einhaengen vergessen:\n" +
        hits.join("\n"),
    ).toEqual([]);
  });
});
