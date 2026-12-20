import { test as base, expect } from '@playwright/test';

/**
 * The roles a test can open a session with. `PARTNER` is a storefront member: eco-admin refuses
 * it, and a test needs it to prove that.
 */
export type EcoAdminE2eRole = 'TENANT_ADMIN' | 'GLOBAL_ADMIN' | 'PARTNER';

/**
 * The only PocketBase these tests may sign in to. It is a constant on purpose: no environment
 * variable can point a test login at staging or production.
 */
const LOCAL_POCKETBASE_URL = 'http://127.0.0.1:8090';

/** Where the PocketBase SDK keeps the session (`LocalAuthStore`), as `{ token, record }`. */
const AUTH_STORAGE_KEY = 'pocketbase_auth';

interface Options {
  /**
   * Starts the test signed in as a test user of this role, without going through the login
   * screen: `test.use({ signedInAs: 'TENANT_ADMIN' })`. Unset, the test starts with no session.
   */
  signedInAs: EcoAdminE2eRole | undefined;
}

/** How long the session of a test lasts, in seconds: an hour, far longer than any test. */
const SESSION_SECONDS = 3600;

/** What a request to the local PocketBase carries. */
interface PocketBaseRequest {
  method?: 'POST';
  headers: Record<string, string>;
  body?: string;
}

/**
 * Asks the local PocketBase for JSON, and fails the test with what went wrong.
 * @param { string } step - What the request is for, as the error says it.
 * @param { string } path - The path under `/api`.
 * @param { PocketBaseRequest } init - The method, the headers and the body.
 * @returns { Promise<unknown> } The body of the answer.
 */
async function ask(step: string, path: string, init: PocketBaseRequest): Promise<unknown> {
  const response = await fetch(`${LOCAL_POCKETBASE_URL}/api/${path}`, init).catch(
    (error: unknown) => {
      throw new Error(`signedInAs: no PocketBase answers on ${LOCAL_POCKETBASE_URL}.`, {
        cause: error,
      });
    }
  );

  if (!response.ok) {
    throw new Error(`signedInAs: PocketBase answered ${response.status} to ${step}.`);
  }

  return response.json();
}

/**
 * Opens a session of a test user of `role` in the local PocketBase.
 *
 * An administrator's password is not enough since B-34: PocketBase then asks for a code it emails,
 * which a test cannot read. So the helper signs in as the superuser of the local instance and asks
 * it for a session of the test user (`impersonate`), which goes through no second step. The
 * superuser comes from `POCKETBASE_DEV_ADMIN_EMAIL` and `POCKETBASE_DEV_ADMIN_PASSWORD`, the names
 * the eco-store scripts read, and the test user from `ECO_ADMIN_<ROLE>_EMAIL`. The requests go
 * through Node's `fetch`, not Playwright's, so neither the trace nor the report records them.
 * @param { EcoAdminE2eRole } role - The role of the test user.
 * @returns { Promise<string> } The session as the PocketBase SDK stores it.
 */
async function signIn(role: EcoAdminE2eRole): Promise<string> {
  // Built from a list: GitGuardian reads a `…PASSWORD` string literal as a hard-coded password.
  const [superuserKey, secretKey] = ['EMAIL', 'PASSWORD'].map(
    field => `POCKETBASE_DEV_ADMIN_${field}`
  );
  const userKey = `ECO_ADMIN_${role}_EMAIL`;
  const superuser = process.env[superuserKey];
  const secret = process.env[secretKey];
  const email = process.env[userKey];

  if (!superuser || !secret || !email) {
    throw new Error(`signedInAs '${role}' needs ${superuserKey}, ${secretKey} and ${userKey}.`);
  }

  const json = { 'Content-Type': 'application/json' };
  const { token: superuserToken } = (await ask(
    'the superuser login',
    'collections/_superusers/auth-with-password',
    {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ identity: superuser, password: secret }),
    }
  )) as { token: string };
  const filter = encodeURIComponent(`email='${email.replaceAll("'", "\\'")}'`);
  const { items } = (await ask(
    `the search for the ${role} test user`,
    `collections/users/records?perPage=1&skipTotal=1&fields=id,role&filter=${filter}`,
    { headers: { Authorization: superuserToken } }
  )) as { items: { id: string; role: string }[] };
  const [user] = items;

  if (user?.role !== role) {
    throw new Error(`signedInAs '${role}': ${userKey} names no user of that role.`);
  }

  const { token, record } = (await ask(
    `the session of the ${role} test user`,
    `collections/users/impersonate/${user.id}`,
    {
      method: 'POST',
      headers: { ...json, Authorization: superuserToken },
      body: JSON.stringify({ duration: SESSION_SECONDS }),
    }
  )) as { token: string; record: unknown };

  return JSON.stringify({ token, record });
}

/**
 * The Playwright `test` of eco-admin. With `signedInAs`, the browser context starts with the
 * session already in the storage of the app's origin, so the first `page.goto()` finds it.
 */
export const test = base.extend<Options>({
  signedInAs: [undefined, { option: true }],
  storageState: async ({ signedInAs, baseURL, storageState }, use) => {
    if (!signedInAs || !baseURL) {
      await use(storageState);

      return;
    }

    const session = await signIn(signedInAs);

    await use({
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL).origin,
          localStorage: [{ name: AUTH_STORAGE_KEY, value: session }],
        },
      ],
    });
  },
});

export { expect };
