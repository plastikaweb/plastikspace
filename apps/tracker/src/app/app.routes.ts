import { Route } from '@angular/router';
import { trackerSessionGuard } from '@plastik/tracker/auth/data-access';

import { loadErrorRoute } from './load-error/load-error';

/**
 * The access screens and, behind the session guard, the shell with a route for each entry of
 * `tracker-nav.ts`. An unknown address ends in the expenses.
 */
export const appRoutes: Route[] = [
  {
    path: '',
    // The second one runs when the user goes from one section to another: the shell is open by then and
    // the first one does not run again.
    canActivate: [trackerSessionGuard],
    canActivateChild: [trackerSessionGuard],
    loadComponent: () =>
      import('./shell/tracker-shell.component').then(m => m.TrackerShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'despeses' },
      {
        path: 'despeses',
        title: 'nav.expenses',
        loadComponent: () =>
          import('./expenses/tracker-expenses.component').then(m => m.TrackerExpensesComponent),
      },
      {
        path: 'mes',
        title: 'nav.more',
        loadComponent: () =>
          import('./more/tracker-more.component').then(m => m.TrackerMoreComponent),
      },
      {
        path: 'etiquetes',
        title: 'nav.tags',
        loadChildren: () =>
          import('@plastik/tracker/tags/feature').then(m => m.trackerTagsFeatureRoutes),
      },
      {
        path: 'paperera',
        title: 'nav.bin',
        loadComponent: () => import('./bin/tracker-bin.component').then(m => m.TrackerBinComponent),
      },
      {
        path: 'ajustos',
        title: 'nav.settings',
        loadComponent: () =>
          import('./settings/tracker-settings.component').then(m => m.TrackerSettingsComponent),
      },
    ],
  },
  // The paths of `tracker-auth-urls.ts`, which the links and the guards use.
  {
    path: 'accedir',
    loadChildren: () => import('@plastik/tracker/auth/feature').then(m => m.trackerLoginRoutes),
  },
  {
    path: 'recuperar-contrasenya',
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerForgotPasswordRoutes),
  },
  {
    path: 'recuperar-contrasenya-enviada',
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerForgotPasswordSentRoutes),
  },
  {
    path: 'restablir-contrasenya',
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerResetPasswordRoutes),
  },
  loadErrorRoute,
  { path: '**', redirectTo: '' },
];
