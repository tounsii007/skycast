import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    // Default node env; component tests opt into jsdom via a
    // `// @vitest-environment jsdom` docblock at the top of the file.
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    setupFiles: ["./src/test/setup-dom.ts"],
    // The default 5s per-test budget is fine for `vitest run`, but the v8
    // coverage instrumentation slows the heavier jsdom + axe-core scans (e.g.
    // the CountryPicker combobox sweep) enough to occasionally exceed it. A
    // modest bump keeps `vitest run --coverage` (the threshold gate) green
    // without masking a genuinely hung test.
    testTimeout: 20_000,
    // Coverage stays OFF by default so `vitest run` is fast — it only switches
    // on with `--coverage` (see the `test:coverage` script). The config below
    // just describes *how* to measure when that flag is present.
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: ["src/**"],
      exclude: [
        // Tests measure the code under test, not themselves.
        "**/*.test.ts",
        "**/*.test.tsx",
        "**/*.test.*",
        // Pure type declarations carry no runtime to cover.
        "**/*.d.ts",
        // Auto-generated data tables (GeoNames cities, ISO lookups): large
        // literal blobs with no branches, so counting them only dilutes the %.
        "src/lib/world-cities.ts",
        "src/lib/geo/iso-a2-to-num.ts",
      ],
      // Coverage GATE (enforced under `--coverage`; the test:coverage script is
      // the CI entry point). A failing project-wide floor fails the command.
      //
      // The repo-wide numbers are still dragged down by the many presentational
      // `.tsx` view components that have no unit tests yet, so the GLOBAL floors
      // are set just under what the suite currently meets — they ratchet the
      // baseline and block regressions without demanding a component-test push
      // that belongs in a later iteration. The directories that hold real logic
      // (the API routes + the `lib` helpers) carry MUCH stronger per-glob floors
      // so the parts that actually matter can't silently rot.
      thresholds: {
        // Project-wide safety net (current ≈ 45/42/42/46 stmt/branch/func/line).
        statements: 42,
        branches: 38,
        functions: 38,
        lines: 42,
        // Server-side API routes — input validation, upstream proxying, and the
        // security-sensitive warnings/location filtering all live here.
        "src/app/api/**": {
          statements: 80,
          branches: 60,
          functions: 80,
          lines: 82,
        },
        // Pure domain/helper logic (units, scoring, geo projection, mappers).
        "src/lib/**": {
          statements: 70,
          branches: 65,
          functions: 70,
          lines: 72,
        },
      },
    },
  },
  // vitest 4 / vite 8 use the oxc transformer, which applies the automatic
  // JSX runtime by default — the old `esbuild: { jsx: "automatic" }` option is
  // now a no-op and emits a warning, so it has been removed.
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next.js resolves `server-only` via a built-in bundler alias; vitest (plain Node)
      // can't, so stub it to a no-op — server-only-guarded modules stay unit-testable.
      "server-only": fileURLToPath(new URL("./src/test/server-only-stub.ts", import.meta.url)),
    },
  },
});
