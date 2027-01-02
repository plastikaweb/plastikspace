import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/**
 * Leaves out the transition between two screens when only the query of the address changes. The screen is
 * the same one, and while a transition runs it loses the clicks on it.
 * @param {ViewTransitionInfo} info The transition, and the routes it goes between.
 */
export function skipSamePathTransition({ transition, from, to }: ViewTransitionInfo): void {
  if (pathOf(from) === pathOf(to)) {
    transition.skipTransition();
  }
}

/**
 * The path of an address, without its query.
 * @param {ActivatedRouteSnapshot} root The root of its routes.
 * @returns {string} The path.
 */
function pathOf(root: ActivatedRouteSnapshot): string {
  let path = '';

  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    path += route.url.map(({ path: segment }) => `/${segment}`).join('');
  }

  return path;
}
