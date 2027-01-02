import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { DECEMBER, ExpensesServer, pageOf, prepareServer, SPENT } from './expenses-server-driver';
import { TrackerExpensesService } from './tracker-expenses.service';

describe('countExpenses', () => {
  let request: ExpensesServer['request'];
  let hold: ExpensesServer['hold'];

  const countOf = (totalItems: number): Response =>
    new Response(JSON.stringify({ page: 1, perPage: 1, totalItems, items: [SPENT] }), {
      status: 200,
    });

  beforeEach(() => {
    ({ request, hold } = prepareServer());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('gives the total of the server, and asks for one expense only', async () => {
    request.mockResolvedValueOnce(countOf(38));
    const service = TestBed.inject(TrackerExpensesService);

    await expect(
      firstValueFrom(service.countExpenses({ ...DECEMBER, tags: ['food'] }))
    ).resolves.toBe(38);

    const { searchParams } = new URL(String(request.mock.lastCall?.[0]));

    expect(searchParams.get('perPage')).toBe('1');
    expect(searchParams.get('skipTotal')).toBeNull();
    expect(searchParams.get('filter')).toBe(
      'deletedAt = "" && date >= "2026-12-01" && date <= "2026-12-31" && tags ~ "food"'
    );
  });

  it('does not cancel a read of the list', async () => {
    const answerList = hold();
    const service = TestBed.inject(TrackerExpensesService);
    const list = firstValueFrom(service.getExpenses(DECEMBER));
    const listSignal = request.mock.lastCall?.[1]?.signal;

    request.mockResolvedValueOnce(countOf(1));
    await firstValueFrom(service.countExpenses(DECEMBER));

    expect(listSignal?.aborted).toBe(false);

    answerList(pageOf([SPENT]));

    await expect(list).resolves.toHaveLength(1);
  });

  it('cancels the count in flight of the same place, and not the one of another', async () => {
    hold();
    const service = TestBed.inject(TrackerExpensesService);
    const count = (requestKey: string): AbortSignal | null | undefined => {
      service.countExpenses(DECEMBER, requestKey).subscribe({ error: () => undefined });

      return request.mock.lastCall?.[1]?.signal;
    };
    const first = count('one');

    hold();
    count('other');

    expect(first?.aborted).toBe(false);

    hold();
    count('one');

    expect(first?.aborted).toBe(true);
  });
});
