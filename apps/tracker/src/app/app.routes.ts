import { Route } from '@angular/router';
import { trackerSessionGuard } from '@plastik/tracker/auth/data-access';
import { TRACKER_PATHS } from '@plastik/tracker/entities';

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
      { path: '', pathMatch: 'full', redirectTo: TRACKER_PATHS.expenses },
      {
        path: TRACKER_PATHS.expenses,
        title: 'nav.expenses',
        loadComponent: () =>
          import('./expenses/tracker-expenses.component').then(m => m.TrackerExpensesComponent),
      },
      {
        path: TRACKER_PATHS.more,
        title: 'nav.more',
        loadComponent: () =>
          import('./more/tracker-more.component').then(m => m.TrackerMoreComponent),
      },
      {
        path: TRACKER_PATHS.tags,
        title: 'nav.tags',
        loadChildren: () =>
          import('@plastik/tracker/tags/feature').then(m => m.trackerTagsFeatureRoutes),
      },
      {
        path: TRACKER_PATHS.bin,
        title: 'nav.bin',
        loadComponent: () => import('./bin/tracker-bin.component').then(m => m.TrackerBinComponent),
      },
      {
        path: TRACKER_PATHS.settings,
        title: 'nav.settings',
        loadComponent: () =>
          import('./settings/tracker-settings.component').then(m => m.TrackerSettingsComponent),
      },
    ],
  },
  {
    path: TRACKER_PATHS.login,
    loadChildren: () => import('@plastik/tracker/auth/feature').then(m => m.trackerLoginRoutes),
  },
  {
    path: TRACKER_PATHS.forgotPassword,
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerForgotPasswordRoutes),
  },
  {
    path: TRACKER_PATHS.forgotPasswordSent,
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerForgotPasswordSentRoutes),
  },
  {
    path: TRACKER_PATHS.resetPassword,
    loadChildren: () =>
      import('@plastik/tracker/auth/feature').then(m => m.trackerResetPasswordRoutes),
  },
  loadErrorRoute,
  { path: '**', redirectTo: '' },
];
