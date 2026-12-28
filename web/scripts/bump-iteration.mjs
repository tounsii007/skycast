// Update only the four application-version fields after an iteration's checks pass.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
if (!input.id || !input.title || !Array.isArray(input.checks) || !input.checks.length) throw Error("Iteration and passed checks are required");
const pkgPath = path.join(web, "package.json"), lockPath = path.join(web, "package-lock.json"), versionPath = path.join(web, "src/lib/version.ts");
const pkgText = fs.readFileSync(pkgPath, "utf8"), lockText = fs.readFileSync(lockPath, "utf8"), versionText = fs.readFileSync(versionPath, "utf8");
const pkg = JSON.parse(pkgText), lock = JSON.parse(lockText), old = pkg.version;
if (lock.version !== old || lock.packages[""].version !== old || !versionText.includes(`APP_VERSION = "${old}"`)) throw Error("Version sources disagree");
const parts = old.split(".").map(Number);
if (parts.length !== 3 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 99)) throw Error("Invalid application version");
if (++parts[2] > 99) { parts[2] = 0; if (++parts[1] > 99) { parts[1] = 0; parts[0]++; } }
const next = parts.join(".");
const ledgerPath = path.join(web, "releases/iterations-2026-11-23.json");
const ledger = fs.existsSync(ledgerPath) ? JSON.parse(fs.readFileSync(ledgerPath, "utf8")) : { baseVersion: old, observedProductionVersion: "1.41.36", productionSource: "unavailable: private remote requires authentication", iterations: [] };
if (ledger.iterations.some(i => i.id === input.id)) throw Error("Iteration already recorded");
ledger.iterations.push({ ...input, from: old, version: next, completedAt: new Date().toISOString() });
fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
const versionField = /("version"\s*:\s*")[^"]+(")/;
const replaceVersion = (_, before, after) => before + next + after;
fs.writeFileSync(pkgPath, pkgText.replace(versionField, replaceVersion));
fs.writeFileSync(lockPath, lockText.replace(versionField, replaceVersion).replace(/("packages"\s*:\s*\{\s*""\s*:\s*\{[\s\S]*?"version"\s*:\s*")[^"]+(")/, replaceVersion));
fs.writeFileSync(versionPath, versionText.replace(`APP_VERSION = "${old}"`, `APP_VERSION = "${next}"`));
fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2) + "\n");
console.log(`${input.id}: ${old} -> ${next}`);
