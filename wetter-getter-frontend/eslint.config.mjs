import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Faithful flat-config port of the previous `.eslintrc.json`, which extended
// only `next/core-web-vitals`. `next lint` was removed in Next 16, so the
// `lint` script now calls the ESLint CLI directly against this config.
const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // The dashboard intentionally uses plain <img> for remote hero/flag images
      // that are already width/height-constrained and lazy-loaded.
      "@next/next/no-img-element": "off",
      // eslint-plugin-react-hooks v6 (React 19) ships aggressive new rules that
      // flag idiomatic "current time" reads and one-time hydration effects as
      // errors, which are not correctness bugs here. Keep them as warnings so
      // they surface without failing the gate (mirrors the weathervio config).
      "react-hooks/purity": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  // Override default ignores of eslint-config-next + skip the DB import scripts.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "scripts/**",
  ]),
]);

export default eslintConfig;
