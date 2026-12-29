import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';

import { AppComponent } from './app.component';

@Component({ template: '<main id="mainContent" tabindex="-1">One</main>' })
class OneComponent {}

@Component({ template: '<main id="mainContent" tabindex="-1">Other</main>' })
class OtherComponent {}

describe('AppComponent', () => {
  let focusOrigin$: Subject<FocusOrigin>;

  beforeEach(async () => {
    focusOrigin$ = new Subject<FocusOrigin>();

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([
          { path: 'one', component: OneComponent },
          { path: 'other', component: OtherComponent },
        ]),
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

  it('takes the focus to the main content when another screen opens', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/one');
    await fixture.whenStable();
    await router.navigateByUrl('/other');
    await fixture.whenStable();

    expect(document.activeElement?.id).toBe('mainContent');
    expect(document.activeElement?.textContent).toBe('Other');
  });

  it('marks the body only while the focus comes from the keyboard', () => {
    TestBed.createComponent(AppComponent);

    focusOrigin$.next('keyboard');

    expect(document.body.classList.contains('is-keyboard-active')).toBe(true);

    focusOrigin$.next('mouse');

    expect(document.body.classList.contains('is-keyboard-active')).toBe(false);
  });
});
