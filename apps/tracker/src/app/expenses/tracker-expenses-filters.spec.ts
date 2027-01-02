import { TRACKER_URLS } from '@plastik/tracker/entities';
import { of, throwError } from 'rxjs';
import { axe } from 'vitest-axe';

import { nameOf } from '../testing/name-of';
import { createExpense, createTag } from '../testing/records';
import { leaveField, pressEnterIn, textField, writeIn } from '../testing/text-fields';
import { textOf } from '../testing/text-of';
import {
  ExpensesScreenDriver,
  ExpensesScreenOptions,
  openExpensesScreen,
} from './expenses-screen-driver';

const FOOD = 'menjar000000000';
const HOME = 'casa00000000000';
const EATING_OUT = 'restaurants0000';
const DELETED = 'esborrada000000';
const TAGS = [
  createTag('menjar', { id: FOOD }),
  createTag('casa', { id: HOME }),
  createTag('restaurants', { id: EATING_OUT }),
];

const LUNCH = createExpense('lunch', { amountCents: 1250, tags: [FOOD] });
const DINNER = createExpense('dinner', { amountCents: 4000, tags: [FOOD, EATING_OUT] });
const RENT = createExpense('rent', { date: '2026-12-01', amountCents: 60_000, tags: [HOME] });
const OLD = createExpense('old', { date: '2026-11-05', amountCents: 700, tags: [FOOD] });

/** «A partir de 10,00 €», with the space that does not break the line. */
const FROM_10 = 'Treu el filtre A partir de 10,00\u00a0€';
/** The first time, the file of the filters is compiled. */
const SLOW = 30_000;

describe('the filters of the expenses', () => {
  /** What the panel plays as it leaves, which jsdom does not have. */
  let animations: Pick<Animation, 'finished'>[];

  beforeEach(() => {
    animations = [];
    Element.prototype.getAnimations = () => animations as Animation[];
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
  });

  const open = (options: ExpensesScreenOptions = {}): Promise<ExpensesScreenDriver> =>
    openExpensesScreen({
      expenses: [LUNCH, DINNER, RENT, OLD],
      tags: TAGS,
      hasRealTexts: true,
      ...options,
    });
  const openWith = (query: string, options: ExpensesScreenOptions = {}) =>
    open({ url: `${TRACKER_URLS.expenses}?${query}`, ...options });

  const filtersButton = ({ main }: ExpensesScreenDriver): HTMLButtonElement =>
    main.querySelector('tracker-expenses-header > button:last-of-type') as HTMLButtonElement;
  const sheet = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('tracker-expense-filter-sheet');
  const panel = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('tracker-expense-filter-panel');
  const total = ({ main }: ExpensesScreenDriver): string =>
    textOf(main.querySelector('tracker-expenses-total') as Element);
  const focusedName = (): string => nameOf(document.activeElement as Element);
  // Asks the menu of the period for other dates.
  const askDates = async (screen: ExpensesScreenDriver): Promise<void> => {
    await screen.click(screen.main.querySelector('h2 button') as HTMLElement);
    await screen.click(
      [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(choice =>
        textOf(choice).startsWith('Tria les dates…')
      ) as HTMLElement
    );
  };
  const openFilters = async (screen: ExpensesScreenDriver): Promise<void> => {
    filtersButton(screen).focus();
    filtersButton(screen).click();
    await vi.waitFor(() => expect(sheet() ?? panel()).not.toBeNull(), { timeout: SLOW });
    await screen.settle();
  };
  const addTag = async (
    screen: ExpensesScreenDriver,
    label: string,
    name: string
  ): Promise<void> => {
    writeIn(label, name);
    await screen.settle();
    pressEnterIn(label);
    await screen.settle();
  };
  const type = async (screen: ExpensesScreenDriver, label: string, text: string) => {
    writeIn(label, text);
    await screen.settle();
    leaveField(label);
    await screen.settle();
  };

  describe('of the address', () => {
    it('leave the expenses that pass them, and say so over their total', async () => {
      const screen = await openWith(`tags=${FOOD}&withoutTags=${EATING_OUT}`);

      expect(screen.rows()).toEqual(['lunch']);
      expect(total(screen)).toContain('Menjar sense restaurants');
      expect(total(screen)).toContain('1 despesa');
      expect(nameOf(filtersButton(screen))).toBe('Filtres, 2 actius');
      expect((await axe(screen.main)).violations).toEqual([]);
    });

    it('stay when the period changes', async () => {
      const screen = await openWith(`tags=${FOOD}`);

      await screen.click('Període anterior');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11&tags=${FOOD}`);
      expect(screen.rows()).toEqual(['old']);
    });

    it('can have a tag that was deleted, and it can be taken out', async () => {
      const screen = await openWith(`tags=${DELETED}`);

      expect(screen.rows()).toEqual([]);

      await screen.click('Treu el filtre Etiqueta esborrada');

      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(screen.rows()).toEqual(['lunch', 'dinner', 'rent']);
    });
  });

  describe('over the list', () => {
    it('go one by one, and the focus stays near while the list is on its way', async () => {
      const screen = await openWith(`tags=${FOOD},${HOME}&min=1000`);

      screen.expenses.answer.next = 'loading';
      screen.button('Treu el filtre casa').focus();
      await screen.click('Treu el filtre casa');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?tags=${FOOD}&min=1000`);
      expect(focusedName()).toBe(FROM_10);

      await screen.click(FROM_10);

      expect(focusedName()).toBe('Treu el filtre menjar');

      await screen.click('Treu el filtre menjar');

      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(document.activeElement).toBe(filtersButton(screen));
    });

    it('can be a tag that the expenses must not have', async () => {
      const screen = await openWith(`tags=${FOOD}&withoutTags=${EATING_OUT}`);

      await screen.click('Treu el filtre sense restaurants');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?tags=${FOOD}`);
      expect(screen.rows()).toEqual(['lunch', 'dinner']);
    });

    it('go all at once, and the period stays', async () => {
      const screen = await openWith(`month=2026-11&tags=${FOOD},${HOME}&tagsMode=all`);

      screen.button('Treu-los tots').focus();
      await screen.click('Treu-los tots');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11`);
      expect(document.activeElement).toBe(filtersButton(screen));
    });

    it('change between any of the tags and all of them', async () => {
      const screen = await openWith(`tags=${FOOD},${EATING_OUT}`);

      expect(screen.rows()).toEqual(['lunch', 'dinner']);

      await screen.click('Amb alguna etiqueta. Canvia-ho a totes');

      expect(screen.router.url).toContain('tagsMode=all');
      expect(screen.rows()).toEqual(['dinner']);
      expect(total(screen)).toContain('Menjar i restaurants');

      await screen.click('Amb totes les etiquetes. Canvia-ho a alguna');

      expect(screen.router.url).not.toContain('tagsMode');
      expect(screen.rows()).toEqual(['lunch', 'dinner']);
    });
  });

  describe('with no expense that passes them', () => {
    it('offer the ones of other dates', async () => {
      const screen = await openWith(`tags=${FOOD}&max=700`);

      const elsewhere = screen.main.querySelector('tracker-no-results [role="status"]');

      expect(screen.hasText('Cap despesa amb aquests filtres')).toBe(true);
      expect(elsewhere?.textContent?.trim()).toBe('');

      screen.countExpenses.mockReturnValue(of(1));
      await screen.router.navigateByUrl(`${TRACKER_URLS.expenses}?tags=${FOOD}&max=800`);
      await screen.settle();

      const query = {
        tags: [FOOD],
        tagsMode: 'any',
        withoutTags: [],
        minCents: null,
        maxCents: 800,
      };

      expect(screen.countExpenses).toHaveBeenLastCalledWith(
        { ...query, from: null, to: null },
        'expenses_count_elsewhere'
      );
      expect(screen.hasText('Cap despesa amb aquests filtres')).toBe(true);
      expect(elsewhere?.isConnected).toBe(true);
      expect(elsewhere?.textContent?.trim()).toBe(
        "Amb els mateixos filtres n'hi ha 1 en altres dates."
      );

      await screen.click('Mostra-la');

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?period=all&tags=${FOOD}&max=800`);
      expect(screen.rows()).toEqual(['old']);
      expect(document.activeElement).toBe(screen.main);
    });

    it('say nothing of other dates when those cannot be counted', async () => {
      const screen = await openWith(`tags=${FOOD}&max=700`);

      screen.countExpenses.mockReturnValue(throwError(() => new Error('offline')));
      await screen.router.navigateByUrl(`${TRACKER_URLS.expenses}?tags=${FOOD}&max=800`);
      await screen.settle();

      expect(screen.hasText('Cap despesa amb aquests filtres')).toBe(true);
      expect(screen.hasText('altres dates')).toBe(false);
    });

    it('can go, and the focus goes to their button', async () => {
      const screen = await openWith(`tags=${FOOD}&max=700`);

      await screen.click('Treu els filtres');

      expect(screen.rows()).toEqual(['lunch', 'dinner', 'rent']);
      expect(document.activeElement).toBe(filtersButton(screen));
    });
  });

  describe('on a phone', () => {
    it(
      'open in a sheet that changes the list when it is applied, and going back leaves the screen',
      async () => {
        const screen = await open();

        // The application does it as it starts. Without it the router does not hear the back button.
        screen.router.setUpLocationChangeListener();
        await screen.router.navigateByUrl(TRACKER_URLS.more);
        await screen.router.navigateByUrl(TRACKER_URLS.expenses);
        await screen.settle();
        await openFilters(screen);
        await addTag(screen, 'Amb', 'menjar');

        expect(screen.rows()).toEqual(['lunch', 'dinner', 'rent']);

        sheet()?.querySelector<HTMLButtonElement>('[type="submit"]')?.click();
        await vi.waitFor(() => expect(sheet()).toBeNull());
        await screen.settle();

        expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?tags=${FOOD}`);
        expect(screen.rows()).toEqual(['lunch', 'dinner']);
        expect(document.activeElement).toBe(filtersButton(screen));
        expect(nameOf(filtersButton(screen))).toBe('Filtres, 1 actiu');

        window.history.back();
        await vi.waitFor(() => expect(screen.router.url).toBe(TRACKER_URLS.more));
      },
      SLOW
    );

    it(
      'close with the back button and change nothing',
      async () => {
        const screen = await open();

        await openFilters(screen);
        await addTag(screen, 'Amb', 'menjar');
        window.history.back();
        await vi.waitFor(() => expect(sheet()).toBeNull());
        await screen.settle();

        expect(screen.router.url).toBe(TRACKER_URLS.expenses);
        expect(screen.rows()).toEqual(['lunch', 'dinner', 'rent']);
        expect(document.activeElement).toBe(filtersButton(screen));
      },
      SLOW
    );

    it(
      'open at their dates from the menu of the period',
      async () => {
        const screen = await open();

        await askDates(screen);
        await vi.waitFor(() => expect(sheet()).not.toBeNull(), { timeout: SLOW });
        await vi.waitFor(() => expect(document.activeElement).toBe(textField('Des de')));

        // Left open, it would give the focus back when the test has already taken the button away.
        await screen.click('Tanca els filtres');
        await vi.waitFor(() => expect(sheet()).toBeNull());
      },
      SLOW
    );
  });

  describe('on a computer', () => {
    it(
      'change the list as they change, and two quick changes both count',
      async () => {
        const screen = await openWith('period=last-12-months', { isWide: true });

        await openFilters(screen);

        expect(sheet()).toBeNull();
        expect(filtersButton(screen).getAttribute('aria-expanded')).toBe('true');

        writeIn('Amb', 'menjar');
        await screen.settle();
        pressEnterIn('Amb');
        writeIn('Mínim', '10');
        leaveField('Mínim');
        await screen.settle();

        expect(screen.router.url).toBe(
          `${TRACKER_URLS.expenses}?period=last-12-months&tags=${FOOD}&min=1000`
        );
        expect(screen.rows()).toEqual(['lunch', 'dinner']);
        expect(panel()).not.toBeNull();
      },
      SLOW
    );

    it(
      'keep the list while an amount cannot be read',
      async () => {
        const screen = await open({ isWide: true });

        await openFilters(screen);
        await type(screen, 'Mínim', 'abc');

        expect(screen.router.url).toBe(TRACKER_URLS.expenses);
        expect(screen.rows()).toEqual(['lunch', 'dinner', 'rent']);
      },
      SLOW
    );

    it(
      'follow the filters that are taken out over the list',
      async () => {
        const screen = await openWith('min=1000', { isWide: true });

        await openFilters(screen);

        expect(textField('Mínim').value).toBe('10,00');

        await screen.click(FROM_10);

        expect(textField('Mínim').value).toBe('');
      },
      SLOW
    );

    it(
      'stay open when the menu of the period asks for their dates',
      async () => {
        const screen = await open({ isWide: true });

        await openFilters(screen);

        const opened = panel();

        await askDates(screen);
        await vi.waitFor(() => expect(document.activeElement).toBe(textField('Des de')));

        expect(panel()).toBe(opened);
      },
      SLOW
    );

    it(
      'close with Escape and with their button, and the focus goes to it',
      async () => {
        const screen = await open({ isWide: true });

        await openFilters(screen);
        textField('Mínim').focus();
        textField('Mínim').dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
        );
        await screen.settle();

        expect(panel()).toBeNull();
        expect(document.activeElement).toBe(filtersButton(screen));
        expect(filtersButton(screen).getAttribute('aria-expanded')).toBe('false');

        await openFilters(screen);
        await screen.click(filtersButton(screen));

        expect(panel()).toBeNull();
      },
      SLOW
    );

    it(
      'stay until their way out ends, with the focus already on their button',
      async () => {
        const screen = await open({ isWide: true });
        const { promise, resolve } = Promise.withResolvers<Animation>();

        await openFilters(screen);
        animations = [{ finished: promise }];
        textField('Mínim').focus();
        await screen.click(filtersButton(screen));

        expect(panel()?.classList).toContain('leaving');
        expect(document.activeElement).toBe(filtersButton(screen));
        expect(filtersButton(screen).getAttribute('aria-expanded')).toBe('false');

        resolve({} as Animation);
        await screen.settle();

        expect(panel()).toBeNull();
      },
      SLOW
    );

    it(
      'close when the window gets too narrow for them',
      async () => {
        const screen = await open({ isWide: true });

        await openFilters(screen);
        await screen.setWide(false);

        expect(panel()).toBeNull();
        expect(filtersButton(screen).getAttribute('aria-haspopup')).toBe('dialog');
      },
      SLOW
    );
  });
});
