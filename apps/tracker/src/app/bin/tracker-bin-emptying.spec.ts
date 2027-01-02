import { TRACKER_URLS } from '@plastik/tracker/entities';
import { TrackerBinEmptying } from '@plastik/tracker/expenses/data-access';
import { axe } from 'vitest-axe';

import { createExpense } from '../testing/records';
import { textOf } from '../testing/text-of';
import { ALL, BinScreenDriver, closeBin, LATE, openBin } from './bin-screen-driver';

const EMPTY = 'bin.empty.action';
const CONFIRM = 'bin.empty.confirm';
const CANCEL = 'bin.empty.cancel';

describe('emptying the bin', () => {
  let screen: BinScreenDriver;

  const holdEmptying = (): PromiseWithResolvers<TrackerBinEmptying> => {
    const answer = Promise.withResolvers<TrackerBinEmptying>();

    screen.expenses.emptyBin.mockReturnValueOnce(answer.promise);

    return answer;
  };

  afterEach(() => closeBin(screen));

  it('asks first, from the button that refuses, and then deletes what was on screen', async () => {
    screen = await openBin();
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1);
    await screen.press(screen.button(EMPTY));

    expect(textOf(document.activeElement as Element)).toBe(CANCEL);
    expect(screen.expenses.emptyBin).not.toHaveBeenCalled();
    expect(await axe(screen.dialog() as Element)).toHaveNoViolations();

    // It came from another device while the question was there.
    screen.expenses.all.update(list => [
      ...list,
      createExpense('newcomer', { deletedAt: '2026-12-28' }),
    ]);
    await screen.click(CONFIRM);
    await screen.rest();

    expect(screen.expenses.emptyBin).toHaveBeenCalledExactlyOnceWith(['today', 'late', 'last']);
    expect(screen.rows()).toEqual(['newcomer']);
    expect(screen.hasText('bin.notice.deleted')).toBe(true);
  });

  it('asks about the ones that are not on their way out, and leaves that one', async () => {
    screen = await openBin(ALL, { hasRealTexts: true });

    const answer = screen.holdUpdate();

    screen.row('late').click();
    await screen.press(screen.button('Buida-la'));
    expect(textOf(screen.dialog() as Element)).toContain("S'esborraran 2 despeses per sempre.");

    await screen.click('Buida la paperera');
    await screen.rest();
    expect(screen.expenses.emptyBin).toHaveBeenCalledExactlyOnceWith(['today', 'last']);

    answer.resolve(null);
    await screen.settle();
  });

  it('asks nothing when the only one is on its way out', async () => {
    screen = await openBin([LATE]);

    const answer = screen.holdUpdate();

    screen.row('late').click();
    await screen.press(screen.button(EMPTY));
    expect(screen.dialog()).toBeNull();

    answer.resolve(null);
    await screen.settle();
  });

  it.each([
    [{ deleted: 1, failed: 2 }, "2 despeses no s'han pogut esborrar i continuen a la paperera."],
    [{ deleted: 2, failed: 1 }, "Una despesa no s'ha pogut esborrar i continua a la paperera."],
    [{ deleted: 2, failed: 0 }, "S'han esborrat 2 despeses."],
    [{ deleted: 1, failed: 0 }, "S'ha esborrat una despesa."],
    [
      { deleted: 0, failed: 0 },
      "No s'ha esborrat res: aquestes despeses ja no eren a la paperera.",
    ],
  ])('says how it ended with %j, when something is still there', async (emptying, text) => {
    screen = await openBin(ALL, { hasRealTexts: true });
    screen.expenses.emptyBin.mockResolvedValueOnce(emptying);
    await screen.press(screen.button('Buida-la'));
    expect(textOf(screen.dialog() as Element)).toContain("S'esborraran 3 despeses per sempre.");

    await screen.click('Buida la paperera');
    await screen.rest();

    expect(screen.hasText(text)).toBe(true);
  });

  it('says nothing to another user who came meanwhile', async () => {
    screen = await openBin();

    const answer = holdEmptying();

    await screen.press(screen.button(EMPTY));
    await screen.click(CONFIRM);
    screen.session.user.set({ id: 'user2' });
    await screen.settle();
    answer.resolve({ deleted: 1, failed: 2 });
    await screen.rest();

    expect(screen.hasText('bin.notice.')).toBe(false);
  });

  it('says how it ended from another screen, and leaves the focus there', async () => {
    screen = await openBin();

    const answer = holdEmptying();

    await screen.press(screen.button(EMPTY));
    await screen.click(CONFIRM);
    await screen.router.navigateByUrl(TRACKER_URLS.more);
    await screen.settle();
    answer.resolve({ deleted: 1, failed: 2 });
    await screen.rest();

    expect(screen.hasText('bin.notice.emptyFailed')).toBe(true);
    expect(document.activeElement).toBe(screen.main);
  });

  it('says that it is empty, and the focus goes to the screen', async () => {
    screen = await openBin();
    await screen.press(screen.button(EMPTY));
    await screen.click(CONFIRM);
    await screen.rest();

    expect(screen.hasText('bin.notice.emptied')).toBe(true);
    expect(screen.hasText('bin.none.title')).toBe(true);
    expect(document.activeElement).toBe(screen.main);
  });

  it('says how many it could not delete, and they stay', async () => {
    screen = await openBin();
    screen.expenses.emptyBin.mockResolvedValueOnce({ deleted: 0, failed: 3 });
    await screen.press(screen.button(EMPTY));
    await screen.click(CONFIRM);
    await screen.rest();

    expect(screen.hasText('bin.notice.emptyFailed')).toBe(true);
    expect(screen.rows()).toHaveLength(3);
    expect(textOf(document.activeElement as Element)).toBe(EMPTY);
  });

  it.each([
    ['the button that refuses', () => screen.click(CANCEL)],
    ['the back button', async () => window.history.back()],
  ])('deletes nothing with %s', async (_, refuse) => {
    screen = await openBin();
    await screen.press(screen.button(EMPTY));
    await refuse();
    await screen.rest();

    expect(screen.dialog()).toBeNull();
    expect(screen.expenses.emptyBin).not.toHaveBeenCalled();
    expect(screen.router.url).toBe(TRACKER_URLS.bin);
    // Its entry is gone: going back leaves the screen.
    expect(window.history.state?.trackerSheet).toBeUndefined();
    expect(textOf(document.activeElement as Element)).toBe(EMPTY);
  });

  it.each([
    ['the user changes', async () => screen.session.user.set({ id: 'user2' })],
    ['the screen goes', async () => void (await screen.router.navigateByUrl(TRACKER_URLS.more))],
  ])('takes the question away when %s', async (_, leave) => {
    screen = await openBin();
    await screen.press(screen.button(EMPTY));
    await leave();
    await screen.rest();

    expect(screen.dialog()).toBeNull();
    expect(screen.expenses.emptyBin).not.toHaveBeenCalled();
  });

  it('says that it is under way, and recovers nothing meanwhile', async () => {
    screen = await openBin();

    const answer = holdEmptying();

    await screen.press(screen.button(EMPTY));
    await screen.click(CONFIRM);

    expect(screen.spoken()).toBe('bin.empty.emptying');
    expect(screen.row('late').getAttribute('aria-disabled')).toBe('true');

    await screen.click(screen.row('late'));
    await screen.click(EMPTY);

    expect(screen.expenses.update).not.toHaveBeenCalled();
    expect(screen.dialog()).toBeNull();

    answer.resolve({ deleted: 0, failed: 3 });
    await screen.rest();
    expect(screen.row('late').getAttribute('aria-disabled')).not.toBe('true');
  });
});
