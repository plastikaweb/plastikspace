import { MatPaginatorIntl } from '@angular/material/paginator';
import { Routes } from '@angular/router';
import { MatPaginatorIntlService } from '@plastik/core/paginator';

import { EcoAdminAllowlistComponent } from './eco-admin-allowlist.component';
import { EcoAdminAllowlistActionsService } from './eco-admin-allowlist-actions.service';
import { EcoAdminMembersComponent } from './eco-admin-members.component';
import { provideEcoAdminMembersFormly } from './eco-admin-members-formly.providers';
import { EcoAdminMembersPendingComponent } from './eco-admin-members-pending.component';

/**
 * Socis: the section's heading and tabs, with the members list (still to build, AP-1 1.2) and the
 * allowlist as its two pages. Both say the rail's label as their title, which is what the top bar
 * shows. Load it with `loadChildren` under the shell's tenant-administrator guard.
 */
export const ecoAdminMembersRoutes: Routes = [
  {
    path: '',
    component: EcoAdminMembersComponent,
    // On the section, not on the allowlist: the header's button opens the add dialog too. The
    // paginator speaks the app's language (`common.paginator`), as in Sol·licituds.
    providers: [
      provideEcoAdminMembersFormly(),
      { provide: MatPaginatorIntl, useClass: MatPaginatorIntlService },
      EcoAdminAllowlistActionsService,
    ],
    children: [
      {
        path: '',
        title: 'shell.nav.socis',
        component: EcoAdminMembersPendingComponent,
      },
      {
        path: 'llista-blanca',
        title: 'shell.nav.socis',
        component: EcoAdminAllowlistComponent,
      },
    ],
  },
];
