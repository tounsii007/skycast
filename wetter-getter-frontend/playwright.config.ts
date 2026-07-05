import { defineConfig, devices } from "@playwright/test";

// Top-of-pyramid SMOKE E2E for WetterGetter.de. The vitest layer owns pure
// logic with mocked I/O; these specs prove the real Next 16 app boots, the
// dark-luxury shell renders, locale routing works and primary navigation is
// live against a running dev server.
//
// Browser binaries are NOT bundled — run `npm run e2e:install` once (CI does it
// in its own step) before `npm run e2e`.

const PORT = Number(process.env.E2E_PORT ?? 3055);
// MUST be localhost, not 127.0.0.1: Next 16's dev server only ships the full
// client runtime to allowed dev origins — over 127.0.0.1 the page renders (SSR)
// but never hydrates, which would silently break interactivity assertions.
export const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // A dev server compiles routes on demand; too many parallel cold pages turn
  // healthy specs into timeout flakes.
  workers: process.env.CI ? 1 : 2,
  reporter: process.env.CI ? "github" : "list",
  timeout: 90_000,
  expect: { timeout: 20_000 },

  use: {
    baseURL: BASE_URL,
    locale: "de-DE",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // First hit on a dev server compiles the route on demand — the deep SEO
    // city routes can take >30s cold, so give navigation the full budget.
    navigationTimeout: 90_000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // Boot the Next.js dev server for the run. `reuseExistingServer` lets a local
  // dev keep their own server up; CI always starts fresh.
  webServer: {
    command: `npm run dev -- -p ${PORT}`,
    url: `${BASE_URL}/de`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
