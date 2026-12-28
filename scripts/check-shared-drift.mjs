// Combined drift gate for the WEATHERVIO monorepo (ADR-001, option B-hardened).
// Regenerates the shared/i18n canonical from the mobile app (the single source
// of truth), then runs both drift guards. Exits non-zero if the mobile OR web
// app diverges from the canonical.
//
// Run from the repo root:  node scripts/check-shared-drift.mjs

import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const MOBILE = resolve(ROOT, "mobile");
const WEB = resolve(ROOT, "web");
const SHARED = resolve(ROOT, "shared/i18n");

function step(label, cmd, args, opts = {}) {
  process.stdout.write(`\n▶ ${label}\n`);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: true, ...opts });
  return (r.status ?? 1) === 0;
}

// 1. Regenerate the canonical from mobile. The generator test SKIPS (and so exits 0)
// unless the define below matches the one it reads, which makes a stale name here look
// exactly like a successful regeneration — so keep it in step with
// mobile/test/gen_shared_i18n_test.dart.
if (
  !step(
    "regenerate canonical (mobile)",
    "flutter",
    ["test", "--dart-define=WEATHERVIO_GEN=true", "test/gen_shared_i18n_test.dart"],
    { cwd: MOBILE },
  )
) {
  console.error("\n✗ could not regenerate the canonical from mobile");
  process.exit(2);
}

let ok = true;
ok = step("shared product-state translations", "node", ["scripts/sync-product-states.mjs", "--check"]) && ok;
// 2. Mobile must match the canonical.
ok =
  step("mobile drift guard", "flutter", ["test", "test/shared_i18n_drift_test.dart"], {
    cwd: MOBILE,
  }) && ok;
// 3. Web must match the canonical.
ok =
  step("web drift guard", "npx", ["vitest", "run", "src/test/shared-i18n-drift.test.ts"], {
    cwd: WEB,
    env: { ...process.env, WEATHERVIO_SHARED: SHARED },
  }) && ok;

// 4. Logic-parity guards: both copilot engines must agree with the shared
//    behavioural fixture (shared/fixtures/copilot-logic.json). The i18n guards
//    above lock DATA; these lock the ALGORITHMS (scoring, activity set, AQI
//    banding) so they can't silently diverge the way they did before.
ok =
  step("mobile logic-parity guard", "flutter", ["test", "test/copilot_logic_parity_test.dart"], {
    cwd: MOBILE,
  }) && ok;
ok =
  step("web logic-parity guard", "npx", ["vitest", "run", "src/test/copilot-logic-parity.test.ts"], {
    cwd: WEB,
    env: { ...process.env, WEATHERVIO_SHARED: SHARED },
  }) && ok;

if (!ok) {
  console.error("\n✗ shared drift: mobile and web disagree with the canonical or the logic fixture.");
  process.exit(1);
}
console.log("\n✓ mobile and web agree with the shared canonical + logic fixture.");
