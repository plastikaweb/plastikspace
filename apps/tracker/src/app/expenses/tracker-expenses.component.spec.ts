import { TRACKER_URLS } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import {
  createExpense,
  ExpensesScreenDriver,
  openExpensesScreen,
  textOf,
} from './expenses-screen-driver';

const PREVIOUS = 'expenses.list.previous';
const NEXT = 'expenses.list.next';
const RETRY = 'error.load.retry';

const LUNCH = createExpense('lunch', { date: '2026-12-28', amountCents: 1250 });
const BREAD = createExpense('bread', { date: '2026-12-28', amountCents: 250 });
const RENT = createExpense('rent', { date: '2026-12-01', amountCents: 60_000, tags: ['casa'] });
const GIFT = createExpense('gift', { date: '2026-12-30', amountCents: 2000 });
const TRIP = createExpense('trip', { date: '2026-12-31', amountCents: 9000 });
const OLD = createExpense('old', { date: '2026-11-05', amountCents: 700 });
const ALL = [TRIP, GIFT, LUNCH, BREAD, RENT, OLD];

describe('the screen of the expenses', () => {
  const title = ({ main }: ExpensesScreenDriver): string =>
    textOf(main.querySelector('h2') as Element);
  const fold = ({ main }: ExpensesScreenDriver): HTMLButtonElement =>
    main.querySelector('[aria-controls="tracker-planned"]') as HTMLButtonElement;
  const spoken = ({ main }: ExpensesScreenDriver): string =>
    textOf(main.querySelector('[role="status"]') as Element);

  describe('the month', () => {
    it('is the one of today, and the arrows take its place in the history', async () => {
      const screen = await openExpensesScreen({ expenses: ALL });
      const navigate = vi.spyOn(screen.router, 'navigate');

      expect(title(screen)).toBe('Desembre de 2026');
      expect(spoken(screen)).toBe('');

      await screen.click(PREVIOUS);

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?mes=2026-11`);
      expect(title(screen)).toBe('Novembre de 2026');
      expect(screen.rows()).toEqual(['old']);
      expect(spoken(screen)).toBe('expenses.list.loaded');
      expect(navigate.mock.lastCall?.[1]?.replaceUrl).toBe(true);

      await screen.click(NEXT);

      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(screen.expenses.load.mock.lastCall?.[0]).toMatchObject({
        from: '2026-12-01',
        to: '2026-12-31',
      });
    });

    it('goes over the end of the year', async () => {
      const screen = await openExpensesScreen({ expenses: ALL });

      await screen.click(NEXT);

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?mes=2027-01`);
      expect(screen.hasText('expenses.empty.bodyFuture')).toBe(true);
    });
  });

  describe('the list', () => {
    it('has what was spent by day, the latest first, and its total', async () => {
      const screen = await openExpensesScreen({ expenses: [LUNCH, BREAD, RENT] });

      expect(screen.rows()).toEqual(['lunch', 'bread', 'rent']);
      expect(textOf(screen.main.querySelector('.deck') as Element)).toContain('615,00');
      expect([...screen.main.querySelectorAll('tracker-expense-days h3')].map(textOf)).toEqual([
        expect.stringMatching(/^expenses\.day\.today 28 des\. 15,00\s€$/),
        'Dimarts 1 des.',
      ]);
      expect(fold(screen)).toBeNull();
    });

    it('says which day was yesterday', async () => {
      const screen = await openExpensesScreen({
        expenses: [LUNCH, createExpense('dinner', { date: '2026-12-27' })],
      });

      expect([...screen.main.querySelectorAll('tracker-expense-days h3')].map(textOf)).toEqual([
        expect.stringContaining('expenses.day.today'),
        expect.stringContaining('expenses.day.yesterday'),
      ]);
    });

    it('has the planned ones apart and folded, the next one first, out of the total', async () => {
      const screen = await openExpensesScreen({ expenses: ALL });
      const block = screen.main.querySelector('#tracker-planned') as HTMLElement;

      expect(screen.rows()).toEqual(['gift', 'trip', 'lunch', 'bread', 'rent']);
      expect(textOf(screen.main.querySelector('.deck') as Element)).toContain('615,00');
      expect(textOf(fold(screen))).toContain('110,00');
      expect(fold(screen).getAttribute('aria-expanded')).toBe('false');
      expect(block.hasAttribute('inert')).toBe(true);

      await screen.click(fold(screen));

      expect(fold(screen).getAttribute('aria-expanded')).toBe('true');
      expect(block.hasAttribute('inert')).toBe(false);
    });

    it('has the planned ones open when nothing was spent', async () => {
      const screen = await openExpensesScreen({ expenses: [TRIP, GIFT] });

      expect(fold(screen).getAttribute('aria-expanded')).toBe('true');
    });

    it('moves an expense to the spent ones when its day comes', async () => {
      const screen = await openExpensesScreen({ expenses: [GIFT, LUNCH] });

      screen.expenses.today.set('2026-12-30');
      await screen.settle();

      expect(fold(screen)).toBeNull();
      expect(screen.rows()).toEqual(['gift', 'lunch']);
    });
  });

  describe('without a list', () => {
    it('shows its shape while it loads, and says so', async () => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        before: ({ expenses }) => (expenses.answer.next = 'loading'),
      });

      expect(screen.rows()).toEqual([]);
      expect(spoken(screen)).toBe('expenses.list.loading');
      expect(await axe(screen.main)).toHaveNoViolations();
    });

    it('waits for the tags, which name the expenses with no concept', async () => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        tags: [],
        before: ({ tags }) => tags.status.set('loading'),
      });

      expect(screen.rows()).toEqual([]);
      expect(screen.tags.load).not.toHaveBeenCalled();

      screen.tags.status.set('loaded');
      await screen.settle();

      expect(screen.rows()).toHaveLength(5);
    });

    it('offers to try again when it fails, and the focus stays in the screen', async () => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        before: ({ expenses, tags }) => {
          expenses.answer.next = 'error';
          tags.status.set('error');
        },
      });

      expect(textOf(screen.main.querySelector('[role="alert"] h3') as Element)).toBe(
        'expenses.error.title'
      );
      expect(await axe(screen.main)).toHaveNoViolations();

      screen.expenses.answer.next = 'loaded';
      screen.tags.load.mockClear();
      await screen.click(RETRY);

      expect(document.activeElement).toBe(screen.main);
      expect(screen.tags.load).toHaveBeenCalledOnce();
      expect(screen.rows()).toHaveLength(5);
    });

    it('offers to try again when only the tags fail', async () => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        tags: [],
        before: ({ tags }) => tags.status.set('error'),
      });

      expect(textOf(screen.main.querySelector('[role="alert"]') as Element)).toContain(
        'expenses.error.title'
      );
      expect(screen.rows()).toEqual([]);

      screen.tags.load.mockClear();
      screen.tags.load.mockImplementation(async () => screen.tags.status.set('loaded'));
      await screen.click(RETRY);

      expect(screen.tags.load).toHaveBeenCalledOnce();
      expect(screen.rows()).toHaveLength(5);
    });

    it('keeps the old list when reading it again fails, and says that it is old until it is read', async () => {
      const screen = await openExpensesScreen({ expenses: ALL });

      screen.expenses.answer.next = 'error';
      await screen.expenses.reload();
      await screen.settle();

      expect(screen.hasText('expenses.error.stale')).toBe(true);
      expect(screen.rows()).toHaveLength(5);

      screen.expenses.answer.next = 'loaded';
      await screen.click(RETRY);

      expect(screen.hasText('expenses.error.stale')).toBe(false);
      expect(screen.rows()).toHaveLength(5);
    });

    it.each([
      ['has no expense at all', [], 'expenses.none.title'],
      ['has none this month', [OLD], 'expenses.empty.title'],
    ])('offers to add one to whoever %s', async (_, expenses, text) => {
      const screen = await openExpensesScreen({ expenses });

      expect(textOf(screen.main.querySelector('tracker-state-block h3') as Element)).toBe(text);
      expect(await axe(screen.main)).toHaveNoViolations();

      await screen.click('expenses.add.label');

      expect(screen.loader.add).toHaveBeenCalledOnce();
    });
  });

  it('has no accessibility violations', async () => {
    const screen = await openExpensesScreen({ expenses: ALL });

    await screen.click(fold(screen));

    expect(await axe(screen.main)).toHaveNoViolations();
  });
});
