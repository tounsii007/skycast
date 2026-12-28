// Generates lib/core/l10n/strings_generated.dart by extracting the WEATHERVIO web
// app's reviewed translations (i18n-strings.ts + i18n-extra.ts) for the keys the
// mobile app reuses, across all 34 locales. Run: node tool/gen_i18n.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The web app is the sibling package in this monorepo. Overridable for a checkout that
// keeps the two repos apart: WEATHERVIO_WEB_LIB=/path/to/web/src/lib node tool/<script>.mjs
const WEB_LIB =
  process.env.WEATHERVIO_WEB_LIB ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'lib');

/** Evaluate a TypeScript module that is really just data, and hand back one of its
 *  exported constants.
 *
 *  The web i18n files are plain object literals plus type annotations, so stripping the
 *  annotations is enough to run them. Their `import { X } from "./y"` lines are resolved
 *  RECURSIVELY and injected as scope globals — the previous version stripped imports and
 *  hard-coded one special case (LOCALE_UI), so the tool broke the moment i18n-extra.ts
 *  picked up a second import (FLOOD_PAGE_LOCALES). */
function loadOne(file, name, globals = {}) {
  const full = file.endsWith('.ts') ? file : `${file}.ts`;
  let src = fs.readFileSync(path.join(WEB_LIB, full), 'utf8');

  // Resolve every relative named import into the eval scope before stripping them.
  const scope = { ...globals };
  const importRe = /^\s*import\s*\{([^}]+)\}\s*from\s*["'](\.[^"']+)["'];?\s*$/gm;
  for (const m of src.matchAll(importRe)) {
    const names = m[1].split(',').map((n) => n.trim().split(/\s+as\s+/).pop()).filter(Boolean);
    for (const n of names) {
      if (n in scope) continue; // an explicitly supplied global wins (e.g. a stitched LOCALE_UI)
      const rel = path.join(path.dirname(full), m[2]);
      try {
        scope[n] = loadOne(rel, n);
      } catch (e) {
        console.warn(`skip import ${n} from ${m[2]}: ${e.message}`);
      }
    }
  }

  src = src.replace(/^\s*import .*$/gm, '');
  src = src.replace(/^\s*export type .*$/gm, '');
  src = src.replace(/^\s*type \w+\s*=.*$/gm, '');
  src = src.replace(/\bexport\s+/g, '');                       // keep everything local
  src = src.replace(/\bconst (\w+)\s*:\s*[^=\n]+=/g, 'const $1 ='); // strip type annotations
  const out = {};
  const gk = Object.keys(scope);
  // eslint-disable-next-line no-new-func
  new Function(...gk, 'out', src + `\nout.result = ${name};`)(...gk.map((k) => scope[k]), out);
  return out.result;
}

// i18n-extra.ts imports LOCALE_UI from ./i18n-locales, which re-exports the per-language
// modules through a barrel the naive loader cannot follow; stitch it together by hand and
// pass it in, so the generic import resolution above leaves it alone.
const LOCALE_UI = {};
for (const lang of ['ja', 'zh', 'ko', 'vi']) {
  try {
    LOCALE_UI[lang] = loadOne(`i18n-locales/${lang}.ts`, 'ui');
  } catch (e) {
    console.warn(`skip locale module ${lang}: ${e.message}`);
  }
}

const STRINGS = loadOne('i18n-strings.ts', 'STRINGS');
const EXTRA = loadOne('i18n-extra.ts', 'EXTRA', { LOCALE_UI });

// Languages that live ONLY in the web i18n-locales modules (merged into EXTRA via
// LOCALE_UI) — not in the hand-written STRINGS core. We add them to the generated
// output so the mobile app gains ja/zh/ko/vi. For these, we also dump the whole web
// `ui` module (== EXTRA[loc]) so app-chrome keys (nav./set./lbl./…) that share the
// mobile key names get localized too — without touching the existing 34 locales.
const NEW_LOCALES = ['ja', 'zh', 'ko', 'vi'].filter((l) => EXTRA[l]);

// Nur Basis-Subtags. AppLocalizations.isSupported/load loesen ueber
// locale.languageCode auf, ein Block "en-US" waere also nie erreichbar und wuerde den
// Bundle nur um eine Kopie von "en" vergroessern. Der Web-Generator gen-shell-dict.mjs
// haelt dieselbe Regel aus demselben Grund.
const LOCALES = [
  ...Object.keys(STRINGS).filter((l) => !l.includes('-') && !NEW_LOCALES.includes(l)),
  ...NEW_LOCALES,
];
function web(locale, key) {
  return STRINGS[locale]?.[key] ?? EXTRA[locale]?.[key];
}

// mobileKey -> webKey
const MAP = {
  'exp.nearby': 'travel.nearby', 'exp.cities': 'travel.cities', 'exp.beaches': 'travel.beaches', 'exp.ski': 'travel.ski',
  'exp.middleEast': 'travel.middleEast', 'exp.africa': 'travel.africa', 'exp.asia': 'travel.asia',
  'exp.hottest': 'travel.hottest', 'exp.coldest': 'travel.coldest', 'exp.warnings': 'travel.warnings',
  'exp.party': 'travel.party', 'exp.islands': 'travel.islands', 'exp.mountains': 'travel.mountains',
  'exp.historic': 'travel.historic', 'exp.lake': 'travel.lake', 'exp.worldcup': 'travel.worldcup', 'exp.industrial': 'travel.industrial',
  'exp.noResults': 'travel.noResults',
  'exp.r.worldwide': 'travel.worldwide', 'exp.r.europe': 'travel.europe', 'exp.r.americas': 'travel.americas',
  'exp.r.asia': 'travel.asia', 'exp.r.africa': 'travel.africa', 'exp.r.oceania': 'travel.oceania',
  'title.pro': 'nav.proShort',
  'pro.solar': 'pro.sec.solar', 'pro.windEnergy': 'pro.sec.wind', 'pro.aviation': 'pro.sec.aviation',
  'pro.agri': 'pro.sec.agri', 'pro.degreeDays': 'pro.sec.degreeDays', 'pro.fire': 'pro.sec.fire', 'pro.uvc': 'pro.sec.uv',
  'pro.storm': 'pro.sec.storm', 'pro.vpd': 'pro.sec.vpd', 'pro.fog': 'pro.sec.fog',
  'pro.now': 'lbl.now', 'pro.peak': 'pro.lbl.peak', 'pro.hubWind': 'pro.wind.hubWind', 'pro.prevailing': 'hist.prevailing',
  'pro.frostRisk': 'pro.agri.frostRisk', 'pro.spray': 'pro.agri.sprayOk', 'pro.gdd': 'pro.agri.gdd', 'pro.et0': 'pro.agri.et0',
  'pro.heating': 'pro.dd.hdd', 'pro.cooling': 'pro.dd.cdd', 'pro.burnTime': 'pro.uv.burnTime', 'pro.redFlag': 'pro.fire.redFlag',
  'pro.lightning': 'pro.storm.lightning', 'pro.onset': 'pro.fog.onset', 'pro.yield': 'pro.solar.yield',
  'pro.fire.low': 'pro.fire.low', 'pro.fire.moderate': 'pro.fire.moderate', 'pro.fire.high': 'pro.fire.high', 'pro.fire.veryHigh': 'pro.fire.veryHigh', 'pro.fire.extreme': 'pro.fire.extreme',
  'pro.uv.low': 'pro.uv.low', 'pro.uv.moderate': 'pro.uv.moderate', 'pro.uv.high': 'pro.uv.high', 'pro.uv.veryHigh': 'pro.uv.veryHigh', 'pro.uv.extreme': 'pro.uv.extreme',
  'pro.storm.stable': 'pro.storm.stable', 'pro.storm.low': 'pro.storm.low', 'pro.storm.moderate': 'pro.storm.moderate', 'pro.storm.high': 'pro.storm.high', 'pro.storm.severe': 'pro.storm.severe',
  'pro.vpd.tooHumid': 'pro.vpd.tooHumid', 'pro.vpd.low': 'pro.vpd.low', 'pro.vpd.optimal': 'pro.vpd.optimal', 'pro.vpd.high': 'pro.vpd.high', 'pro.vpd.stress': 'pro.vpd.stress',
  'pro.fog.clear': 'pro.fog.clear', 'pro.fog.low': 'pro.fog.low', 'pro.fog.moderate': 'pro.fog.moderate', 'pro.fog.high': 'pro.fog.high',
  'rec.clothing': 'cop.grpClothing', 'rec.activity': 'cop.grpActivity', 'rec.health': 'cop.grpHealth', 'rec.allergy': 'cop.grpAllergy',
  'outlook.today': 'outlook.today', 'outlook.tomorrow': 'outlook.tomorrow', 'title.outlook': 'nav.outlook', 'title.cities': 'page.citiesTitle',
  // Alias mobile-only keys onto reviewed web translations (30-locale) instead of
  // leaving them English-only — severe-weather alerts + a couple of Pro labels.
  'pro.marine': 'pro.sec.marine', 'pro.ceiling': 'fw.ceiling', 'pro.precip': 'map.layerPrecip',
  'pro.wave': 'pro.marine.waveHeight', 'pro.period': 'pro.marine.period',
  'alert.storm.title': 'alert.storm.t', 'alert.storm.detail': 'alert.storm.d',
  'alert.flood.title': 'alert.flood.t', 'alert.flood.detail': 'alert.flood.d',
  'alert.wind.title': 'alert.wind.t', 'alert.wind.detail': 'alert.wind.d',
  'alert.heat.title': 'alert.heat.t', 'alert.heat.detail': 'alert.heat.d',
  'alert.cold.title': 'alert.cold.t', 'alert.cold.detail': 'alert.cold.d',
  'alert.uv.title': 'alert.uv.t', 'alert.uv.detail': 'alert.uv.d',
  'alert.air.title': 'alert.air.t', 'alert.air.detail': 'alert.air.d',
};

const found = [];
const missing = [];
for (const [mk, wk] of Object.entries(MAP)) {
  if (web('en', wk) != null) found.push(mk);
  else missing.push(`${mk} -> ${wk}`);
}

// Whole-namespace pull for the ported views (history/aviation/longrange/climate)
// + page titles + shared metric labels — reused 1:1 by the mobile keys.
const PREFIXES = ['hist.', 'fw.', 'lr.', 'clim.', 'page.', 'm.', 'an.', 'map.', 'sort.'];
const allEnKeys = new Set([...Object.keys(STRINGS.en ?? {}), ...Object.keys(EXTRA.en ?? {})]);
const prefixKeys = [...allEnKeys].filter((k) => PREFIXES.some((p) => k.startsWith(p)));

const out = {};
for (const loc of LOCALES) {
  const m = {};
  // For the web-only locales, seed with the entire reviewed `ui` module so shared
  // app-chrome keys resolve; the mapped/prefix passes below refine the mobile-keyed
  // vocab. (No effect on the core locales — they aren't in NEW_LOCALES.)
  if (NEW_LOCALES.includes(loc)) Object.assign(m, EXTRA[loc] ?? {});
  for (const mk of found) {
    const wk = MAP[mk];
    const v = web(loc, wk) ?? web('en', wk);
    if (v != null) m[mk] = v;
  }
  for (const k of prefixKeys) {
    const v = web(loc, k) ?? web('en', k);
    if (v != null) m[k] = v;
  }
  out[loc] = m;
}

// Review a subset without refreshing translations outside that review's scope.
// Example: --locales=de,fr --keys=hist.windowDays,map.noFlightData
const args = new Map(process.argv.slice(2).map((arg) => {
  const match = /^--(locales|keys)=(.+)$/.exec(arg);
  if (!match) throw new Error(`Unknown argument: ${arg}`);
  return [match[1], match[2].split(',')];
}));
const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'core', 'l10n');
const outputPath = path.join(OUT_DIR, 'strings_generated.dart');
if (args.has('keys') && !args.has('locales')) throw new Error('--keys requires --locales');
if (args.has('locales')) {
  const selected = new Set(args.get('locales'));
  for (const locale of selected) if (!LOCALES.includes(locale)) throw new Error(`Unknown locale: ${locale}`);
  const previous = fs.readFileSync(outputPath, 'utf8');
  const mapText = previous.slice(previous.indexOf('= {') + 2, previous.lastIndexOf('};') + 1);
  // Generated values use JSON escaping, so a literal newline cannot occur inside a string.
  const preserved = JSON.parse(mapText.replace(/,(\r?\n\s*})/g, '$1'));
  for (const locale of LOCALES) {
    if (!selected.has(locale)) {
      if (!preserved[locale]) throw new Error(`Cannot preserve missing locale: ${locale}`);
      out[locale] = preserved[locale];
    } else if (args.has('keys')) {
      const updates = {};
      for (const key of args.get('keys')) {
        if (!Object.hasOwn(out[locale], key)) throw new Error(`Unknown generated key: ${locale}/${key}`);
        updates[key] = out[locale][key];
      }
      out[locale] = { ...preserved[locale], ...updates };
    }
  }
}

let dart = '// GENERATED by tool/gen_i18n.mjs — do not edit by hand.\n';
dart += '// WEATHERVIO web reviewed translations reused by the mobile app (34 locales).\n';
dart += 'const Map<String, Map<String, String>> generatedStrings = {\n';
for (const loc of LOCALES) {
  dart += `  ${JSON.stringify(loc)}: {\n`;
  for (const [k, v] of Object.entries(out[loc])) {
    dart += `    ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`;
  }
  dart += '  },\n';
}
dart += '};\n';

// Relativ zum Skript, nicht zum Arbeitsverzeichnis: vom Repo-Wurzelverzeichnis aus
// aufgerufen (node mobile/tool/gen_i18n.mjs) schrieb es sonst still nach <root>/lib/.
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(outputPath, dart);
console.log(`locales: ${LOCALES.length}; keys found: ${found.length}; missing: ${missing.length}`);
if (missing.length) console.log('MISSING (kept as en/de in _strings):\n  ' + missing.join('\n  '));
