import { Route } from '@angular/router';

/**
 * A single provisional screen, where any unknown address ends too. BAS-06 replaces it with the
 * shell and its sections.
 */
export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: 'provisional.title',
    loadComponent: () =>
      import('./provisional-view/tracker-provisional-view.component').then(
        m => m.TrackerProvisionalViewComponent
      ),
  },
  { path: '**', redirectTo: '' },
];
