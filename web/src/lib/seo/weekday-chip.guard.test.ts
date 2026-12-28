// ZWEI FUNDE DER MUTTERSPRACHLER-GEGENLESUNG VOM 04.10.2026, BEIDE IM CODE STATT IM WORT.
//
// ── 1. Die Praeposition haelt nur, solange der Wochentag ABGEKUERZT ist ──────────────────
//
// `confidence.reliableThrough` und `fire.firstHigh` enden in ueber zwanzig Sprachen auf eine
// Praeposition, und dahinter setzt die Ansicht den Wochentag: „Spolehlivé do …",
// „Надёжно до …", „Patikima iki …", „Uzticami līdz …". Jede dieser Praepositionen regiert
// einen obliquen Kasus — cs/pl/sk/sl/hr Genitiv, ru/uk Genitiv, lv Dativ, lt Genitiv.
//
// Richtig ist es heute NUR, weil `dtf(bcp, { weekday: "short" })` eine Abkuerzung liefert:
// „čt", „чт", „kt", „Ceturtd.". Eine Abkuerzung zeigt keine Endung, der Leser setzt sie beim
// Lesen ein — „do čt" ist dieselbe Kompaktschreibung wie „po–pá" oder „с пн по пт".
//
// Ein Wechsel auf `weekday: "long"` — die naheliegende „Verbesserung", etwa fuer die
// Lesbarkeit — macht daraus im selben Augenblick „Spolehlivé do čtvrtek" statt „do čtvrtka"
// und „Надёжно до четверг" statt „до четверга": ein harter Grammatikfehler in NEUN Sprachen
// gleichzeitig, aus einer Aenderung von vier Zeichen in einer Datei, die mit den Etiketten
// nichts zu tun hat. Zwei Gegenleser haben unabhaengig voneinander genau diesen Waechter
// vorgeschlagen; ein dritter hat nachgewiesen, dass im Griechischen Nominativ und Akkusativ
// aller sieben Wochentage gleich sind und el deshalb in beiden Varianten heil bleibt.
//
// Wer `"long"` wirklich will, muss vorher die Etiketten auf Nominalphrasen umstellen
// („Последний надёжный день", „Paskutinė patikima diena") — dann traegt der Nominativ. Dieser
// Test ist die Stelle, an der das auffaellt.
//
// ── 2. Ein Satz, dessen Teile sich nicht auf dieselbe Fuge einigen ──────────────────────
//
// `RiverFlood.tsx` baut die 90-Tage-Ganglinie aus vier mit `". "` verbundenen Teilen. Zwei
// nahmen `labelSep(bcp)`, zwei ein blankes Leerzeichen — also rendert Franzoesisch die eine
// Haelfte nach der Doppelpunktregel („lundi : 120 m³/s") und die andere ohne jeden
// Doppelpunkt („Valeur la plus basse 95 m³/s"). Von drei Gegenlesern unabhaengig gemeldet
// (fr, hu, bg/el), jeder mit derselben Abhilfe, und einer mit dem Zusatz, dass im Bulgarischen
// und Griechischen OHNE die Fuge die Etiketten selbst falsch waeren (der Superlativ braucht
// dort in Prosa den Artikel, als Etikett nicht).
//
// `label-separator.guard.test.ts` konnte das nicht sehen: es sucht den HARTEN Doppelpunkt
// (`}: ${`), also eine falsche Fuge. Hier fehlte sie ganz, und das ist dieselbe Zeichenfolge
// wie in jedem richtigen Chip („{p("peakLabel")} <span>{n(peakProb)} %</span>"). Eine
// Formregel kann Chip und Satz nicht unterscheiden — ausser INNERHALB eines Satzes, und genau
// das prueft der zweite Teil hier.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const VIEWS = join(process.cwd(), "src", "components", "seo");
const read = (f: string) => readFileSync(join(VIEWS, f), "utf8");

/** Die drei Ansichten, deren Etikett auf eine Praeposition endet und deren Wert ein
 *  Wochentag ist. `surf.bestDay` und `fire.peakDay` stehen appositiv und braeuchten die
 *  Abkuerzung nicht — sie teilen aber denselben `wd`-Formatierer. */
const CHIP_VIEWS = ["ForecastConfidence.tsx", "FireWeather.tsx", "SurfSpotView.tsx"];

describe("der Wochentag am Praepositions-Etikett", () => {
  it.each(CHIP_VIEWS)("%s formatiert ihn ABGEKUERZT", (file) => {
    const src = read(file);
    const wd = src.match(/const wd = \([^)]*\) =>[^;]*;/)?.[0];
    expect(wd, `${file}: kein wd-Formatierer gefunden`).toBeTruthy();
    expect(wd, `${file}: 'long' bricht die Praeposition in cs pl sk sl hr ru uk lv lt is`).not.toContain('weekday: "long"');
    // Seit v1.37.39 geht die Abkuerzung durch `weekdayShortInPhrase` — der Helfer liefert die
    // SATZ-Schreibung (fuer Lettisch klein). Der Waechter nimmt beide Wege, prueft aber beim
    // Helfer, dass DORT die Kurzform festgenagelt ist. Sonst waere die Ratsche umgangen,
    // indem man den Formatierer eine Datei weiter verschiebt.
    if (wd!.includes("weekdayShortInPhrase")) {
      const helper = readFileSync(join(process.cwd(), "src", "lib", "weekday-in-phrase.ts"), "utf8");
      expect(helper, "weekday-in-phrase.ts: keine Kurzform").toContain('weekday: "short"');
      expect(helper, "weekday-in-phrase.ts: 'long' hat dort nichts zu suchen").not.toContain('weekday: "long"');
    } else {
      expect(wd, `${file}: ${wd}`).toContain('weekday: "short"');
    }
  });

  it("die Sonde laesst sich nicht von einem umbenannten Formatierer taeuschen", () => {
    // Sie findet den Formatierer ueber `const wd = (…) =>`. Verschwindet der Name, muss der
    // Test rot werden und nicht still gruen bleiben.
    const PROBE = 'const other = (d: string) => dtf(bcp, { weekday: "long" }).format(d);';
    expect(PROBE.match(/const wd = \([^)]*\) =>[^;]*;/)).toBeNull();
  });
});

describe("ein Satz nimmt eine Fuge oder keine, aber nicht beide", () => {
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p, out);
      else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(p);
    }
    return out;
  };

  /** Teile eines mit `". "` verbundenen Array-Literals, die ein Etikett direkt an einen Wert
   *  stossen lassen, obwohl ein Nachbarteil `labelSep` benutzt. */
  const mixed = (src: string, file: string): string[] => {
    const out: string[] = [];
    for (const m of src.matchAll(/\[\s*\n((?:[^\n]*\n){1,12}?)\s*\]\.join\("\. "\)/g)) {
      const parts = m[1].split("\n").filter((l) => l.trim().startsWith("`"));
      if (parts.length < 2) continue;
      const withSep = parts.filter((l) => l.includes("labelSep"));
      const without = parts.filter((l) => !l.includes("labelSep") && /\$\{[a-z]\("[^"]+"\)\}\s\$\{/.test(l));
      if (withSep.length && without.length) out.push(`${file}: ${without.map((l) => l.trim().slice(0, 60)).join(" | ")}`);
    }
    return out;
  };

  it("das Kriterium selbst findet den gemischten Satz", () => {
    const PROBE = [
      "        return [",
      "          `${dayLabel(a)}${labelSep(bcp)}${n(x)} ${u}`,",
      '          `${h("lowest")} ${n(y)} ${u}`,',
      "        ].join(\". \");",
    ].join("\n");
    expect(mixed(PROBE, "probe.tsx")).toHaveLength(1);
  });

  it("und haelt einen durchgehend gefugten Satz fuer unverdaechtig", () => {
    const OK = [
      "        return [",
      "          `${dayLabel(a)}${labelSep(bcp)}${n(x)} ${u}`,",
      '          `${h("lowest")}${labelSep(bcp)}${n(y)} ${u}`,',
      "        ].join(\". \");",
    ].join("\n");
    expect(mixed(OK, "probe.tsx")).toEqual([]);
  });

  it("kein Bauteil mischt beide Formen in einem Satz", () => {
    const files = walk(VIEWS);
    expect(files.length, "gelesene Ansichten").toBeGreaterThan(80);
    const tot = files.flatMap((p) => mixed(readFileSync(p, "utf8"), p.slice(p.indexOf("components"))));
    expect(tot, `gemischte Fuge:\n  ${tot.join("\n  ")}`).toEqual([]);
  });
});
