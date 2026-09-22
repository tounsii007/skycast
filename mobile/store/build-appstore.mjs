// Weathervio — Apple App Store Connect listing generator (fastlane `deliver`).
//
// Reuses the same per-locale ASO copy as the Play listing (aso.content.mjs) and
// emits App Store metadata under `fastlane/appstore/metadata/<locale>/`:
//   name.txt              ≤30  (app name — the keyword-rich title)
//   subtitle.txt          ≤30  (App-Store-only; the SUBTITLES map below)
//   promotional_text.txt  ≤170 (the tagline)
//   keywords.txt          ≤100 (comma-separated, no spaces — the keyword set)
//   description.txt       ≤4000
//   release_notes.txt     ≤4000 (the changelog)
//   marketing_url / support_url / privacy_url .txt
//
// App Store Connect supports fewer locales than Play; the 7 unsupported ones
// (bg, sl, lt, lv, et, is, fa) are skipped. Run: node store/build-appstore.mjs

import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP, DEFAULT_LOCALE } from './aso.meta.mjs';
import { CONTENT } from './aso.content.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MOBILE = resolve(HERE, '..');
const OUT_ROOT = join(MOBILE, 'fastlane', 'appstore', 'metadata');

const LIMITS = { name: 30, subtitle: 30, promo: 170, keywords: 100, description: 4000, notes: 4000 };

// App-language → App Store Connect locale. Omitted languages are unsupported by
// App Store Connect and fall back to nothing (skipped).
const APPSTORE_LOCALES = {
  en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-PT',
  nl: 'nl-NL', pl: 'pl', ru: 'ru', uk: 'uk', ro: 'ro', el: 'el', cs: 'cs',
  sk: 'sk', hu: 'hu', sv: 'sv', da: 'da', fi: 'fi', nb: 'no', hr: 'hr',
  ca: 'ca', tr: 'tr', ar: 'ar', ja: 'ja', zh: 'zh-Hans', ko: 'ko', vi: 'vi',
};

// App-Store subtitle (≤30 chars) — a benefit-led complement to the title. New
// copy (the Play listing has no subtitle field); English falls back per locale.
const SUBTITLES = {
  en: 'Radar, forecast & air quality',
  de: 'Radar, Vorhersage & Luft',
  fr: 'Radar, prévisions & air',
  es: 'Radar, pronóstico y aire',
  it: 'Radar, previsioni e aria',
  pt: 'Radar, previsão e ar',
  nl: 'Radar, weer & luchtkwaliteit',
  pl: 'Radar, prognoza i powietrze',
  ru: 'Радар, прогноз и воздух',
  uk: 'Радар, прогноз і повітря',
  ro: 'Radar, prognoză și aer',
  el: 'Ραντάρ, πρόγνωση & ρύπανση',
  cs: 'Radar, předpověď a ovzduší',
  sk: 'Radar, predpoveď a ovzdušie',
  hu: 'Radar, előrejelzés, levegő',
  sv: 'Radar, prognos & luftkvalitet',
  da: 'Radar, prognose & luft',
  fi: 'Tutka, ennuste ja ilmanlaatu',
  nb: 'Radar, varsel og luftkvalitet',
  hr: 'Radar, prognoza i zrak',
  ca: 'Radar, previsió i aire',
  tr: 'Radar, tahmin ve hava kalitesi',
  ar: 'رادار وتوقعات وجودة هواء',
  ja: 'レーダー・予報・大気質',
  zh: '雷达、预报和空气质量',
  ko: '레이더·예보·대기질',
  vi: 'Radar, dự báo & không khí',
};

function resolveContent(lang) {
  return { ...CONTENT[DEFAULT_LOCALE], ...(CONTENT[lang] || {}) };
}

// Assemble the visible description (same shape as the Play full_description).
function assembleFull(c) {
  const b = '• ';
  const out = [c.tagline, '', c.intro, '', c.featuresHdr];
  for (const f of c.features) out.push(b + f);
  out.push('', c.globalHdr);
  for (const g of c.global) out.push(b + g);
  out.push('', c.privacy, '', c.cta);
  return out.join('\n').trim();
}

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.endsWith('\n') ? text : text + '\n', 'utf8');
}

function main() {
  const warnings = [];
  const report = [];
  if (existsSync(OUT_ROOT)) rmSync(OUT_ROOT, { recursive: true, force: true });

  const check = (label, text, limit) => {
    const n = [...text].length;
    if (n > limit) warnings.push(`  ✗ ${label}: ${n}/${limit} — OVER by ${n - limit}`);
    return n;
  };

  for (const [lang, loc] of Object.entries(APPSTORE_LOCALES)) {
    const c = resolveContent(lang);
    const dir = join(OUT_ROOT, loc);
    const subtitle = SUBTITLES[lang] || SUBTITLES[DEFAULT_LOCALE];
    // Keywords: comma-separated (no space after comma), packed to the real
    // 100-char budget — internal spaces in multi-word phrases count too.
    let kwField = '';
    for (const k of c.keywords) {
      const cand = kwField ? `${kwField},${k}` : k;
      if ([...cand].length > LIMITS.keywords) break;
      kwField = cand;
    }
    const description = assembleFull(c);

    write(join(dir, 'name.txt'), c.title);
    write(join(dir, 'subtitle.txt'), subtitle);
    write(join(dir, 'promotional_text.txt'), c.tagline);
    write(join(dir, 'keywords.txt'), kwField);
    write(join(dir, 'description.txt'), description);
    write(join(dir, 'release_notes.txt'), c.changelog || CONTENT[DEFAULT_LOCALE].changelog);
    write(join(dir, 'marketing_url.txt'), APP.website);
    write(join(dir, 'support_url.txt'), APP.website);
    write(join(dir, 'privacy_url.txt'), APP.privacyUrl);

    const n = check(`${loc}/name`, c.title, LIMITS.name);
    const s = check(`${loc}/subtitle`, subtitle, LIMITS.subtitle);
    check(`${loc}/promotional_text`, c.tagline, LIMITS.promo);
    const k = check(`${loc}/keywords`, kwField, LIMITS.keywords);
    check(`${loc}/description`, description, LIMITS.description);
    report.push(`  ${loc.padEnd(7)} name ${n}/30 · subtitle ${s}/30 · keywords ${k}/100`);
  }

  console.log(`Weathervio App Store listing — ${Object.keys(APPSTORE_LOCALES).length} locales into fastlane/appstore/metadata/\n`);
  console.log(report.join('\n'));
  if (warnings.length) {
    console.log('\nLIMIT WARNINGS:\n' + warnings.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`\nAll ${Object.keys(APPSTORE_LOCALES).length} App Store locales within limits.`);
  }
}

main();
