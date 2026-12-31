import { APP_BASE_HREF } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationStart, provideRouter, Router, withRouterConfig } from '@angular/router';

import { ExpenseSheetDriver, prepareSheet } from './expense-sheet-driver';

const CLOSE = 'common.close';

@Component({
  selector: 'tracker-test-screen',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestScreenComponent {}

describe('the back button with the sheet of an expense', () => {
  let screen: ExpenseSheetDriver;
  let router: Router;
  let menuLink: HTMLElement;
  let menuClicks: number;
  let loads: string[];

  // Goes through the history of the browser as its buttons do, and waits for the screen.
  const go = async (steps: number): Promise<void> => {
    window.history.go(steps);
    await rest();
  };
  // The browser moves on its own time, and taking an entry out is a second move.
  const rest = async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 30));
    await screen.settle();
  };
  const open = async (): Promise<void> => {
    void screen.editor.add();
    await rest();
  };
  const clickAt = (target: Element, clientX: number, detail = 1): void => {
    target.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY: 200, detail })
    );
  };
  const backdrop = (): Element => document.querySelector('.cdk-overlay-backdrop') as Element;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_BASE_HREF, useValue: '/' },
        provideRouter(
          ['expenses', 'tags', 'settings'].map(path => ({ path, component: TestScreenComponent })),
          withRouterConfig({ onSameUrlNavigation: 'reload' })
        ),
      ],
    });
    screen = prepareSheet();
    router = TestBed.inject(Router);
    router.initialNavigation();
    await router.navigateByUrl('/expenses');
    await router.navigateByUrl('/tags');
    await router.navigateByUrl('/settings');

    loads = [];
    router.events.subscribe(event => {
      if (event instanceof NavigationStart) loads.push(event.url);
    });

    menuClicks = 0;
    menuLink = document.createElement('a');
    menuLink.addEventListener('click', () => menuClicks++);
    document.body.append(menuLink);
  });

  afterEach(async () => {
    screen.editor.close();
    await rest();
    menuLink.remove();
  });

  it('closes the sheet and stays in the section, however many times it is opened', async () => {
    for (let time = 0; time < 3; time++) {
      await open();

      expect(screen.sheet()).not.toBeNull();

      await go(-1);

      expect(screen.sheet()).toBeNull();
    }

    expect(router.url).toBe('/settings');
    expect(window.location.pathname).toBe('/settings');
    expect(loads).toEqual([]);
  });

  it('goes to the section before with a single press, once the sheet was closed with its cross', async () => {
    await open();
    await screen.click(CLOSE);
    await rest();

    expect(loads).toEqual([]);

    await go(-1);

    expect(router.url).toBe('/tags');
    expect(loads).toEqual(['/tags']);
  });

  it('does nothing with the forward button after the sheet has closed', async () => {
    await open();
    await go(-1);
    await go(1);

    expect(screen.sheet()).toBeNull();
    expect(loads).toEqual([]);

    await go(-1);

    expect(router.url).toBe('/tags');
  });

  it('lets the browser go several steps back, and closes the sheet', async () => {
    await open();
    await go(-2);

    expect(screen.sheet()).toBeNull();
    expect(router.url).toBe('/tags');
  });

  it('does not take the application back from where it goes when the session ends', async () => {
    const back = vi.spyOn(window.history, 'back');

    await open();
    screen.session.user.set(null);
    TestBed.tick();
    await router.navigateByUrl('/expenses');
    await rest();

    // Going back at the same time as the router moves, either of the two may win.
    expect(back).not.toHaveBeenCalled();

    back.mockRestore();

    expect(screen.sheet()).toBeNull();
    expect(router.url).toBe('/expenses');
    expect(window.location.pathname).toBe('/expenses');
  });

  it('does not press what is under with the second click of a double click outside', async () => {
    await open();
    clickAt(backdrop(), 100);
    await screen.settle();

    expect(screen.sheet()).toBeNull();

    clickAt(menuLink, 103);

    expect(menuClicks).toBe(0);

    clickAt(menuLink, 160);

    expect(menuClicks).toBe(1);

    // With the keyboard.
    clickAt(menuLink, 100, 0);

    expect(menuClicks).toBe(2);
  });

  it('presses what is under again when the time of a double click is over', async () => {
    await open();
    clickAt(backdrop(), 100);
    await new Promise(resolve => setTimeout(resolve, 520));
    clickAt(menuLink, 100);

    expect(menuClicks).toBe(1);
  });
});
