// Normalizes Persian (۰-۹, U+06F0-06F9) and Arabic-Indic (٠-٩, U+0660-0669) digits to
// Western 0-9, plus the Arabic decimal/thousands separators (٫ U+066B → ".", ٬ U+066C → ","),
// in the given files. The app renders interpolated numbers ({temp}, {score}, …) as Western
// digits, so ar/fa prose must match — mixed scripts in one sentence read broken. Subagent
// translators tend to "helpfully" convert numerals; this undoes that. Idempotent.
// Usage: node scripts/fix-fa-digits.mjs <file> [<file> ...]
import { readFileSync, writeFileSync } from "node:fs";

const map = {};
for (let i = 0; i <= 9; i++) { map[String.fromCharCode(0x06f0 + i)] = String(i); map[String.fromCharCode(0x0660 + i)] = String(i); }
map["٫"] = "."; // Arabic decimal separator
map["٬"] = ","; // Arabic thousands separator
const re = /[۰-۹٠-٩٫٬]/g;

let grand = 0;
for (const file of process.argv.slice(2)) {
  const before = readFileSync(file, "utf8");
  let n = 0;
  const after = before.replace(re, (ch) => { n++; return map[ch] ?? ch; });
  if (n > 0) { writeFileSync(file, after); grand += n; }
  console.log(`  ${n.toString().padStart(4)}  ${file}`);
}
console.log(`Converted ${grand} non-Western digit/separator chars.`);
