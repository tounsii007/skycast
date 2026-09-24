// Ein Aufruf fuer die ganze Kette: rendern → Stylesheet bauen → messen.
import { spawnSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run("npx", ["vitest", "run", "--config", "scripts/hub-audit/vitest.harness.config.ts"]);
run("node", ["scripts/hub-audit/build-css.mjs"]);
run("node", ["scripts/hub-audit/measure.mjs", ...process.argv.slice(2)]);
run("node", ["scripts/hub-audit/a11y.mjs", process.argv[2] ?? "all"]);
run("node", ["scripts/hub-audit/focus.mjs", process.argv[2] ?? "all"]);
run("node", ["scripts/hub-audit/intrinsic.mjs"]);
