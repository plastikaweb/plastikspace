import { Route } from '@angular/router';
import { trackerSessionGuard } from '@plastik/tracker/auth/data-access';

/**
 * The access screens and, behind the session guard, a single provisional screen, where any unknown URL
 * ends too. BAS-06 replaces it with the shell and its sections.
 */
export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: 'provisional.title',
    canActivate: [trackerSessionGuard],
    loadComponent: () =>
      import('./provisional-view/tracker-provisional-view.component').then(
        m => m.TrackerProvisionalViewComponent
      ),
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
  { path: '**', redirectTo: '' },
];
