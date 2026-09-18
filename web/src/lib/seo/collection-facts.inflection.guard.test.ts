// WAECHTER: findet Ortsnamen, die in einer Sprache mit Kasus von einer PRAEPOSITION regiert
// werden. Dieselbe Regel, die weekday-placeholder.guard.test.ts fuer Wochentage durchsetzt —
// hier fuer die Namensplatzhalter der Sammel-Hubs.
//
// Gefunden hat er beim ersten Lauf 51 Stellen in 14 Sprachen — alle von mir selbst geschrieben,
// alle in derselben Nacht. Oslo und Palermo tarnen den Fehler, weil sie in diesen Sprachen
// unflektierbar sind; Berlin, Madryt und Rzym sind es nicht.
//
// Der Grund ist derselbe: `localizedCity()` antwortet den NOMINATIV. Polnisch will nach „w"
// den Lokativ („w Berlinie", nicht „w Berlin"), tschechisch „v Berlíně", russisch „в Берлине".
// Oslo und Palermo taeuschen, weil sie in diesen Sprachen unflektierbar sind — Berlin, Madryt
// und Rzym sind es nicht.
import { it, expect } from "vitest";
import { COLLECTION_FACT_TEMPLATES as T } from "./collection-facts-locales";

const INFLECTS = new Set(["cs", "sk", "sl", "hr", "pl", "ru", "uk", "lt", "lv", "fi", "et", "hu", "el", "is"]);
const PREP = [
  "w", "we", "v", "ve", "u", "na", "do", "o", "z", "ze",
  "в", "у", "о", "з", "до", "на",
  "σε", "στο", "στον", "στη", "στην", "από",
  "í", "á",
];
const NAMES = ["name", "warm", "cool", "north", "south"];
const RE = new RegExp(`(?:^|[^\\p{L}])(${PREP.join("|")})\\s+\\{(${NAMES.join("|")})\\}`, "iu");

it("kein Ortsname hinter einer Praeposition in einer Kasussprache", () => {
  const hits: string[] = [];
  for (const [lang, dict] of Object.entries(T)) {
    if (!INFLECTS.has(lang)) continue;
    for (const [k, v] of Object.entries(dict)) {
      const m = RE.exec(v);
      if (m) hits.push(`${lang}.${k} — „${m[1]} {${m[2]}}" in: ${v.slice(0, 95)}`);
    }
  }
  expect(hits.join("\n"), `${hits.length} Stellen`).toBe("");
});
