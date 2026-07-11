import { defineConfig, devices } from "@playwright/test";

/** Specimen acceptance (spec §9.3). Screenshots are committed as fidelity baselines. */
export default defineConfig({
  testDir: "./specimen",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  reporter: [["list"]],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: "disabled" },
  },
  use: {
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
