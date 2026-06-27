// Drift guard: the web app's shared data must stay byte-identical to the
// canonical produced by the mobile app (weathervio_mobile/shared/i18n/*.json).
// Covers UI labels (conditions / uv / aqi), copilot prose (phrases / pollen),
// and the WMO code→kind mapping. Together with the mobile-side guard this locks
// the two codebases so they can't silently diverge.
//
// The canonical dir is taken from WEATHERVIO_SHARED (set by the combined-CI script,
// layout-independent) or the sibling repo (../weathervio_mobile) for local dev.
// The repo ships this canonical dir, so the guard is expected to RUN and PASS.
// If the dir (or any canonical file) is missing, the suite FAILS LOUDLY rather
// than skipping: a silent skip would let a future path/layout misconfig turn the
// guard into a false-green, defeating the whole point of a drift lock.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { AQI_LABELS, CONDITIONS, UV_LABELS } from "@/lib/weather-i18n";
import { CopilotL10n } from "@/lib/copilot-i18n";
import { weatherInfo } from "@/lib/weather-codes";

const CANON = process.env.WEATHERVIO_SHARED
  ? resolve(process.env.WEATHERVIO_SHARED)
  : resolve(process.cwd(), "../shared/i18n");

const FILES = [
  "conditions.json",
  "uv-bands.json",
  "aqi-bands.json",
  "copilot-phrases.json",
  "pollen-levels.json",
  "wmo-codes.json",
];
const missing = FILES.filter((f) => !existsSync(resolve(CANON, f)));

function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(CANON, name), "utf8")) as T;
}

type Dict = Record<string, string>;

describe("shared/i18n canonical ↔ web (drift guard)", () => {
  // The canonical dir MUST be present for this guard to mean anything. We assert
  // it explicitly (rather than skipIf-ing the suite) so a missing dir goes RED
  // with an actionable message instead of silently passing as a false-green.
  it("canonical shared/i18n dir is present (guard is actually running)", () => {
    expect(
      missing,
      `Canonical shared/i18n files are missing from ${CANON}: [${missing.join(", ")}]. ` +
        `Set WEATHERVIO_SHARED to the canonical dir (weathervio_mobile/shared/i18n) or ` +
        `check out the sibling mobile repo — this drift guard must run, not skip.`,
    ).toEqual([]);
  });

  it("conditions match the canonical for every lang × kind", () => {
    const canon = readJson<Record<string, Dict>>("conditions.json");
    expect(Object.keys(canon).length).toBeGreaterThan(0);
    for (const [lang, kinds] of Object.entries(canon)) {
      for (const [kind, label] of Object.entries(kinds)) {
        expect(CONDITIONS[lang]?.[kind], `condition ${lang}/${kind}`).toBe(label);
      }
    }
  });

  it("UV band labels match the canonical", () => {
    const canon = readJson<{ labels: Record<string, string[]> }>("uv-bands.json");
    for (const [lang, labels] of Object.entries(canon.labels)) {
      expect(UV_LABELS[lang], `uv ${lang}`).toEqual(labels);
    }
  });

  it("AQI band labels match the canonical", () => {
    const canon = readJson<{ labels: Record<string, string[]> }>("aqi-bands.json");
    for (const [lang, labels] of Object.entries(canon.labels)) {
      expect(AQI_LABELS[lang], `aqi ${lang}`).toEqual(labels);
    }
  });

  // No phrase keys are skipped: the web rule engine now answers 'week' and
  // 'swim' too (previously mobile-only), so a.week/a.weekDay/a.swimYes/a.swimNo
  // are ported and enforced against the canonical like every other phrase.
  const PHRASE_SKIP = new Set<string>([]);

  // Reconciliation backlog: EMPTY. The web copilot prose was conformed to the
  // canonical (mobile) value-for-value, so there is no tolerated drift left —
  // every lang × key must match exactly. The guard reddens on ANY divergence.
  // (If a future mobile edit lands first, conform web and keep this empty.)
  const KNOWN_PHRASE_DRIFT = new Set<string>([]);

  it("copilot phrases match the canonical, aside from the known backlog", () => {
    const canon = readJson<Record<string, Dict>>("copilot-phrases.json");
    const newDrift: string[] = [];
    for (const [lang, keys] of Object.entries(canon)) {
      const l10n = new CopilotL10n(lang);
      for (const [k, v] of Object.entries(keys)) {
        if (PHRASE_SKIP.has(k)) continue;
        const id = `${lang}/${k}`;
        if (l10n.p(k) !== v && !KNOWN_PHRASE_DRIFT.has(id)) newDrift.push(id);
      }
    }
    expect(newDrift).toEqual([]);
  });

  it("pollen-level labels match the canonical", () => {
    const canon = readJson<Record<string, Dict>>("pollen-levels.json");
    for (const [lang, keys] of Object.entries(canon)) {
      const l10n = new CopilotL10n(lang);
      for (const [k, v] of Object.entries(keys)) {
        expect(l10n.pollenLevel(k), `pollen ${lang}/${k}`).toBe(v);
      }
    }
  });

  // We guard the code → KIND mapping (the behavioural logic that drives icons,
  // accents and copilot reasoning). The English `label`/`short` are display
  // copy that legitimately differs in detail between the apps, so they are not
  // enforced here (the canonical still records them for reference).
  it("WMO code → kind matches the canonical for every code", () => {
    const canon = readJson<Record<string, { kind: string }>>("wmo-codes.json");
    for (const [code, m] of Object.entries(canon)) {
      expect(weatherInfo(Number(code)).kind, `kind ${code}`).toBe(m.kind);
    }
  });
});
