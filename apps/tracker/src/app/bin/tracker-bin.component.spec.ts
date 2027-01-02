import { TRACKER_URLS } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { createExpense, createTag } from '../testing/records';
import { textOf } from '../testing/text-of';
import { ALL, BinScreenDriver, closeBin, LATE, openBin } from './bin-screen-driver';

const RETRY = 'error.load.retry';
const SHOW = 'bin.show';
const EMPTY = 'bin.empty.action';

describe('the bin', () => {
  let screen: BinScreenDriver;

  const focused = (): string | undefined =>
    (document.activeElement as HTMLElement | null)?.dataset['expenseId'];
  const bones = (): Element | null =>
    screen.main.querySelector('[aria-hidden="true"][class*="animate-pulse"]');

  afterEach(() => closeBin(screen));

  describe('what it shows', () => {
    it('says when each expense was deleted and how long it has left', async () => {
      screen = await openBin(ALL, { hasRealTexts: true });

      const rows = [...screen.main.querySelectorAll('li')].map(textOf);

      expect(rows[0]).toContain('Eliminada el 28 de desembre Queden 30 dies');
      expect(rows[1]).toContain("Eliminada l'11 de desembre Queden 13 dies");
      expect(rows[2]).toContain("Eliminada el 28 de novembre És l'últim dia");
      expect(screen.button('Recupera: today')).toBeDefined();
      expect(await axe(screen.main)).toHaveNoViolations();
    });

    it('calls an expense with no concept by its tags', async () => {
      screen = await openBin([createExpense('nameless', { name: '', deletedAt: '2026-12-28' })]);

      expect(textOf(screen.main.querySelector('li h2') as Element)).toBe('menjar');
    });

    it('has bones while it loads, and says so', async () => {
      screen = await openBin(ALL, { before: ({ expenses }) => (expenses.answer.next = 'loading') });

      expect(bones()).not.toBeNull();
      expect(screen.spoken()).toBe('bin.loading');
      expect(screen.rows()).toEqual([]);
    });

    it('says that it is empty, with nothing to empty', async () => {
      screen = await openBin([createExpense('kept')]);

      expect(screen.hasText('bin.none.body')).toBe(true);
      expect(screen.spoken()).toBe('bin.none.title');
      expect(screen.hasText(EMPTY)).toBe(false);
      expect(await axe(screen.main)).toHaveNoViolations();
    });

    it('offers to try again when it cannot load', async () => {
      screen = await openBin(ALL, { before: ({ expenses }) => (expenses.answer.next = 'error') });

      expect(textOf(screen.main.querySelector('[role="alert"]') as Element)).toContain(
        'bin.error.title'
      );

      screen.expenses.answer.next = 'loaded';
      await screen.press(screen.button(RETRY));

      expect(screen.rows()).toEqual(['today', 'late', 'last']);
      expect(screen.spoken()).toBe('bin.loaded');
      expect(document.activeElement).toBe(screen.main);
    });

    it('reads the tags again too, when they are what failed', async () => {
      screen = await openBin(ALL, {
        tags: [],
        before: ({ tags }) => {
          tags.status.set('error');
          tags.load.mockResolvedValue(undefined);
        },
      });
      expect(screen.hasText('bin.error.title')).toBe(true);

      screen.tags.load.mockImplementation(async () => {
        screen.tags.tags.set([createTag('menjar')]);
        screen.tags.status.set('loaded');

        return undefined;
      });
      await screen.press(screen.button(RETRY));

      expect(screen.rows()).toHaveLength(3);
    });

    it('keeps what it had when it cannot read it again, and says that it is old', async () => {
      screen = await openBin();
      await screen.router.navigateByUrl(TRACKER_URLS.more);
      screen.expenses.answer.next = 'error';
      await screen.router.navigateByUrl(TRACKER_URLS.bin);
      await screen.settle();

      expect(screen.rows()).toHaveLength(3);
      expect(screen.hasText('bin.error.stale')).toBe(true);
    });

    it('reads the bin of whoever signs in next', async () => {
      screen = await openBin();
      expect(screen.expenses.loadBin).toHaveBeenCalledOnce();

      screen.session.user.set({ id: 'user1' });
      await screen.settle();
      expect(screen.expenses.loadBin).toHaveBeenCalledOnce();

      screen.session.user.set({ id: 'user2' });
      await screen.settle();
      expect(screen.expenses.loadBin).toHaveBeenCalledTimes(2);
    });
  });

  describe('recovering an expense', () => {
    it.each([
      ['the next one', 'late', 'last'],
      ['the one before, from the last one', 'last', 'late'],
    ])('takes it out, and the focus goes to %s', async (_, id, neighbor) => {
      screen = await openBin();
      await screen.press(screen.row(id));

      expect(screen.expenses.update).toHaveBeenCalledExactlyOnceWith(id, { deletedAt: '' });
      expect(screen.rows()).not.toContain(id);
      expect(screen.hasText('bin.notice.restored')).toBe(true);
      expect(focused()).toBe(neighbor);
    });

    it('takes the focus to the screen when it was the only one', async () => {
      screen = await openBin([LATE]);
      await screen.press(screen.row('late'));

      expect(screen.hasText('bin.none.title')).toBe(true);
      expect(document.activeElement).toBe(screen.main);
    });

    it('sends the change once however many times it is pressed', async () => {
      screen = await openBin();

      const button = screen.row('late');

      button.click();
      button.click();
      await screen.settle();

      expect(screen.expenses.update).toHaveBeenCalledOnce();
    });

    it('keeps the expense and the focus when it fails, and says so', async () => {
      screen = await openBin();
      screen.expenses.update.mockResolvedValueOnce(null);
      await screen.press(screen.row('late'));

      expect(screen.hasText('bin.notice.restoreFailed')).toBe(true);
      expect(screen.hasText(SHOW)).toBe(false);
      expect(focused()).toBe('late');

      await screen.press(screen.row('late'));
      expect(screen.rows()).not.toContain('late');
    });

    it('says nothing to another user who came meanwhile', async () => {
      screen = await openBin();

      const answer = screen.holdUpdate();

      screen.row('late').click();
      screen.session.user.set({ id: 'user2' });
      await screen.settle();
      answer.resolve({ ...LATE, deletedAt: '' });
      await screen.settle();

      expect(screen.hasText('bin.notice.restored')).toBe(false);
    });

    it('offers nothing once the screen has gone', async () => {
      screen = await openBin();

      const answer = screen.holdUpdate();

      screen.row('late').click();
      await screen.router.navigateByUrl(TRACKER_URLS.more);
      answer.resolve({ ...LATE, deletedAt: '' });
      await screen.settle();

      expect(screen.hasText('bin.notice.restored')).toBe(false);
    });

    it('does not say again that the bin was read', async () => {
      screen = await openBin(ALL, { before: ({ expenses }) => (expenses.answer.next = 'error') });
      screen.expenses.answer.next = 'loaded';
      await screen.press(screen.button(RETRY));
      expect(screen.spoken()).toBe('bin.loaded');

      await screen.press(screen.row('late'));
      expect(screen.spoken()).toBe('');
    });

    it('takes its notice away when the screen goes', async () => {
      screen = await openBin();
      await screen.press(screen.row('late'));
      await screen.router.navigateByUrl(TRACKER_URLS.more);
      await screen.settle();

      expect(screen.hasText('bin.notice.restored')).toBe(false);
    });
  });

  describe('showing the recovered expense', () => {
    it('opens the month where it is, with the focus on it', async () => {
      screen = await openBin();
      await screen.press(screen.row('late'));
      await screen.press(screen.button(SHOW));

      expect(screen.router.url).toBe(`${TRACKER_URLS.expenses}?month=2026-11`);
      expect(screen.rows()).toEqual(['late']);
      expect(focused()).toBe('late');
    });

    it('unfolds the planned ones when it is one of them', async () => {
      screen = await openBin([...ALL, createExpense('spent')]);
      await screen.press(screen.row('last'));
      await screen.press(screen.button(SHOW));

      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(
        screen.main
          .querySelector('[aria-controls="tracker-planned"]')
          ?.getAttribute('aria-expanded')
      ).toBe('true');
      expect(focused()).toBe('last');
    });

    it('waits for the list, and leaves the focus where somebody has put it', async () => {
      screen = await openBin();
      await screen.press(screen.row('late'));
      screen.expenses.answer.next = 'loading';
      await screen.press(screen.button(SHOW));
      expect(document.activeElement).toBe(screen.main);

      const next = screen.button('expenses.list.next');

      next.focus();
      screen.expenses.isRead.set(true);
      await screen.settle();

      expect(screen.rows()).toEqual(['late']);
      expect(document.activeElement).toBe(next);
    });
  });
});
