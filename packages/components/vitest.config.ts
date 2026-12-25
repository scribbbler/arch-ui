import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    css: true,
    // The 5-second default is too short for the slowest tests when the machine is busy.
    testTimeout: 15000,
  },
});
