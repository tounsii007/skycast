import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const web = new URL("../", import.meta.url);
const pkg = JSON.parse(await readFile(new URL("package.json", web), "utf8"));
const lock = JSON.parse(await readFile(new URL("package-lock.json", web), "utf8"));
const source = await readFile(new URL("src/lib/version.ts", web), "utf8");
const version = source.match(/APP_VERSION = "([\d.]+)"/)?.[1];
assert.equal(version, pkg.version, "APP_VERSION differs from package.json");
assert.equal(lock.version, version, "lock version differs");
assert.equal(lock.packages[""].version, version, "root lock package differs");
const versionNumber = (value) => {
  assert.match(value, /^\d{1,2}\.\d{1,2}\.\d{1,2}$/, "invalid release version");
  return value.split(".").reduce((number, part) => number * 100 + Number(part), 0);
};
const current = versionNumber(version);
const base = process.env.RELEASE_BASE_SHA;
if (base && !/^0{40}$/.test(base)) {
  assert.match(base, /^[a-f0-9]{40}$/, "invalid release base commit");
  const git = (...args) => execFileSync("git", args, { cwd: new URL("../", web), encoding: "utf8" });
  const runtimePaths = [
    "web/src", "web/public", "web/package.json", "web/package-lock.json",
    "web/next.config.ts", "web/postcss.config.mjs", "Dockerfile", ".nvmrc",
  ];
  const changed = git("diff", "--name-only", base, "--", ...runtimePaths);
  if (changed) {
    const previous = JSON.parse(git("show", `${base}:web/package.json`)).version;
    assert.ok(current > versionNumber(previous), `Web changes require a release version above ${previous}`);
  }
}
console.log(`Canonical web release ${version}: four version fields agree`);
