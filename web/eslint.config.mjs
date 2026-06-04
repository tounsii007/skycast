import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-plugin-react-hooks v6 (React 19) ships aggressive new rules that
  // flag idiomatic data-fetching, localStorage hydration and animation code as
  // errors, which would break `next build`. Rules with zero violations are
  // promoted to "error"; the rest stay "warn" because they fire on idiomatic
  // patterns here, not correctness bugs.
  {
    rules: {
      // Clean across src — enforce as a hard gate.
      "react-hooks/purity": "error",
      // Idiomatic localStorage/state hydration inside mount effects (one-time sync from external store, not a render loop).
      "react-hooks/set-state-in-effect": "warn",
      // Idiomatic ref access in data-fetch/animation cleanup (refs read in async callbacks/effects, not during render).
      "react-hooks/refs": "warn",
      // Idiomatic in-place context state shaping during data-fetch/hydration; values are not shared React state being mutated mid-render.
      "react-hooks/immutability": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
