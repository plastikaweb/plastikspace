import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ecoAdminAllowlistStore } from '@plastik/eco-admin/members/data-access';
import { mockEcoAdminAllowlistStore } from '@plastik/eco-admin/members/data-access/testing';
import { NEVER } from 'rxjs';
import { axe } from 'vitest-axe';

import { EcoAdminAllowlistComponent } from './eco-admin-allowlist.component';
import { EcoAdminAllowlistActionsService } from './eco-admin-allowlist-actions.service';
import { EcoAdminMembersComponent } from './eco-admin-members.component';
import { provideEcoAdminMembersFormly } from './eco-admin-members-formly.providers';
import { EcoAdminMembersPendingComponent } from './eco-admin-members-pending.component';
import { ecoAdminMembersRoutes } from './eco-admin-members.routes';
import { ECO_ADMIN_MEMBERS_TITLE_ID } from './eco-admin-members-title';

describe('EcoAdminMembersComponent', () => {
  let harness: RouterTestingHarness;
  const add = vi.fn();

  const host = () => harness.routeNativeElement as HTMLElement;
  const tabs = () => Array.from(host().querySelectorAll('a[mat-tab-link]'));
  const selected = () => tabs().map(tab => tab.getAttribute('aria-selected'));
  const open = async (url: string) => {
    await harness.navigateByUrl(url, EcoAdminMembersComponent);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  };

  beforeEach(async () => {
    add.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            component: EcoAdminMembersComponent,
            providers: [
              provideEcoAdminMembersFormly(),
              { provide: EcoAdminAllowlistActionsService, useValue: { add, added$: NEVER } },
            ],
            children: [
              { path: '', component: EcoAdminMembersPendingComponent },
              { path: 'llista-blanca', component: EcoAdminAllowlistComponent },
            ],
          },
        ]),
        provideTranslateService(),
        { provide: ecoAdminAllowlistStore, useValue: mockEcoAdminAllowlistStore() },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('opens on the «Socis» tab, with the heading other pages send the focus to', async () => {
    await open('/');

    const heading = host().querySelector('h1');

    expect(heading?.textContent).toContain('shell.nav.socis');
    expect(heading?.id).toBe(ECO_ADMIN_MEMBERS_TITLE_ID);
    expect(heading?.getAttribute('tabindex')).toBe('-1');
    expect(tabs().map(tab => tab.textContent?.trim())).toEqual([
      expect.stringContaining('shell.nav.socis'),
      expect.stringContaining('members.tabs.allowlist'),
    ]);
    expect(selected()).toEqual(['true', 'false']);
    expect(host().querySelector('eco-admin-members-pending')).not.toBeNull();
  });

  it('says under the title what the tab on screen is for, with no action of one tab', async () => {
    const subtitle = () => host().querySelector('header p')?.textContent?.trim();

    await open('/');

    expect(subtitle()).toBe('members.subtitle.members');
    expect(host().querySelector('header button')).toBeNull();

    await open('/llista-blanca');

    expect(selected()).toEqual(['false', 'true']);
    expect(host().querySelector('eco-admin-allowlist')).not.toBeNull();
    expect(subtitle()).toBe('members.subtitle.allowlist');
    expect(host().querySelector('header button')).toBeNull();

    await open('/');

    expect(selected()).toEqual(['true', 'false']);
    expect(subtitle()).toBe('members.subtitle.members');
  });

  it('moves between the tabs by their links', async () => {
    await open('/llista-blanca?estat=pendents');

    expect(tabs().map(tab => tab.getAttribute('href'))).toEqual(['/', '/llista-blanca']);
  });

  it('has no accessibility violations on either tab', async () => {
    await open('/');

    expect(await axe(host())).toHaveNoViolations();

    await open('/llista-blanca');

    expect(await axe(host())).toHaveNoViolations();
  });
});

describe('ecoAdminMembersRoutes', () => {
  it('names both pages as the rail does, which is what the top bar shows', () => {
    const [section] = ecoAdminMembersRoutes;

    expect(section.component).toBe(EcoAdminMembersComponent);
    expect(section.children?.map(({ path, title }) => [path, title])).toEqual([
      ['', 'shell.nav.socis'],
      ['llista-blanca', 'shell.nav.socis'],
    ]);
  });
});
