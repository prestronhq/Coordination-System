import { defineConfig } from "@playwright/test";
import { testDatabaseUrl } from "./e2e/test-db";

const PORT = 3400;
const databaseUrl = testDatabaseUrl();

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  // The tests share one database and some follow one update through its steps
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome already on the computer, so no browser is downloaded
    channel: process.env.PW_CHANNEL ?? "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: { DATABASE_URL: databaseUrl },
  },
});
