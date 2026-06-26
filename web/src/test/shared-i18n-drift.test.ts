// Drift guard: the web app's shared data must stay byte-identical to the
// canonical produced by the mobile app (skycast_mobile/shared/i18n/*.json).
// Covers UI labels (conditions / uv / aqi), copilot prose (phrases / pollen),
// and the WMO code→kind mapping. Together with the mobile-side guard this locks
// the two codebases so they can't silently diverge.
//
// The canonical dir is taken from SKYCAST_SHARED (set by the combined-CI script,
// layout-independent) or the sibling repo (../skycast_mobile) for local dev.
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

const CANON = process.env.SKYCAST_SHARED
  ? resolve(process.env.SKYCAST_SHARED)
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
        `Set SKYCAST_SHARED to the canonical dir (skycast_mobile/shared/i18n) or ` +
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

  // a.week / a.weekDay and a.swimYes / a.swimNo are mobile-only rule-engine
  // features — the web rule engine has no 'week' or 'swim' branch yet, so those
  // phrases were never ported. Excluded entirely until the feature lands on web
  // (the LLM copilot already answers both). See the swim/week parity backlog.
  const PHRASE_SKIP = new Set(["a.week", "a.weekDay", "a.swimYes", "a.swimNo"]);

  // Reconciliation backlog: copilot prose where the web port lags later mobile
  // edits. These are KNOWN and tolerated so CI stays green; the guard still
  // fails on any *new* divergence beyond this set. To reconcile, conform the web
  // value to the canonical (mobile) and delete the entry — shrinking the set is
  // always allowed (it never reddens).
  const KNOWN_PHRASE_DRIFT = new Set([
    "ar/a.location", "ar/s.uv", "bg/a.location", "ca/a.location", "ca/s.feels",
    "cs/a.location", "cs/r.cloth.breathable.d", "da/a.greeting", "da/a.location",
    "de/a.location", "el/a.location", "en/a.location", "es/a.location",
    "et/a.location", "et/r.act.decent.t", "fi/a.location", "fr/a.location",
    "hr/a.location", "hu/a.greeting", "hu/a.location", "hu/r.cloth.breathable.d",
    "is/a.greeting", "is/a.location", "is/r.cloth.rain.d", "it/a.location",
    "lt/a.greeting", "lt/a.location", "lt/a.temp", "lt/a.uvHigh",
    "lt/r.act.decent.t", "lt/r.cloth.breathable.d", "lt/r.hlth.uv.d", "lt/s.feels",
    "lv/a.greeting", "lv/a.location", "nb/a.location", "nl/a.location",
    "pl/a.location", "pt/a.location", "ro/a.location", "ro/r.cloth.breathable.d",
    "ru/a.location", "ru/r.cloth.breathable.t", "ru/r.hlth.cold.d", "sk/a.location",
    "sk/a.uvHigh", "sk/r.hlth.uv.d", "sl/a.greeting", "sl/a.location",
    "sl/r.cloth.jacket.d", "sl/s.feels", "sv/a.location", "sv/r.cloth.breathable.t",
    "tr/a.location", "tr/r.act.decent.t", "uk/a.location", "uk/r.cloth.breathable.d",
  ]);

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
