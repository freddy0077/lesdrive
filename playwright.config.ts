import { defineConfig, devices } from "@playwright/test";
const baseURL = "http://127.0.0.1:3180";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  webServer: [
    { command: "node tests/rpc.mjs", url: "http://127.0.0.1:3179/health" },
    {
      command: "npm start -- --hostname 127.0.0.1 --port 3180",
      url: baseURL,
      env: {
        SUPABASE_URL: "http://127.0.0.1:3179",
        SUPABASE_SERVICE_ROLE_KEY: "local-test",
      },
    },
  ],
  use: { baseURL, reducedMotion: "reduce" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    { name: "mobile", use: { ...devices["iPhone 13"] } },
  ],
});
