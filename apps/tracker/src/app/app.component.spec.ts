import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let focusOrigin$: Subject<FocusOrigin>;

  beforeEach(async () => {
    focusOrigin$ = new Subject<FocusOrigin>();

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        {
          provide: FocusMonitor,
          useValue: { monitor: vi.fn(() => focusOrigin$.asObservable()) },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    document.body.classList.remove('is-keyboard-active');
  });

  it('renders the skip link before the routed outlet', async () => {
    const fixture = TestBed.createComponent(AppComponent);

    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const skipLink = compiled.querySelector('plastik-skip-link');
    const outlet = compiled.querySelector('router-outlet');

    expect(skipLink).not.toBeNull();
    expect(outlet).not.toBeNull();
    expect(skipLink?.compareDocumentPosition(outlet as Element)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('marks the body only while the focus comes from the keyboard', () => {
    TestBed.createComponent(AppComponent);

    focusOrigin$.next('keyboard');

    expect(document.body.classList.contains('is-keyboard-active')).toBe(true);

    focusOrigin$.next('mouse');

    expect(document.body.classList.contains('is-keyboard-active')).toBe(false);
  });
});
