import { MatPaginatorIntl } from '@angular/material/paginator';
import { Routes } from '@angular/router';
import { MatPaginatorIntlService } from '@plastik/core/paginator';

import { EcoAdminRequestSheetComponent } from './eco-admin-request-sheet.component';
import { EcoAdminRequestsInboxComponent } from './eco-admin-requests-inbox.component';
import { provideEcoAdminRequestsFormly } from './eco-admin-requests-formly.providers';

/**
 * Sol·licituds: the inbox, and the detail of one request in a side sheet over it (`:id`). Both say
 * the rail's label as their title, which is what the top bar shows. Load it with `loadChildren`
 * under the shell's tenant-administrator guard.
 */
export const ecoAdminRequestsRoutes: Routes = [
  {
    path: '',
    title: 'shell.nav.solLicituds',
    component: EcoAdminRequestsInboxComponent,
    // The Resolts paginator speaks the app's language (`common.paginator`), as in eco-store.
    providers: [
      provideEcoAdminRequestsFormly(),
      { provide: MatPaginatorIntl, useClass: MatPaginatorIntlService },
    ],
    children: [
      {
        path: ':id',
        title: 'shell.nav.solLicituds',
        component: EcoAdminRequestSheetComponent,
      },
    ],
  },
];
