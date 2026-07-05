import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
      // Stub Next's server-only/client-only guards so server modules can be unit-tested.
      "server-only": resolve(__dirname, "src/test/stub-empty.ts"),
      "client-only": resolve(__dirname, "src/test/stub-empty.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
