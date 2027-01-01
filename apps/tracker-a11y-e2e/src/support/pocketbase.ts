import type { BrowserContext, Request, Route } from '@playwright/test';
import { authToken as tokenOf } from '@plastik/shared/util/a11y-audit';
import { RESET_LINK, TAG_TOTALS, TAGS, USER } from './records';

/** A request as the answers name it: the method and the path after `/api/collections/`. */
export type RequestName = `${'GET' | 'POST' | 'PATCH' | 'DELETE'} ${string}`;

/** What answers a request: a status and, unless it is a 204, a body. */
export interface Answer {
  status: number;
  json?: object;
}

// PocketBase on any server: the production build asks a provisional address, which PUB-03 changes.
const POCKETBASE = (url: URL): boolean => url.pathname.startsWith('/api/');

// Anything that is neither the app nor PocketBase.
const OUTSIDE = (url: URL): boolean =>
  url.protocol.startsWith('http') && url.hostname !== 'localhost' && !POCKETBASE(url);

const refused = (status: number): Answer => ({ status, json: { status, message: 'No.' } });

const listOf = (items: object[]): Answer => ({
  status: 200,
  json: { page: 1, perPage: 1000, totalItems: items.length, totalPages: 1, items },
});

/**
 * The token of the session of the user.
 * @returns { string } The token.
 */
export const authToken = (): string => tokenOf(USER);

/**
 * The PocketBase of the tracker, answered from the records.
 * A test changes the answers it needs; a request that nothing answers fails the test.
 */
export class TrackerServer {
  /** What the page asked for and nothing answers. */
  readonly unanswered: string[] = [];

  readonly #answers = new Map<RequestName, (request: Request) => Answer>([
    ['GET tags/records', () => listOf(TAGS)],
    ['GET monthly_tag_totals/records', () => listOf(TAG_TOTALS)],
    ['GET expenses/records', () => listOf([])],
    [
      'POST expenses/records',
      request => ({ status: 200, json: { id: 'expfixture00001', ...request.postDataJSON() } }),
    ],
    ['POST users/auth-with-password', () => refused(400)],
    ['POST users/request-password-reset', () => ({ status: 204 })],
    [
      'POST users/confirm-password-reset',
      request =>
        request.postDataJSON().token === RESET_LINK
          ? { status: 204 }
          : { status: 400, json: { status: 400, ['data']: { token: { code: 'invalid' } } } },
    ],
  ]);

  /**
   * Answers every request of `context` from now on.
   * @param { BrowserContext } context - The browser context of the test.
   */
  async install(context: BrowserContext): Promise<void> {
    await context.route(OUTSIDE, route => this.#leaveUnanswered(route));
    await context.route(POCKETBASE, route => this.#answer(route));
  }

  /**
   * Makes a collection list these records, the ones of the days asked for when they have a date.
   * @param { string } collection - The collection.
   * @param { { date?: string }[] } items - The records.
   */
  list(collection: string, items: { date?: string }[]): void {
    this.#answers.set(`GET ${collection}/records`, request => {
      const filter = new URL(request.url()).searchParams.get('filter') ?? '';
      const from = /date >= "([\d-]+)"/.exec(filter)?.[1] ?? '';
      const to = /date <= "([\d-]+)"/.exec(filter)?.[1] ?? '9999';

      return listOf(items.filter(({ date }) => !date || (date >= from && date <= to)));
    });
  }

  /**
   * Makes the server accept a change of a record.
   * @param { string } collection - The collection.
   * @param { object } record - The record as it was.
   * @param { string } record.id - Its id.
   */
  acceptChange(collection: string, record: { id: string }): void {
    this.#answers.set(`PATCH ${collection}/records/${record.id}`, request => ({
      status: 200,
      json: { ...record, ...request.postDataJSON() },
    }));
  }

  /**
   * Makes the server refuse a request.
   * @param { RequestName } name - The request.
   * @param { number } status - The status: 400 for what it does not accept, 500 when it is broken.
   */
  refuse(name: RequestName, status: number): void {
    this.#answers.set(name, () => refused(status));
  }

  #answer(route: Route): Promise<void> {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace('/api/collections/', '');
    const answer = this.#answers.get(`${request.method()} ${path}` as RequestName)?.(request);

    return answer
      ? route.fulfill({ ...answer, headers: { 'access-control-allow-origin': '*' } })
      : this.#leaveUnanswered(route);
  }

  #leaveUnanswered(route: Route): Promise<void> {
    this.unanswered.push(`${route.request().method()} ${route.request().url().slice(0, 120)}`);

    return route.abort();
  }
}
