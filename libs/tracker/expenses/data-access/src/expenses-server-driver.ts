import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { providePocketBaseEnv } from '@plastik/core/environments';
import { trackerSessionStore, TrackerSessionUser } from '@plastik/tracker/auth/data-access';
import PocketBase, { BaseAuthStore } from 'pocketbase';
import type { Mock } from 'vitest';

import { TrackerExpensesQuery } from './tracker-expenses-filter';
import { TrackerExpenseInput } from './tracker-expenses.store';

export const DECEMBER: TrackerExpensesQuery = {
  from: '2026-12-01',
  to: '2026-12-31',
  minCents: null,
  maxCents: null,
  tags: [],
  tagsMode: 'any',
  withoutTags: [],
};
export const NOVEMBER: TrackerExpensesQuery = { ...DECEMBER, from: '2026-11-01', to: '2026-11-30' };

export const SPENT = {
  id: 'spent',
  date: '2026-12-30',
  amountCents: 4200,
  tags: ['food', 'clothes'],
};
export const REFUND = { id: 'refund', date: '2026-12-02', amountCents: -1200, tags: ['clothes'] };
export const PLANNED = { id: 'planned', date: '2026-12-31', amountCents: 60_000, tags: ['home'] };

/** A new expense of today with nothing optional. */
export const NEW: TrackerExpenseInput = {
  date: '2026-12-30',
  amountCents: 1240,
  tags: ['food'],
  vatLines: null,
  name: '',
  merchant: '',
  paymentMethod: '',
  note: '',
  importBatch: '',
  deletedAt: '',
};

/** The server and the session of a test. */
export interface ExpensesServer {
  /** Stands in for `fetch`. */
  request: Mock<typeof fetch>;
  /** Who is signed in. */
  user: WritableSignal<TrackerSessionUser | null>;
  /**
   * Makes the next request wait for its answer.
   * @returns {(response: Response) => void} What answers it.
   */
  hold(): (response: Response) => void;
}

/**
 * The answer of a list.
 * @param {object[]} items The records.
 * @returns {Response} One page with all of them.
 */
export function pageOf(items: object[]): Response {
  return new Response(JSON.stringify({ page: 1, perPage: 1000, items }), { status: 200 });
}

/**
 * Prepares the real store over a server that each test answers for. It is 23:58 of December 30, 2026.
 * The test has to give back the timers and the globals.
 * @returns {ExpensesServer} The server and the session.
 */
export function prepareServer(): ExpensesServer {
  const request = vi.fn<typeof fetch>();
  const user = signal<TrackerSessionUser | null>({ id: 'ana', email: 'ana@tracker.test' });

  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 30, 23, 58));
  vi.stubGlobal('fetch', request);
  TestBed.configureTestingModule({
    providers: [
      providePocketBaseEnv({
        production: false,
        name: 'tracker',
        baseApiUrl: 'http://tracker.test/',
        client: '',
        environment: 'development',
      }),
      {
        provide: POCKETBASE_INSTANCE,
        useValue: new PocketBase('http://tracker.test', new BaseAuthStore()),
      },
      { provide: trackerSessionStore, useValue: { user } },
    ],
  });

  return {
    request,
    user,
    hold() {
      let settle: (response: Response) => void = () => undefined;

      request.mockReturnValueOnce(new Promise(resolve => (settle = resolve)));

      return response => settle(response);
    },
  };
}
