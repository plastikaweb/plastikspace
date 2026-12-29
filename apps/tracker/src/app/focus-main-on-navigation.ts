import { afterNextRender, DOCUMENT, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, pairwise } from 'rxjs';

/**
 * Takes the focus to the main content when another screen opens. The control that had it is gone by
 * then, and a screen reader would start again from the top of the page. The first screen keeps the
 * focus of the browser, and a change in the query or in the fragment moves nothing.
 */
export function focusMainOnNavigation(): void {
  const document = inject(DOCUMENT);
  const injector = inject(Injector);

  inject(Router)
    .events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split(/[?#]/)[0]),
      pairwise(),
      filter(([previous, current]) => previous !== current),
      takeUntilDestroyed()
    )
    .subscribe(() => {
      // The new screen is in the page once Angular has painted it.
      afterNextRender(() => document.getElementById('mainContent')?.focus(), { injector });
    });
}
