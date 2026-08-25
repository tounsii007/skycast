import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";

/**
 * ── Every NEXT_PUBLIC_* the app reads must survive the image build ────────────────────────
 *
 * `NEXT_PUBLIC_*` is substituted into the bundle at BUILD time. A variable that is only set in
 * the runtime environment therefore compiles to an empty string and stays empty forever — the
 * feature behind it is silently off in production while the .env says it is on, and nothing
 * fails, logs or warns.
 *
 * This is not hypothetical. Found on 25.08.2026, live: `Organization.sameAs` shipped empty on
 * all ~1.15M pages (the single strongest lever for a Knowledge Panel), the §5 TMG imprint
 * shipped without a postal address, and the Bing verification tag was never emitted — because
 * NEXT_PUBLIC_SITE_SAMEAS / _SITE_ADDRESS / _BING_SITE_VERIFICATION had no `ARG` in the
 * Dockerfile and no `build.args` entry in docker-compose.yml. The code that read them was
 * correct and tested. The wiring in between did not exist.
 *
 * So the invariant is checked where it actually breaks: between the source and the two build
 * files. Adding a NEXT_PUBLIC_* variable now fails here until both are updated.
 */

const REPO = resolve(process.cwd(), "..");
const read = (p: string) => readFileSync(p, "utf8");

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) sourceFiles(p, out);
    else if (/\.(ts|tsx)$/.test(e) && !/\.test\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}

/** Every NEXT_PUBLIC_* variable the shipped source actually reads. */
function publicEnvVars(): string[] {
  const found = new Set<string>();
  for (const f of sourceFiles(resolve(process.cwd(), "src"))) {
    for (const m of read(f).matchAll(/process\.env\.(NEXT_PUBLIC_[A-Z0-9_]+)/g)) found.add(m[1]);
  }
  return [...found].sort();
}

describe("NEXT_PUBLIC_* build-arg wiring", () => {
  const vars = publicEnvVars();

  it("finds the variables at all (else this guard tests nothing)", () => {
    expect(vars.length).toBeGreaterThan(5);
    expect(vars).toContain("NEXT_PUBLIC_SITE_SAMEAS");
  });

  it("declares every one as an ARG in the Dockerfile", () => {
    const df = read(join(REPO, "Dockerfile"));
    const missing = vars.filter((v) => !new RegExp(`^ARG ${v}=`, "m").test(df));
    expect(missing, "add `ARG <name>=` + `ENV <name>=$<name>` to the Dockerfile").toEqual([]);
  });

  it("exports every ARG as an ENV, or the build step never sees it", () => {
    // `ARG` alone is visible to the Dockerfile, not to `next build`. Without the matching
    // `ENV` the value is declared and then dropped — the exact same silent failure.
    const df = read(join(REPO, "Dockerfile"));
    const missing = vars.filter((v) => !new RegExp(`^ENV ${v}=\\$${v}$`, "m").test(df));
    expect(missing, "each ARG needs `ENV <name>=$<name>` right after it").toEqual([]);
  });

  it("passes every one through docker-compose build.args", () => {
    const compose = read(join(REPO, "docker-compose.yml"));
    const missing = vars.filter((v) => !new RegExp(`^\\s+${v}: \\$\\{${v}:-\\}`, "m").test(compose));
    expect(missing, "add `<name>: ${<name>:-}` to the backend service's build.args").toEqual([]);
  });

  it("documents every one in .env.example", () => {
    const env = read(resolve(process.cwd(), ".env.example"));
    const missing = vars.filter((v) => !env.includes(v));
    expect(missing, "an operator cannot set what is not documented").toEqual([]);
  });

  it("treats a blank value as unset, not as the value", () => {
    // `ARG X=` and `${X:-}` set the variable to the EMPTY STRING. `process.env.X ?? fallback`
    // then yields "" and the fallback never runs — which for SITE_URL would empty every
    // canonical, hreflang and sitemap URL on the site. lib/site.ts guards this; keep it that way.
    const site = read(resolve(process.cwd(), "src/lib/site.ts"));
    expect(site).toMatch(/function configured\(/);
    for (const v of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_SITE_OPERATOR", "NEXT_PUBLIC_CONTACT_EMAIL"]) {
      expect(site, `${v} must go through configured()`).toMatch(
        new RegExp(`configured\\(process\\.env\\.${v}\\)`),
      );
    }
  });

  it("the compose file it checks is the one that builds this app", () => {
    expect(existsSync(join(REPO, "Dockerfile"))).toBe(true);
    expect(read(join(REPO, "docker-compose.yml"))).toContain("skycast-app:latest");
  });
});
