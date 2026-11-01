import { defineConfig, devices } from "@playwright/test"

const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: "./tests/contract",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // A dev server compiles each route on first hit; serial runs keep timings stable.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: process.env.CONTRACT_BASE_URL ?? "http://localhost:3005",
    // Traces and videos would capture auth cookies; keep artefacts token-free.
    trace: "off",
    video: "off",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
})
