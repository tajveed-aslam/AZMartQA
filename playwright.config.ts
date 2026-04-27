import { defineConfig, devices } from "@playwright/test";
import { FRONTEND_URL, API_URL } from "./config/env";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: process.env["CI"] ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "test-results/results.json" }],
  ],

  use: {
    trace:      "on-first-retry",
    screenshot: "only-on-failure",
    video:      "on-first-retry",
  },

  projects: [
    {
      name: "ui",
      testDir: "./tests/ui",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: FRONTEND_URL,
        viewport: { width: 1280, height: 800 },
        navigationTimeout: 15_000,
      },
    },
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: API_URL,
        extraHTTPHeaders: { "Content-Type": "application/json" },
      },
    },
  ],

  outputDir: "test-results/artifacts",
});
