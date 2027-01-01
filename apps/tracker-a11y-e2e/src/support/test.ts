import { test as base, expect, type Page, type TestInfo } from '@playwright/test';
import { audit, expectNothingOffTheSides } from '@plastik/shared/util/a11y-audit';
import { authToken, TrackerServer } from './pocketbase';
import { USER } from './records';

interface Options {
  /** Starts the test with the session open. */
  isSignedIn: boolean;
}

interface Fixtures {
  /** The PocketBase of the test. */
  server: TrackerServer;
}

/** The Playwright `test` with PocketBase answered from the records on every test. */
export const test = base.extend<Options & Fixtures>({
  isSignedIn: [false, { option: true }],
  server: [
    async ({ context, isSignedIn }, use) => {
      const server = new TrackerServer();

      if (isSignedIn) {
        // Where the PocketBase SDK keeps it.
        await context.addInitScript(
          session => localStorage.setItem('pocketbase_auth', JSON.stringify(session)),
          { token: authToken(), record: USER }
        );
      }
      await server.install(context);
      await use(server);

      // Without an answer, the screen that was audited may not be the one the test is about.
      if (server.unanswered.length > 0) {
        throw new Error(`Requests that nothing answers:\n${server.unanswered.join('\n')}`);
      }
    },
    { auto: true },
  ],
});

/**
 * The audit of every screen: the shared one, and nothing past the sides of the window (1.4.10).
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test.
 */
export async function auditScreen(page: Page, testInfo: TestInfo): Promise<void> {
  await expectNothingOffTheSides(page);
  await audit(page, testInfo);
}

export { expect };
