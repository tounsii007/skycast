// Generates lib/core/l10n/flood_strings.dart — the hydrology vocabulary for the mobile
// River & Flood screen, reused from the web's professionally translated hydro.*/flood.*
// strings (seo/i18n-seo-pages.ts + seo/locales/flood-hydro-locales.ts) across the
// mobile's 34 locales.
//
// The web authored these for /flood-risk and /river-weather in en + de + 32 more, so the
// mobile screen inherits reviewed copy in every language it ships instead of an English
// fallback. Run: node tool/gen_flood_i18n.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB_LIB = process.env.WEATHERVIO_WEB_LIB ?? path.resolve(MOBILE, '..', 'web', 'src', 'lib');

const LOCALES = ['en','de','fr','es','it','pt','nl','pl','ru','uk','ro','el','cs','sk','hu','sv','da','fi','nb','bg','hr','sl','lt','lv','et','ca','is','tr','ar','fa','ja','zh','ko','vi'];

/** Slice ONE object literal out of a TypeScript source and evaluate it.
 *
 *  i18n-seo-pages.ts is 4,000 lines of data bracketed by exported functions and a tail of
 *  merge loops, so evaluating the whole module means parsing TypeScript. Every constant this
 *  generator needs is a plain object literal, so it is cheaper and far more robust to cut out
 *  exactly that literal (brace-matched, skipping string contents) and evaluate it alone. */
function loadObjectLiteral(file, constName) {
  const src = fs.readFileSync(path.join(WEB_LIB, file), 'utf8');
  const decl = new RegExp(`(?:export\\s+)?const\\s+${constName}\\s*(?::[^=]+)?=\\s*\\{`).exec(src);
  if (!decl) throw new Error(`${constName} not found in ${file}`);
  let i = decl.index + decl[0].length;
  let depth = 1;
  while (i < src.length && depth > 0) {
    const c = src[i];
    // Kommentare ueberspringen. Ohne das haelt der Zaehler einen Apostroph in einem
    // Kommentar ("... from the climate pages'") fuer einen String-Anfang, springt zum
    // naechsten Apostroph und verschluckt dabei die schliessende Klammer des Literals.
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      i++;
      while (i < src.length && src[i] !== q) i += src[i] === '\\' ? 2 : 1;
    } else if (c === '{') depth++;
    else if (c === '}') depth--;
    i++;
  }
  // eslint-disable-next-line no-new-func
  return new Function(`return {${src.slice(decl.index + decl[0].length, i - 1)}};`)();
}

// The web resolves a string as LOCALES[lang]?.[key] ?? EN[key] (see `ps`). EN and the de
// overrides live in the page-strings module; the other 32 languages are merged in from the
// dedicated hydrology locale module at the bottom of that file.
const EN = loadObjectLiteral('seo/i18n-seo-pages.ts', 'EN');
const PAGE_LOCALES = loadObjectLiteral('seo/i18n-seo-pages.ts', 'LOCALES');
const HYDRO_LOCALES = loadObjectLiteral('seo/locales/flood-hydro-locales.ts', 'FLOOD_HYDRO_LOCALES');
const web = (loc, key) =>
  (loc === 'en' ? EN[key] : HYDRO_LOCALES[loc]?.[key] ?? PAGE_LOCALES[loc]?.[key]) ?? EN[key];

// The mobile screen shows the hydrology itself, not the SEO page furniture: the flood.*/
// river.* namespaces (h1, metaTitle, breadcrumb, FAQ) stay on the web.
const KEYS = [
  // risk bands + their one-line reading
  'hydro.risk.0', 'hydro.risk.1', 'hydro.risk.2', 'hydro.risk.3',
  'hydro.riskLead.0', 'hydro.riskLead.1', 'hydro.riskLead.2', 'hydro.riskLead.3',
  // current state
  'hydro.currentSection', 'hydro.current', 'hydro.deviation', 'hydro.seasonalNormal',
  'hydro.percentile', 'hydro.percentileNote', 'hydro.range', 'hydro.reference',
  'hydro.aboveNormal', 'hydro.belowNormal', 'hydro.nearNormal',
  'hydro.snapNote', 'hydro.snapOnSite',
  // trend
  'hydro.trendSection', 'hydro.trend7', 'hydro.trend30', 'hydro.trend90', 'hydro.past90',
  'hydro.trendRising', 'hydro.trendFalling', 'hydro.trendSteady',
  // ensemble outlook
  'hydro.ensembleSection', 'hydro.ensembleNote', 'hydro.median', 'hydro.forecastPeak',
  // seasonality + return levels
  'hydro.seasonSection', 'hydro.seasonNote', 'hydro.monthlyMean', 'hydro.monthlyHigh',
  'hydro.returnSection', 'hydro.returnNote', 'hydro.return2', 'hydro.return5', 'hydro.return20',
  // drivers
  'hydro.driverSection', 'hydro.driverNote', 'hydro.driverRain', 'hydro.driverRainProb',
  'hydro.driverSoil', 'hydro.driverSnow', 'hydro.driverRainLead', 'hydro.driverSnowLead',
  'hydro.soilSaturated', 'hydro.soilMoist', 'hydro.soilDry',
  'hydro.soilLeadSaturated', 'hydro.soilLeadMoist', 'hydro.soilLeadDry',
  // framing
  'hydro.disclaimerTitle', 'hydro.disclaimer', 'hydro.officialCta', 'hydro.source',
  'hydro.unavailable',
  'common.floodRisk', 'common.riverWeather',
];

const gaps = [];
let dart = `// GENERATED by tool/gen_flood_i18n.mjs — do not edit by hand.
// WEATHERVIO web-authored hydrology strings (hydro.* / common.*) for the River & Flood
// screen, 34 locales, ${KEYS.length} keys.
const Map<String, Map<String, String>> floodStrings = {
`;
for (const loc of LOCALES) {
  const rows = [];
  for (const k of KEYS) {
    const v = web(loc, k);
    if (v == null) { gaps.push(`${loc}/${k} MISSING`); continue; }
    const native = loc === 'en' || HYDRO_LOCALES[loc]?.[k] != null || PAGE_LOCALES[loc]?.[k] != null;
    if (!native) gaps.push(`${loc}/${k} (en fallback)`);
    rows.push(`    ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  }
  dart += `  ${JSON.stringify(loc)}: {\n${rows.join('\n')}\n  },\n`;
}
dart += '};\n';

fs.writeFileSync(path.join(MOBILE, 'lib', 'core', 'l10n', 'flood_strings.dart'), dart);
console.log(`locales: ${LOCALES.length}; keys: ${KEYS.length}; gaps: ${gaps.length}`);
if (gaps.length) console.log('  ' + gaps.join('\n  '));
