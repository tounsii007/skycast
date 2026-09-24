// Eigene vitest-Konfiguration NUR fuer die Hub-Pruefung: dieselben Aliase wie die Testsuite,
// aber ein anderer Einstiegspunkt. So laeuft `npm test` nicht versehentlich den Renderer mit.
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    environment: "node",
    include: ["scripts/hub-audit/render.harness.tsx"],
    testTimeout: 300_000,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("../../src", import.meta.url)),
      "server-only": fileURLToPath(new URL("../../src/test/server-only-stub.ts", import.meta.url)),
    },
  },
});
