import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { focusMainOnNavigation } from './focus-main-on-navigation';

@Component({ template: '<main id="mainContent" tabindex="-1">One</main>' })
class OneComponent {}

@Component({ template: '<main id="mainContent" tabindex="-1">Other</main>' })
class OtherComponent {}

describe('focusMainOnNavigation', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'one', component: OneComponent },
          { path: 'other', component: OtherComponent },
        ]),
      ],
    });
    TestBed.runInInjectionContext(() => focusMainOnNavigation());

    harness = await RouterTestingHarness.create('/one');
    document.body.append(harness.fixture.nativeElement);
    await harness.fixture.whenStable();
  });

  it('leaves the focus where the browser put it on the first screen', () => {
    expect(document.activeElement).toBe(document.body);
  });

  it('takes the focus to the main content of another screen', async () => {
    await harness.navigateByUrl('/other');
    await harness.fixture.whenStable();

    expect(document.activeElement?.textContent).toBe('Other');
  });

  it('moves nothing when only the query changes', async () => {
    await harness.navigateByUrl('/one?month=2');
    await harness.fixture.whenStable();

    expect(document.activeElement).toBe(document.body);
  });
});
