import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // React 19 hook correctness rules are hard gates. Hydration, cache and animation
  // effects in this codebase are structured around asynchronous callbacks or derived
  // state, so render-time ref access and synchronous effect cascades are regressions.
  {
    // Keep these plugin rules on the same file types as eslint-config-next's
    // react-hooks registration. In particular, non-React cache-handler.cjs must
    // not receive a rule whose plugin is intentionally absent for .cjs files.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react-hooks/purity": "error",
      "react-hooks/set-state-in-effect": "error",
      "react-hooks/refs": "error",
      "react-hooks/immutability": "error",
    },
  },
  {
    // This cache adapter is loaded by Next.js through the CommonJS module
    // contract, so require() is intentional and cannot be replaced by import.
    files: ["cache-handler.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-*/**",
    "test-results/**",
    "playwright-report/**",
    "coverage/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
