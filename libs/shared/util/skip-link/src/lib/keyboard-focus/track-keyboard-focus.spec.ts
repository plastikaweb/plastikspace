import { FocusMonitor, FocusOrigin, InputModality, InputModalityDetector } from '@angular/cdk/a11y';
import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { trackKeyboardFocus } from './track-keyboard-focus';

describe('trackKeyboardFocus', () => {
  let focusOrigin$: Subject<FocusOrigin>;
  let monitor: ReturnType<typeof vi.fn>;
  let detector: { mostRecentModality: InputModality };

  const isMarked = () => document.body.classList.contains('is-keyboard-active');

  beforeEach(() => {
    focusOrigin$ = new Subject<FocusOrigin>();
    monitor = vi.fn(() => focusOrigin$.asObservable());
    detector = { mostRecentModality: null };

    TestBed.configureTestingModule({
      providers: [
        { provide: FocusMonitor, useValue: { monitor } },
        { provide: InputModalityDetector, useValue: detector },
      ],
    });
  });

  afterEach(() => {
    document.body.classList.remove('is-keyboard-active');
  });

  it('watches the body and everything inside it', () => {
    TestBed.runInInjectionContext(() => trackKeyboardFocus());

    expect(monitor).toHaveBeenCalledExactlyOnceWith(document.body, true);
  });

  it.each<FocusOrigin>(['mouse', 'touch', null])(
    'marks the body on keyboard focus and clears it when the origin is %s',
    origin => {
      TestBed.runInInjectionContext(() => trackKeyboardFocus());

      detector.mostRecentModality = 'keyboard';
      focusOrigin$.next('keyboard');

      expect(isMarked()).toBe(true);

      focusOrigin$.next(origin);

      expect(isMarked()).toBe(false);
    }
  );

  it('keeps the mark when the app moves the focus after a key', () => {
    TestBed.runInInjectionContext(() => trackKeyboardFocus());

    detector.mostRecentModality = 'keyboard';
    // What was focused goes away, and then the app focuses something else.
    focusOrigin$.next(null);
    focusOrigin$.next('program');

    expect(isMarked()).toBe(true);
  });

  it.each<InputModality>(['mouse', 'touch', null])(
    'clears the mark when the app moves the focus and the last thing used was %s',
    modality => {
      TestBed.runInInjectionContext(() => trackKeyboardFocus());

      focusOrigin$.next('keyboard');
      detector.mostRecentModality = modality;
      focusOrigin$.next('program');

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
