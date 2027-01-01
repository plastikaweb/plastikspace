import { workspaceRoot } from '@nx/devkit';
import { nxE2EPreset } from '@nx/playwright/preset';
import { defineConfig } from '@playwright/test';

/**
 * The accessibility suite of the tracker (BAS-07): each screen in the state a user sees it, audited
 * by `@plastik/shared/util/a11y-audit` at the two widths and in the two themes of RNF-09.
 *
 * It serves the production build already in `dist/` (the `e2e` target builds it first) and answers
 * PocketBase from `src/support`, so it needs no PocketBase at all. It runs in the Chrome installed
 * on the machine (`channel: 'chrome'`): no Playwright browser download.
 */
const preset = nxE2EPreset(import.meta.dirname, { testDir: './src', openHtmlReport: 'never' });
const PORT = 4306;
const MOBILE = { width: 320, height: 640 };
const DESKTOP = { width: 1280, height: 800 };

export default defineConfig({
  ...preset,
  // The list for the terminal, then the preset's HTML report (dist/.playwright/…/playwright-report),
  // which holds each test's axe results and the screenshot of a failure.
  reporter: [['list'], ...preset.reporter],
  // Each test loads the app from scratch, which a saturated machine does slowly.
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'chrome',
    locale: 'ca-ES',
    timezoneId: 'Europe/Madrid',
    // A request that the service worker of the app makes would not go through the routes that
    // answer PocketBase.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `yarn angular-http-server --path dist/apps/tracker/browser -p ${PORT} --silent`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env['CI'],
    cwd: workspaceRoot,
  },
  projects: [
    { name: 'mobile', use: { viewport: MOBILE, colorScheme: 'light' } },
    { name: 'mobile-dark', use: { viewport: MOBILE, colorScheme: 'dark' } },
    { name: 'desktop', use: { viewport: DESKTOP, colorScheme: 'light' } },
    { name: 'desktop-dark', use: { viewport: DESKTOP, colorScheme: 'dark' } },
  ],
});
