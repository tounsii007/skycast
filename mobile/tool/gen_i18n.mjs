// Generates lib/core/l10n/strings_generated.dart by extracting the WEATHERVIO web
// app's reviewed translations (i18n-strings.ts + i18n-extra.ts) for the keys the
// mobile app reuses, across all 30 locales. Run: node tool/gen_i18n.mjs
import fs from 'node:fs';
import path from 'node:path';

const WEB_LIB = 'C:/projects/skycast-suite/web/src/lib';

function loadOne(file, name, globals = {}) {
  let src = fs.readFileSync(path.join(WEB_LIB, file), 'utf8');
  src = src.replace(/^\s*import .*$/gm, '');
  src = src.replace(/^\s*export type .*$/gm, '');
  src = src.replace(/^\s*type \w+\s*=.*$/gm, '');
  src = src.replace(/\bexport\s+/g, '');                       // keep everything local
  src = src.replace(/\bconst (\w+)\s*:\s*[^=\n]+=/g, 'const $1 ='); // strip type annotations
  const out = {};
  const gk = Object.keys(globals);
  // eslint-disable-next-line no-new-func
  new Function(...gk, 'out', src + `\nout.result = ${name};`)(...gk.map((k) => globals[k]), out);
  return out.result;
}

// i18n-extra.ts imports LOCALE_UI from ./i18n-locales (which imports the per-language
// modules). The naive loader strips imports, so we reconstruct LOCALE_UI by loading each
// module's `ui` export and inject it into the EXTRA eval scope.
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
// mobile key names get localized too — without touching the existing 30 locales.
const NEW_LOCALES = ['ja', 'zh', 'ko', 'vi'].filter((l) => EXTRA[l]);

const LOCALES = [...Object.keys(STRINGS).filter((l) => !NEW_LOCALES.includes(l)), ...NEW_LOCALES];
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

let dart = '// GENERATED by tool/gen_i18n.mjs — do not edit by hand.\n';
dart += '// WEATHERVIO web reviewed translations reused by the mobile app (30 locales).\n';
dart += 'const Map<String, Map<String, String>> generatedStrings = {\n';
for (const loc of LOCALES) {
  dart += `  ${JSON.stringify(loc)}: {\n`;
  for (const [k, v] of Object.entries(out[loc])) {
    dart += `    ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`;
  }
  dart += '  },\n';
}
dart += '};\n';

fs.mkdirSync('lib/core/l10n', { recursive: true });
fs.writeFileSync('lib/core/l10n/strings_generated.dart', dart);
console.log(`locales: ${LOCALES.length}; keys found: ${found.length}; missing: ${missing.length}`);
if (missing.length) console.log('MISSING (kept as en/de in _strings):\n  ' + missing.join('\n  '));
