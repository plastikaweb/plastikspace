import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { trackKeyboardFocus } from './track-keyboard-focus';

describe('trackKeyboardFocus', () => {
  let focusOrigin$: Subject<FocusOrigin>;
  let monitor: ReturnType<typeof vi.fn>;

  const isMarked = () => document.body.classList.contains('is-keyboard-active');

  beforeEach(() => {
    focusOrigin$ = new Subject<FocusOrigin>();
    monitor = vi.fn(() => focusOrigin$.asObservable());

    TestBed.configureTestingModule({
      providers: [{ provide: FocusMonitor, useValue: { monitor } }],
    });
  });

  afterEach(() => {
    document.body.classList.remove('is-keyboard-active');
  });

  it('watches the body and everything inside it', () => {
    TestBed.runInInjectionContext(() => trackKeyboardFocus());

    expect(monitor).toHaveBeenCalledExactlyOnceWith(document.body, true);
  });

  it.each<FocusOrigin>(['mouse', 'touch', 'program', null])(
    'marks the body on keyboard focus and clears it when the origin is %s',
    origin => {
      TestBed.runInInjectionContext(() => trackKeyboardFocus());

      focusOrigin$.next('keyboard');

      expect(isMarked()).toBe(true);

      focusOrigin$.next(origin);

      expect(isMarked()).toBe(false);
    }
  );

  it('stops when the injector that called it is destroyed', () => {
    const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));

    injector.runInContext(() => trackKeyboardFocus());
    injector.destroy();
    focusOrigin$.next('keyboard');

    expect(isMarked()).toBe(false);
  });
});
