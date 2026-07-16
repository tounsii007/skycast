// Weathervio — Play Store listing generator.
//
// Assembles fastlane `supply` metadata for every shipping language from the
// structured ASO copy, enforcing Google Play's character limits and writing:
//
//   fastlane/metadata/android/<play-locale>/title.txt
//   fastlane/metadata/android/<play-locale>/short_description.txt
//   fastlane/metadata/android/<play-locale>/full_description.txt
//   fastlane/metadata/android/<play-locale>/changelogs/<versionCode>.txt
//
// Run from mobile/:  node store/build-listing.mjs
// The versionCode is read from pubspec.yaml (the "+NN" build number).

import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP, LOCALES, DEFAULT_LOCALE } from './aso.meta.mjs';
import { CONTENT } from './aso.content.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MOBILE = resolve(HERE, '..');
const OUT_ROOT = join(MOBILE, 'fastlane', 'metadata', 'android');

const LIMITS = { title: 30, short: 80, full: 4000, changelog: 500 };

function versionCode() {
  const pubspec = readFileSync(join(MOBILE, 'pubspec.yaml'), 'utf8');
  const m = pubspec.match(/^version:\s*[\d.]+\+(\d+)/m);
  if (!m) throw new Error('Could not read versionCode (+NN) from pubspec.yaml');
  return m[1];
}

// Merge a locale's content over English so no listing is ever partial.
function resolveContent(lang) {
  const base = CONTENT[DEFAULT_LOCALE];
  const over = CONTENT[lang] || {};
  return { ...base, ...over };
}

// Build the visible full description from the structured pieces.
function assembleFull(c) {
  const bullet = '• ';
  const lines = [];
  lines.push(c.tagline, '');
  lines.push(c.intro, '');
  lines.push(c.featuresHdr);
  for (const f of c.features) lines.push(bullet + f);
  lines.push('');
  lines.push(c.globalHdr);
  for (const g of c.global) lines.push(bullet + g);
  lines.push('');
  lines.push(c.privacy, '');
  lines.push(c.cta);
  return lines.join('\n').trim();
}

function enforce(label, text, limit, warnings) {
  const len = [...text].length; // code-point count (matches Play's counter)
  if (len > limit) {
    warnings.push(`  ✗ ${label}: ${len}/${limit} chars — OVER by ${len - limit}`);
    return false;
  }
  return true;
}

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.endsWith('\n') ? text : text + '\n', 'utf8');
}

function main() {
  const vc = versionCode();
  const warnings = [];
  const report = [];

  // Clean regenerate so removed locales don't linger.
  if (existsSync(OUT_ROOT)) rmSync(OUT_ROOT, { recursive: true, force: true });

  let ok = 0;
  for (const [lang, play] of Object.entries(LOCALES)) {
    const c = resolveContent(lang);
    const dir = join(OUT_ROOT, play);
    const native = !!CONTENT[lang]; // has hand-authored copy (vs English fallback)

    const full = assembleFull(c);
    const fields = [
      ['title', c.title, LIMITS.title, join(dir, 'title.txt')],
      ['short_description', c.short, LIMITS.short, join(dir, 'short_description.txt')],
      ['full_description', full, LIMITS.full, join(dir, 'full_description.txt')],
    ];
    let localeOk = true;
    for (const [label, text, limit, file] of fields) {
      if (!enforce(`${play}/${label}`, text, limit, warnings)) localeOk = false;
      write(file, text);
    }
    // Changelog (What's new) keyed by versionCode.
    const changelog = c.changelog || CONTENT[DEFAULT_LOCALE].changelog;
    enforce(`${play}/changelog`, changelog, LIMITS.changelog, warnings);
    write(join(dir, 'changelogs', `${vc}.txt`), changelog);

    if (localeOk) ok++;
    report.push(`  ${native ? '●' : '○'} ${play.padEnd(7)} title ${[...c.title].length}/30 · short ${[...c.short].length}/80 · full ${[...full].length}/4000`);
  }

  console.log(`Weathervio Play listing — versionCode ${vc}`);
  console.log(`Generated ${Object.keys(LOCALES).length} locales into fastlane/metadata/android/`);
  console.log('  ● native copy   ○ English fallback\n');
  console.log(report.join('\n'));
  if (warnings.length) {
    console.log('\nLIMIT WARNINGS:');
    console.log(warnings.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`\nAll ${Object.keys(LOCALES).length} locales within Play limits. ${ok} complete.`);
  }
}

main();
