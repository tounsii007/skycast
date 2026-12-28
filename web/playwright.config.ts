import { defineConfig, devices } from "@playwright/test";

// Minimal Playwright E2E scaffold for SkyCast. The unit/integration layer
// (vitest) owns mappers, routes and component behaviour with mocked I/O; these
// specs are the thin top-of-pyramid SMOKE layer that proves the real app boots,
// the shell renders, and primary navigation works against a live dev server.
//
// NOTE: the browser binaries are NOT bundled — run `npx playwright install`
// once before `npm run e2e` (CI installs them in its own step).

const PORT = Number(process.env.E2E_PORT ?? 3333);
const production = process.env.E2E_PRODUCTION === "1";
const weatherFixture = process.env.E2E_WEATHER_FIXTURE === "1";
// MUST be localhost, not 127.0.0.1: Next 16's dev server only serves the full
// client runtime to allowed dev origins — over 127.0.0.1 the page renders
// (SSR) but NEVER hydrates (no fibers, dead interactivity, failing HMR ws),
// which silently broke the whole E2E suite.
// Exported for e2e/helpers.ts (context-level cookie seeding needs an absolute URL).
export const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  // Each smoke test is independent; allow a little parallelism but keep it sane
  // on a single dev server.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Local cap: a dev server compiling routes on demand starves parallel
  // pages and turns healthy specs into timeout flakes.
  workers: process.env.CI ? 1 : 2,
  reporter: process.env.CI ? "github" : "list",
  // The dashboard fans out to several same-origin /api/* routes on first paint;
  // a dev (un-prebuilt) server compiles routes on demand, so give actions room.
  timeout: 60_000,
  expect: { timeout: 20_000 },

  use: {
    baseURL: BASE_URL,
    locale: "en-US",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // First hit on a dev server compiles the route on demand — the deep SEO
    // catch-alls can take >30s cold, so give navigation the full budget.
    navigationTimeout: 60_000,
  },

  projects: [
    {
      name: "chromium",
      // Desktop viewport so the persistent left sidebar nav (lg:flex) is present.
      use: { ...devices["Desktop Chrome"], ...(process.env.E2E_CHROME_CHANNEL ? { channel: process.env.E2E_CHROME_CHANNEL } : {}) },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testMatch: /(?:smoke|prefs|data-tier|accessible-controls)\.spec\.ts/,
    },
  ],

  // Boot the Next.js dev server for the test run. `reuseExistingServer` lets a
  // dev keep their own server up locally; CI always starts a fresh one.
  // Swap to `npm run build && npm run start -- -p <PORT>` for a production-mode
  // smoke run.
  webServer: {
    command: weatherFixture ? "node scripts/local-preview.mjs"
      : production ? `npm run start -- -p ${PORT}` : `npm run dev -- -p ${PORT}`,
    ...(weatherFixture && { env: { LOCAL_PREVIEW_PORT: String(PORT), LOCAL_PREVIEW_BUILT: production ? "1" : "0" } }),
    url: BASE_URL,
    reuseExistingServer: process.env.E2E_REUSE_SERVER === "1" || (!weatherFixture && !process.env.CI && !production),
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
