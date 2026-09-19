// WAECHTER: kein Orts-, Gattungs- oder Stoffname in einer REGIERTEN Stellung — fuer die
// Hub-Texte von /pollen, /air-quality und /airport-weather.
//
// Dieselbe Regel wie in collection-facts.inflection.guard, hier fuer die aelteren Dateien.
// Sie entstanden VOR dem Fund vom 19.09.2026 und trugen dieselbe Klasse:
//   pl „Powietrze w {city} jest dziś …"  → „w Berlin" statt „w Berlinie"
//   pl „W {city} w powietrzu …"          → dito
//   el „Ο αέρας σε {city} …"             → „σε" ohne Artikel, und das Genus des Namens ist
//                                          zur Schreibzeit unbekannt
// `localizedCity()` und `ps(lang,"pollen.type.*")` antworten den NOMINATIV. Wer den Namen
// hinter eine Praeposition setzt, verlangt eine Form, die es nicht gibt.
//
// Die Loesung ueberall dieselbe: ein GATTUNGSWORT traegt den Kasus („в городе {city}",
// „V meste {city}", „Paikkakunnalla {city}"), oder der Name steht hinter einem Doppelpunkt.
//
// ZU DEN AUSNAHMEN unten: ein Muster ist ein Sieb, kein Urteil. Die drei Eintraege sind von
// Hand geprueft und richtig — sie stehen hier mit Begruendung, damit der naechste Lauf sie
// nicht erneut als Befund meldet und damit niemand sie stillschweigend „repariert".
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const FILES = ["pollen-hub-copy.ts", "air-hub-copy.ts", "airport-hub-copy.ts"];

/** Sprachen, in denen eine Praeposition den Kasus des folgenden Namens bestimmt. */
const INFLECTS = new Set(["cs", "sk", "sl", "hr", "pl", "ru", "uk", "lt", "lv", "fi", "et", "hu", "el", "is"]);

const PREP = [
  "w", "we", "v", "ve", "u", "na", "do", "o", "z", "ze", "pri", "przy",
  "в", "у", "о", "з", "до", "на",
  "σε", "στο", "στον", "στη", "στην", "από",
  "í", "á",
];
const NAMES = ["city", "name", "type", "pollutant"];
const RE = new RegExp(`(?:^|[^\\p{L}])(${PREP.join("|")})\\s+\\{(${NAMES.join("|")})\\}`, "iu");

/** Von Hand geprueft und richtig — mit dem Grund, warum. */
const OK = new Map<string, string>([
  ["air-hub-copy.ts ru.sentDominant", "„на {pollutant}“: Akkusativ des Unbelebten = Nominativ"],
  ["air-hub-copy.ts el.sentDominant", "„από {pollutant}“: griechisches Neutrum, Akkusativ = Nominativ"],
  ["air-hub-copy.ts is.sentAqi", "„í {city}“: fremde Ortsnamen bleiben im Islaendischen unveraendert"],
]);

describe("hub copy keeps names out of governed positions", () => {
  it("findet ueberhaupt Sprachbloecke (die Sonde selbst)", () => {
    // Eine Sonde, deren Muster nicht mehr greift, meldet „null Befunde" und der Waechter ist
    // tot. Genau so ist am 19.09. eine Messung durchgegangen, die nichts mehr sah.
    const src = readFileSync(resolve(__dirname, FILES[0]), "utf8");
    expect([...src.matchAll(/\n {2}(\w{2}): \{/g)].length).toBeGreaterThan(25);
  });

  it("setzt keinen Namen hinter eine Praeposition", () => {
    const hits: string[] = [];
    for (const f of FILES) {
      const src = readFileSync(resolve(__dirname, f), "utf8");
      const blocks = [...src.matchAll(/\n {2}(\w{2}): \{/g)];
      for (let i = 0; i < blocks.length; i++) {
        const lang = blocks[i][1];
        if (!INFLECTS.has(lang)) continue;
        const body = src.slice(blocks[i].index!, i + 1 < blocks.length ? blocks[i + 1].index! : src.length);
        for (const line of body.split("\n")) {
          const kv = line.match(/^\s*"?([\w.]+)"?:\s*"(.*)",?\s*$/);
          if (!kv) continue;
          const m = RE.exec(kv[2]);
          if (!m) continue;
          const id = `${f} ${lang}.${kv[1]}`;
          if (OK.has(id)) continue;
          hits.push(`${id} — „${m[1]} {${m[2]}}": ${kv[2].slice(0, 80)}`);
        }
      }
    }
    expect(hits.join("\n"), `${hits.length} Stellen`).toBe("");
  });

  it("haelt die Ausnahmeliste aktuell", () => {
    // Eine Ausnahme, die nicht mehr zutrifft, ist eine Luege im Code.
    const stale: string[] = [];
    for (const id of OK.keys()) {
      const [f, rest] = id.split(" ");
      const [lang, key] = rest.split(".");
      const src = readFileSync(resolve(__dirname, f), "utf8");
      const blocks = [...src.matchAll(/\n {2}(\w{2}): \{/g)];
      const bi = blocks.findIndex((b) => b[1] === lang);
      if (bi < 0) { stale.push(`${id} (Sprache fehlt)`); continue; }
      const body = src.slice(blocks[bi].index!, bi + 1 < blocks.length ? blocks[bi + 1].index! : src.length);
      const line = body.split("\n").find((l) => new RegExp(`^\\s*"?${key}"?:`).test(l));
      if (!line) { stale.push(`${id} (Schluessel fehlt)`); continue; }
      if (!RE.test(line)) stale.push(`${id} (trifft nicht mehr zu)`);
    }
    expect(stale.join(", "), `${stale.length} veraltete Ausnahmen`).toBe("");
  });
});
