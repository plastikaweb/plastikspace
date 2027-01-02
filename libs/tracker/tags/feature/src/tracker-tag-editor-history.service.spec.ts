import { TestBed } from '@angular/core/testing';
import { NavigationStart, Router } from '@angular/router';
import { TrackerTagRemoval, TrackerTagUpdate } from '@plastik/tracker/tags/data-access';

import {
  createTag,
  createTagsScreenStore,
  openTagsScreen,
  TagsScreenDriver,
  TagsStoreStub,
} from './tags-screen-driver';

const SHEET = 'tracker-tag-sheet';
const NOTICE = 'mat-snack-bar-container';

describe('the back button with the sheet of a tag', () => {
  let store: TagsStoreStub;
  let screen: TagsScreenDriver;
  let router: Router;
  let loads: string[];

  // The browser moves on its own time, and taking an entry out is a second move.
  const rest = async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 30));
    await screen.settle();
  };
  const go = async (steps: number): Promise<void> => {
    window.history.go(steps);
    await rest();
  };

  beforeEach(async () => {
    store = createTagsScreenStore([createTag('aigua'), createTag('telèfon')], { aigua: 11 });
    screen = await openTagsScreen(store);
    router = TestBed.inject(Router);
    // As the application does when it starts: the router then hears the buttons of the browser.
    router.setUpLocationChangeListener();
    // The screen, with another one before it.
    await screen.leave();
    await router.navigateByUrl('/');
    await screen.settle();

    loads = [];
    router.events.subscribe(event => {
      if (event instanceof NavigationStart) loads.push(event.url);
    });
  });

  it('closes the sheet and goes back to its row, however many times it is opened', async () => {
    for (let time = 0; time < 3; time++) {
      await screen.open('aigua');
      await go(-1);

      expect(screen.find(SHEET)).toBeNull();
      expect(document.activeElement).toBe(screen.row('aigua'));
    }

    expect(router.url).toBe('/');
    expect(loads).toEqual([]);
  });

  it('goes to the screen before with a single press, once the sheet was closed with its cross', async () => {
    await screen.open('aigua');
    await screen.click(screen.button('common.close'));
    await rest();

    expect(loads).toEqual([]);

    await go(-1);

    expect(router.url).toBe('/other');
  });

  it('does not take the application back from where it goes when the session ends', async () => {
    const back = vi.spyOn(window.history, 'back');

    await screen.open('aigua');
    await screen.leave();
    await rest();

    expect(back).not.toHaveBeenCalled();

    back.mockRestore();

    expect(screen.find(SHEET)).toBeNull();
    expect(router.url).toBe('/other');
  });

  it('says what a write did when it ends after going back, and undoes it', async () => {
    let answer: (result: TrackerTagUpdate) => void = () => undefined;

    store.update.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));

    await screen.open('aigua');
    await screen.click(screen.button('tags.edit.archive'));
    await go(-1);

    expect(screen.find(SHEET)).toBeNull();
    expect(document.activeElement).toBe(screen.row('aigua'));
    expect(screen.find(NOTICE)).toBeNull();

    answer('saved');
    await screen.settle();

    expect(screen.text(NOTICE)).toContain('tags.notice.archived');

    await screen.click(screen.button('common.undo.action'));

    expect(store.update).toHaveBeenLastCalledWith('aigua', { archived: false });
  });

  it.each<TrackerTagUpdate>(['failed', 'taken'])(
    'says that it was not saved when that write ends as %s',
    async result => {
      let answer: (result: TrackerTagUpdate) => void = () => undefined;

      store.update.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));

      await screen.open('aigua');
      await screen.click(screen.button('tags.edit.archive'));
      await go(-1);
      answer(result);
      await screen.settle();

      expect(screen.text(NOTICE)).toContain('tags.edit.error.failed');
    }
  );

  it('says that it was not deleted when that is what ends after going back', async () => {
    let answer: (result: TrackerTagRemoval) => void = () => undefined;

    store.remove.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));

    await screen.open('telèfon');
    await screen.click(screen.button('tags.edit.remove'));
    await go(-1);
    answer('failed');
    await screen.settle();

    expect(screen.text(NOTICE)).toContain('tags.edit.error.removeFailed');
  });

  it('does not say again, once closed, an error that the sheet had shown', async () => {
    store.update.mockResolvedValueOnce('failed');

    await screen.open('aigua');
    await screen.click(screen.button('tags.edit.archive'));

    expect(screen.text(SHEET)).toContain('tags.edit.error.failed');

    await go(-1);

    expect(screen.find(NOTICE)).toBeNull();
  });

  it('does not press what is under with the second click of a double click outside', async () => {
    const clickAt = (target: Element, clientX: number): boolean =>
      target.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, clientX, detail: 1 })
      );

    await screen.open('aigua');
    clickAt(screen.find('.cdk-overlay-backdrop') as HTMLElement, 100);
    await screen.settle();

    expect(screen.find(SHEET)).toBeNull();

    clickAt(screen.row('telèfon'), 103);
    await screen.settle();

    expect(screen.find(SHEET)).toBeNull();

    clickAt(screen.row('telèfon'), 160);
    await screen.settle();

    expect(screen.find(SHEET)).not.toBeNull();
  });
});
