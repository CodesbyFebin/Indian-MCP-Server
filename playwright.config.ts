import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const sessionKey = process.env.E2E_SESSION_KEY ||= randomBytes(32).toString("hex");
const readToken = process.env.E2E_READ_TOKEN ||= randomBytes(32).toString("hex");

const PORT = Number(process.env.E2E_PORT ?? 3210);

/**
 * E2E suite against a production build. The console tests use a seeded signed
 * session cookie rather than a UI login flow, because the login flow is a demo
 * stub — testing it would test the stub, not the console.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
    // Set PLAYWRIGHT_CHROMIUM_PATH to reuse a system Chromium (CI images, containers).
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : undefined,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npx next start --hostname 127.0.0.1 -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_URL: `http://127.0.0.1:${PORT}`,
      SESSION_SECRET: sessionKey,
      MCP_DEMO_TOKEN: readToken,
    },
  },
});
