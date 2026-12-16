import { defineConfig, devices } from "@playwright/test";
const baseURL = "http://127.0.0.1:3180";
const supabase = process.env.TEST_SUPABASE === "1";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  webServer: [
    ...(supabase
      ? [{ command: "node tests/rpc.mjs", url: "http://127.0.0.1:3179/health" }]
      : []),
    {
      command: "npm start -- --hostname 127.0.0.1 --port 3180",
      url: baseURL,
      env: {
        VERCEL: "",
        ADMIN_PASSWORD: "lesdrive-browser-test-only",
        SQLITE_PATH: "test-results/signups.sqlite",
        SUPABASE_URL: supabase ? "http://127.0.0.1:3179" : "",
        SUPABASE_SERVICE_ROLE_KEY: supabase ? "local-test" : "",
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
