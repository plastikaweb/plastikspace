import { ErrorHandler, inject } from '@angular/core';
import { CanMatchFn, NavigationError, RedirectCommand, Route, Router } from '@angular/router';

import { TrackerLoadErrorComponent } from './tracker-load-error.component';

/**
 * The path of the load-error screen inside the router. The address bar never shows it.
 */
export const LOAD_ERROR_PATH = 'error-de-carrega';

/**
 * Lets the load-error screen open only after a failed navigation. Typed by hand, its address is an
 * unknown one like any other.
 * @returns {boolean} Whether `openLoadError()` asked for it, the only one that sets `browserUrl`.
 */
const afterFailedNavigation: CanMatchFn = () =>
  inject(Router).currentNavigation()?.extras.browserUrl !== undefined;

/**
 * The route of the load-error screen. Its component comes with the first files of the app, because
 * what fails is loading others, and no guard stands before it.
 */
export const loadErrorRoute: Route = {
  path: LOAD_ERROR_PATH,
  title: 'error.load.title',
  canMatch: [afterFailedNavigation],
  component: TrackerLoadErrorComponent,
};

/**
 * Opens the load-error screen in place of the one that failed, and reports the error. The address bar
 * keeps the requested address, so reloading the page tries it again.
 * @param {NavigationError} failure The navigation that failed.
 * @returns {RedirectCommand} The navigation to the load-error screen.
 */
export function openLoadError(failure: NavigationError): RedirectCommand {
  inject(ErrorHandler).handleError(failure.error);

  return new RedirectCommand(inject(Router).createUrlTree(['/', LOAD_ERROR_PATH]), {
    browserUrl: failure.url,
  });
}
