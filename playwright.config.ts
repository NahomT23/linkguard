import { defineConfig } from "@playwright/test";

const PORT = 3217;

// Runs against the production build, so run `npm run build` first.
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Google Chrome already installed on this computer.
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
