// Derive the tiny, provider-independent error-page vocabulary from the canonical shell slice.
import fs from "node:fs";

const source = new URL("../src/lib/i18n-shell.ts", import.meta.url);
const output = new URL("../src/lib/not-found-copy.json", import.meta.url);
const match = fs.readFileSync(source,"utf8").match(/^export const SHELL_DICT[^=]*= (\{.*\});$/m);
if (!match) throw Error("Canonical shell dictionary was not found");
const all = JSON.parse(match[1]);
const keys = ["nf.body","nf.search","nav.overview","nav.countries","nav.travel"];
const result = Object.fromEntries(Object.entries(all).filter(([lang])=>/^[a-z]{2}$/.test(lang)).map(([lang,dict])=>[lang,
  Object.fromEntries(keys.map(key=>{if(typeof dict[key]!=="string"||!dict[key])throw Error(`${lang}.${key} is missing`);return [key,dict[key]];}))]));
const text = JSON.stringify(result,null,2)+"\n";
if (process.argv.includes("--check")) {
  if (fs.readFileSync(output,"utf8").replace(/\r\n/g,"\n")!==text) throw Error("Not-found translations are stale; run node scripts/gen-not-found-copy.mjs");
} else fs.writeFileSync(output,text);
console.log(`Not-found copy: ${Object.keys(result).length} languages`);
