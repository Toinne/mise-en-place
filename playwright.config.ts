import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "test/e2e",
  use: {
    baseURL: "http://localhost:3000",
    // Set PW_CHANNEL=chrome to use an installed Chrome instead of Playwright's Chromium.
    channel: process.env.PW_CHANNEL,
  },
  webServer: {
    command: "npx tsx src/server.ts",
    url: "http://localhost:3000/api/health",
    reuseExistingServer: true,
  },
});
