// Wipe the Next.js build/cache directory before `dev` and `build`.
//
// The `.next` incremental cache (and Turbopack's cache inside it) has repeatedly gone
// stale on this project — HMR quirks, phantom compile errors, wrong chunks after a
// branch switch. Deleting `.next` up front trades a slightly slower cold start for a
// clean, reproducible build every time. Wired as the `predev`/`prebuild` npm lifecycle
// scripts, so it runs for EVERY dev/build invocation (preview tool, manual, CI, Docker),
// never before `start` (which must serve an already-built `.next`).
//
// Cross-platform + dependency-free (fs.rmSync), and safe to run when `.next` is absent.
import { rmSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", ".next");
if (existsSync(dir)) {
  rmSync(dir, { recursive: true, force: true });
  console.log("[clean-next] removed .next");
} else {
  console.log("[clean-next] .next not present — nothing to remove");
}
