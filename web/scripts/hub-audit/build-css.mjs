// Baut das ECHTE Stylesheet der App fuer die Pruefung. Nicht "ungefaehr Tailwind": dieselbe
// globals.css, derselbe @theme-Block, dieselben `@utility`-Regeln (chip, link-chip, suggest-row,
// hub-grid). Eine Pruefung, die ihre eigenen Klassen mitbringt, misst ihre eigenen Klassen.
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.HUB_AUDIT_OUT ?? path.join(ROOT, ".hub-audit");
const cssOut = path.join(OUT, "html", "hub-audit.css");

// `@source` sammelt die Klassennamen: die Quellen der App UND das gerenderte HTML (dort stehen
// die Klassen, die eine Ansicht erst zur Laufzeit zusammensetzt).
const entry = path.join(OUT, "entry.css");
fs.mkdirSync(path.dirname(entry), { recursive: true });
fs.writeFileSync(entry, `@import "${path.join(ROOT, "src/app/globals.css")}";\n@source "${path.join(ROOT, "src")}";\n@source "${path.join(OUT, "html")}";\n`);

const css = fs.readFileSync(entry, "utf8");
const result = await postcss([tailwind()]).process(css, { from: entry, to: cssOut });
fs.mkdirSync(path.dirname(cssOut), { recursive: true });
fs.writeFileSync(cssOut, result.css);
console.log(`hub-audit.css: ${(result.css.length / 1024).toFixed(0)} KB`);
