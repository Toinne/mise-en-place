import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: "test/e2e",
  use: {
    baseURL: `http://localhost:${port}`,
    // Set PW_CHANNEL=chrome to use an installed Chrome instead of Playwright's Chromium.
    channel: process.env.PW_CHANNEL,
  },
  webServer: {
    command: "npx tsx src/server.ts",
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: true,
  },
});
