import { defineConfig } from "@playwright/test";

const PORT = 3217;

// Set SITE_URL to test the live site instead of a build on this computer.
const siteUrl = process.env.SITE_URL;

// Runs against the production build, so run `npm run build` first.
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: siteUrl ?? `http://localhost:${PORT}`,
    // Uses the Google Chrome already installed on this computer.
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: siteUrl ? undefined : {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
