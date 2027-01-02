import { TRACKER_URLS } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { createExpense } from '../testing/records';
import { ExpensesScreenDriver, openExpensesScreen } from './expenses-screen-driver';
import { textOf } from '../testing/text-of';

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

  describe('the period', () => {
    const FOOD = 'menjar000000000';
    const HOME = 'casa00000000000';
    const choices = (): HTMLElement[] => [
      ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ];
    const chosen = (): string[] =>
      choices()
        .filter(choice => choice.getAttribute('aria-checked') === 'true')
        .map(textOf);
    const period = ({ main }: ExpensesScreenDriver): HTMLButtonElement =>
      main.querySelector('h2 button') as HTMLButtonElement;
    const choose = async (screen: ExpensesScreenDriver, name: string): Promise<void> => {
      await screen.click(period(screen));
      await screen.click(choices().find(choice => textOf(choice) === name) as HTMLElement);
    };

    it('is the month of today, and the arrows take its place in the history', async () => {
      const screen = await openExpensesScreen({ expenses: ALL, hasRealTexts: true });
      const navigate = vi.spyOn(screen.router, 'navigate');

      expect(title(screen)).toBe('Període: Desembre de 2026');
      expect(spoken(screen)).toBe('');

      await screen.click('Període anterior');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11`);
      expect(title(screen)).toBe('Període: Novembre de 2026');
      expect(screen.rows()).toEqual(['old']);
      expect(spoken(screen)).toBe('Novembre de 2026: 1 despesa.');
      expect(navigate.mock.lastCall?.[1]?.replaceUrl).toBe(true);

      await screen.click('Període següent');

      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(screen.expenses.load.mock.lastCall?.[0]).toMatchObject({
        from: '2026-12-01',
        to: '2026-12-31',
      });
    });

    it('goes over the end of the year', async () => {
      const screen = await openExpensesScreen({ expenses: ALL });

      await screen.click(NEXT);

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2027-01`);
      expect(screen.hasText('expenses.empty.bodyFuture')).toBe(true);
    });

    it('is chosen from a menu, which marks the one there is and gives the focus back', async () => {
      const screen = await openExpensesScreen({ expenses: ALL, hasRealTexts: true });

      await screen.click(period(screen));

      expect(choices().map(textOf)).toEqual([
        'Aquest mes',
        'Mes passat',
        'Últims 12 mesos',
        'Aquest any',
      ]);
      expect(chosen()).toEqual(['Aquest mes']);

      await screen.click(choices()[2]);

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?period=last-12-months`);
      expect(title(screen)).toBe('Període: Últims 12 mesos');
      expect(spoken(screen)).toBe('Últims 12 mesos: 4 despeses.');
      expect(document.activeElement).toBe(period(screen));

      await choose(screen, 'Mes passat');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11`);

      await choose(screen, 'Aquest any');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?year=2026`);
      expect(title(screen)).toBe('Període: Any 2026');
    });

    it('does nothing when the one there is is chosen again', async () => {
      const screen = await openExpensesScreen({ expenses: ALL, hasRealTexts: true });
      const navigate = vi.spyOn(screen.router, 'navigate');

      await choose(screen, 'Aquest mes');

      expect(navigate).not.toHaveBeenCalled();
      expect(spoken(screen)).toBe('');
    });

    it('comes back to the last 12 months from the ones before', async () => {
      const url = `${TRACKER_URLS.expenses}?period=last-12-months`;
      const screen = await openExpensesScreen({ expenses: ALL, url });

      await screen.click(PREVIOUS);

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?from=2024-12-29&to=2025-12-28`);

      await screen.click(NEXT);

      expect(screen.router.url).toBe(url);
    });

    it.each(['period=all', 'from=2026-12-03', 'to=2026-12-03'])(
      'has none before or after with %s',
      async query => {
        const screen = await openExpensesScreen({
          expenses: ALL,
          url: `${TRACKER_URLS.expenses}?${query}`,
        });

        expect(screen.button(PREVIOUS).disabled).toBe(true);
        expect(screen.button(NEXT).disabled).toBe(true);
      }
    );

    it.each([
      ['from=2026-12-01', "Període: Des de l'1 des. 2026"],
      ['from=2026-12-03', 'Període: Des del 3 des. 2026'],
      ['to=2026-12-11', "Període: Fins a l'11 des. 2026"],
      ['to=2026-12-03', 'Període: Fins al 3 des. 2026'],
    ])('says its only end with the article that it takes, with %s', async (query, text) => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        hasRealTexts: true,
        url: `${TRACKER_URLS.expenses}?${query}`,
      });

      expect(title(screen)).toBe(text);
    });

    it('keeps the filters of the address when it changes', async () => {
      const filters = `tags=${FOOD},${HOME}&tagsMode=all&min=1000&max=5000`;
      const screen = await openExpensesScreen({
        expenses: [
          createExpense('both', { date: '2026-11-05', tags: [FOOD, HOME] }),
          createExpense('one', { date: '2026-11-05', tags: [FOOD] }),
          createExpense('cheap', { date: '2026-11-05', tags: [FOOD, HOME], amountCents: 100 }),
        ],
        tags: [],
        hasRealTexts: true,
        url: `${TRACKER_URLS.expenses}?${filters}&other=1`,
      });

      await screen.click('Període anterior');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11&${filters}`);
      expect(screen.rows()).toEqual(['both']);

      await choose(screen, 'Aquest any');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?year=2026&${filters}`);
      expect(screen.rows()).toEqual(['both']);
    });

    it('is not read again when the day changes and its days do not', async () => {
      const screen = await openExpensesScreen({ expenses: [GIFT, LUNCH] });

      await screen.click(fold(screen));
      screen.expenses.load.mockClear();
      screen.expenses.today.set('2026-12-29');
      await screen.settle();

      expect(screen.expenses.load).not.toHaveBeenCalled();
      expect(fold(screen).getAttribute('aria-expanded')).toBe('true');
    });

    it('is read again when the day changes and its days do too', async () => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        url: `${TRACKER_URLS.expenses}?period=last-12-months`,
      });

      screen.expenses.load.mockClear();
      screen.expenses.today.set('2026-12-29');
      await screen.settle();

      expect(screen.expenses.load.mock.lastCall?.[0]).toMatchObject({
        from: '2025-12-30',
        to: '2026-12-29',
      });
    });

    it('has a heading for each month when it has several', async () => {
      const screen = await openExpensesScreen({
        expenses: [
          createExpense('next', { date: '2027-01-02' }),
          ...ALL,
          createExpense('before', { date: '2025-12-31', amountCents: 300 }),
        ],
        url: `${TRACKER_URLS.expenses}?period=all`,
      });
      const headings = (selector: string): string[] =>
        [...screen.main.querySelectorAll(selector)].map(textOf);

      expect(headings('h3').slice(2)).toEqual([
        expect.stringMatching(/^Desembre de 2026 615,00\s€$/),
        expect.stringMatching(/^Novembre de 2026 7,00\s€$/),
        expect.stringMatching(/^Desembre de 2025 3,00\s€$/),
      ]);
      // The planned ones have no heading of their month, so a day of another year says which one.
      expect(headings('#tracker-planned h4')).toEqual([
        'Dimecres 30 des.',
        'Dijous 31 des.',
        'Dissabte 2 gen. 2027',
      ]);
      expect(headings('tracker-expense-days h4').at(-1)).toBe('Dimecres 31 des.');
      expect(await axe(screen.main)).toHaveNoViolations();
    });
  });

  describe('the average', () => {
    const meta = ({ main }: ExpensesScreenDriver): string =>
      textOf(main.querySelector('tracker-expenses-total p') as Element);

    it.each([
      // 615 € in 28 days, and the planned ones do not count.
      ['', /^3 despeses · , 21,96\s€ al dia de mitjana$/],
      // December is not over: 7 € in 11 months.
      ['?year=2026', /^4 despeses · , 0,64\s€ al mes de mitjana, en 11 mesos complets$/],
      ['?from=2026-11-01', /^4 despeses · , 7,00\s€ al mes de mitjana, en 1 mes complet$/],
      ['?month=2026-10', /^Cap despesa$/],
      ['?from=2026-12-29', /^2 previstes$/],
    ])('with %s', async (query, text) => {
      const screen = await openExpensesScreen({
        expenses: ALL,
        hasRealTexts: true,
        url: `${TRACKER_URLS.expenses}${query}`,
      });

      expect(meta(screen)).toMatch(text);
    });
  });

  describe('the list', () => {
    it('has what was spent by day, the latest first, and its total', async () => {
      const screen = await openExpensesScreen({ expenses: [LUNCH, BREAD, RENT] });

      expect(screen.rows()).toEqual(['lunch', 'bread', 'rent']);
      expect(textOf(screen.main.querySelector('tracker-expenses-total') as Element)).toContain(
        '615,00'
      );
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
      expect(textOf(screen.main.querySelector('tracker-expenses-total') as Element)).toContain(
        '615,00'
      );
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
      ['has no expense at all', [], 'expenses.none'],
      ['has none this month', [OLD], 'expenses.empty'],
    ])('offers to add one to whoever %s', async (_, expenses, texts) => {
      const screen = await openExpensesScreen({ expenses });
      const block = screen.main.querySelector('tracker-state-block') as Element;

      expect(textOf(block.querySelector('h3') as Element)).toBe(`${texts}.title`);
      expect(textOf(block.querySelector('p') as Element)).toBe(`${texts}.body`);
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
