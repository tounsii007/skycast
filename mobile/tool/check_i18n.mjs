// i18n coverage audit. Reports keys that resolve in English but fall back to
// English for some locale (i.e. missing from every table consulted by
// AppLocalizations.t for that locale). Run: node tool/check_i18n.mjs
import fs from 'node:fs';

const LOCALES = ['en','de','fr','es','it','pt','nl','pl','ru','uk','ro','el','cs','sk','hu','sv','da','fi','nb','bg','hr','sl','lt','lv','et','ca','is','tr','ar','fa','ja','zh','ko','vi'];

// Extract per-locale KEY SETS from a `{ 'loc': { 'key': 'val', ... }, ... }`
// region. We only read key NAMES (robust to value contents). `q` is the quote.
function keysByLocale(src, q) {
  const out = {};
  // locale headers like  'en': {   (2-3 char code)
  const head = new RegExp(`${q}([a-z]{2,3})${q}\\s*:\\s*\\{`, 'g');
  const marks = [];
  let m;
  while ((m = head.exec(src))) {
    if (LOCALES.includes(m[1])) marks.push({ loc: m[1], at: m.index, body: m.index + m[0].length });
  }
  for (let i = 0; i < marks.length; i++) {
    const start = marks[i].body;
    const end = i + 1 < marks.length ? marks[i + 1].at : src.length;
    const block = src.slice(start, end);
    const keyRe = new RegExp(`${q}([\\w.]+)${q}\\s*:`, 'g');
    const set = new Set();
    let k;
    while ((k = keyRe.exec(block))) set.add(k[1]);
    out[marks[i].loc] = set;
  }
  return out;
}

const gen = fs.readFileSync('lib/core/l10n/strings_generated.dart', 'utf8');
const app = fs.readFileSync('lib/core/l10n/app_localizations.dart', 'utf8');
const activity = fs.readFileSync('lib/core/l10n/activity_strings.dart', 'utf8');
const bestTime = fs.readFileSync('lib/core/l10n/besttime_strings.dart', 'utf8');
const feedback = fs.readFileSync('lib/core/l10n/feedback_strings.dart', 'utf8');
const flood = fs.readFileSync('lib/core/l10n/flood_strings.dart', 'utf8');
const stringsRegion = app.slice(app.indexOf('_strings = {'));

const G = keysByLocale(gen, '"');
const S = keysByLocale(stringsRegion, "'");

const A = keysByLocale(activity, String.fromCharCode(34));
const B = keysByLocale(bestTime, String.fromCharCode(34));
const F = keysByLocale(feedback, String.fromCharCode(34));
const H = keysByLocale(flood, String.fromCharCode(34));
const maps = [G, S, A, B, F, H];
const has = (loc, key) => maps.some((map) => !!(map[loc] && map[loc].has(key)));
const enKeys = new Set(maps.flatMap((map) => [...(map.en ?? [])]));

const gaps = {}; // key -> [locales missing]
for (const key of enKeys) {
  for (const loc of LOCALES) {
    if (loc === 'en') continue;
    if (!has(loc, key)) {
      (gaps[key] ??= []).push(loc);
    }
  }
}

const keys = Object.keys(gaps).sort();
console.log(`locales: ${LOCALES.length}; en keys: ${enKeys.size}; keys with gaps: ${keys.length}`);
for (const k of keys) {
  console.log(`  ${k}  ->  missing in ${gaps[k].length}: ${gaps[k].join(',')}`);
}
if (keys.length > 0) process.exitCode = 1;
