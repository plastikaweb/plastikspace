import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSidenav } from '@angular/material/sidenav';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access';
import { mockEcoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access/testing';
import { of } from 'rxjs';
import { axe } from 'vitest-axe';

import { EcoAdminRequestDismissService } from './eco-admin-request-dismiss.service';
import { EcoAdminRequestsInboxComponent } from './eco-admin-requests-inbox.component';
import { provideEcoAdminRequestsFormly } from './eco-admin-requests-formly.providers';

registerLocaleData(localeCa);

@Component({ selector: 'eco-admin-test-sheet', template: '<h2>sheet</h2>' })
class TestSheetComponent {}

let sequence = 0;

/**
 * Builds a pending request.
 * @param {Partial<EcoTenantRequest>} overrides Fields to change.
 * @returns {EcoTenantRequest} The request.
 */
function requestOf(overrides: Partial<EcoTenantRequest> = {}): EcoTenantRequest {
  sequence += 1;

  return {
    id: `r${sequence}`,
    tenant: 't1',
    type: 'SIGNUP',
    status: 'PENDING',
    name: `Persona ${sequence}`,
    email: `persona${sequence}@example.com`,
    message: '',
    language: 'ca',
    user: '',
    processedBy: '',
    processedAt: '',
    reply: '',
    repliedAt: '',
    plannedExecutionAt: '',
    resolutionNote: '',
    created: '2026-12-02 10:00:00.000Z',
    updated: '2026-12-02 10:00:00.000Z',
    ...overrides,
  };
}

describe('EcoAdminRequestsInboxComponent', () => {
  let store: ReturnType<typeof mockEcoAdminRequestsStore>;
  let harness: RouterTestingHarness;
  const dismissMessage = vi.fn();

  const host = () => harness.routeNativeElement as HTMLElement;
  const rows = () => host().querySelectorAll('eco-admin-request-row');
  const texts = (selector: string) =>
    Array.from(host().querySelectorAll(selector)).map(element => element.textContent?.trim());
  const open = async (url: string) => {
    await harness.navigateByUrl(url, EcoAdminRequestsInboxComponent);
    harness.detectChanges();
    await harness.fixture.whenStable();
  };
  const type = async (value: string) => {
    const input = host().querySelector<HTMLInputElement>('.inbox-search input');

    input!.value = value;
    input!.dispatchEvent(new Event('input'));
    // The search answers after its 300 ms debounce.
    await new Promise(resolve => setTimeout(resolve, 350));
    harness.detectChanges();
  };

  beforeEach(async () => {
    store = mockEcoAdminRequestsStore();
    dismissMessage.mockReset().mockReturnValue(of(true));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            component: EcoAdminRequestsInboxComponent,
            providers: [provideEcoAdminRequestsFormly()],
            children: [{ path: ':id', component: TestSheetComponent }],
          },
        ]),
        provideTranslateService(),
        { provide: LOCALE_ID, useValue: 'ca' },
        { provide: ecoAdminRequestsStore, useValue: store },
        { provide: EcoAdminRequestDismissService, useValue: { dismissMessage } },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('reads the queue and the resolved totals when it opens', async () => {
    await open('/');

    expect(store.refresh).toHaveBeenCalled();
    expect(store.loadResolvedTotals).toHaveBeenCalled();
    expect(store.loadResolved).not.toHaveBeenCalled();
  });

  it('splits pending requests into deletions first, then signups and exits', async () => {
    store.pending.set([
      requestOf({ type: 'SIGNUP' }),
      requestOf({ type: 'ACCOUNT_DELETION' }),
      requestOf({ type: 'MEMBERSHIP_TERMINATION' }),
      requestOf({ type: 'CONTACT' }),
    ]);
    await open('/');

    expect(texts('.inbox-section-head')).toEqual([
      'requests.inbox.rgpdSection',
      'requests.inbox.membershipSection',
    ]);
    expect(rows()).toHaveLength(3);
    expect(host().querySelector('.inbox-section')?.getAttribute('aria-labelledby')).toBe(
      'eco-admin-requests-rgpd'
    );
  });

  it('counts no orders on a row whose order lookup failed', async () => {
    store.pending.set([requestOf({ type: 'ACCOUNT_DELETION', user: 'u1' })]);
    store.inFlightOrders.set(null);
    await open('/');

    expect(host().querySelector('.row-meta')?.textContent).not.toContain(
      'requests.row.inFlightOrders'
    );

    store.inFlightOrders.set({});
    harness.detectChanges();

    expect(host().querySelector('.row-meta')?.textContent).toContain('requests.row.inFlightOrders');
  });

  it('opens Missatges from the address and shows its messages in batches', async () => {
    store.pending.set(Array.from({ length: 30 }, () => requestOf({ type: 'CONTACT' })));
    await open('/?safata=missatges');

    expect(host().querySelectorAll('a[mat-tab-link]')[1]?.getAttribute('aria-selected')).toBe(
      'true'
    );
    expect(rows()).toHaveLength(25);

    host().querySelector<HTMLButtonElement>('.inbox-more button')?.click();
    harness.detectChanges();

    expect(rows()).toHaveLength(30);
    expect(host().querySelector('.inbox-more')).toBeNull();
  });

  it('filters the pending queue by name or email as one types', async () => {
    store.pending.set([
      requestOf({ name: 'Anna Puig' }),
      requestOf({ name: 'Pau Vidal', type: 'ACCOUNT_DELETION' }),
    ]);
    await open('/');
    await type('anna');

    expect(rows()).toHaveLength(1);

    await type('ningú');

    expect(rows()).toHaveLength(0);
    expect(texts('.inbox-empty h2')).toEqual(['requests.empty.filteredTitle']);
  });

  it('empties the search when the tab changes', async () => {
    store.pending.set([requestOf({ name: 'Anna Puig' }), requestOf({ type: 'CONTACT' })]);
    await open('/');
    await type('anna');
    await open('/?safata=missatges');

    expect(host().querySelector<HTMLInputElement>('.inbox-search input')?.value).toBe('');
    expect(rows()).toHaveLength(1);
  });

  it('says so when nothing is pending', async () => {
    await open('/');

    expect(texts('.inbox-empty h2')).toEqual(['requests.empty.requestsTitle']);
  });

  it('pages the resolved segment on the server', async () => {
    store.resolved.set([
      requestOf({ status: 'DISMISSED', processedAt: '2026-12-04 10:00:00.000Z' }),
    ]);
    store.resolvedTotal.set(1);
    await open('/?estat=resolts&page=2&perPage=25');

    expect(store.loadResolved).toHaveBeenLastCalledWith({
      tray: 'requests',
      page: 2,
      perPage: 25,
      search: '',
    });
    expect(rows()).toHaveLength(1);
    expect(host().querySelector('plastik-pagination')).not.toBeNull();
  });

  it('opens the detail in a side sheet on the child route', async () => {
    store.pending.set([requestOf()]);
    await open('/r-open');

    expect(host().querySelector('mat-sidenav eco-admin-test-sheet')).not.toBeNull();
    expect(host().querySelector('mat-sidenav')?.getAttribute('aria-labelledby')).toBe(
      'eco-admin-request-sheet-title'
    );
  });

  it('gives the focus to the heading when the closing sheet leaves it nowhere', async () => {
    store.pending.set([requestOf(), requestOf()]);
    await open('/');
    const sheet = harness.fixture.debugElement.query(By.directive(MatSidenav))
      .componentInstance as MatSidenav;
    const heading = host().querySelector<HTMLElement>('h1');
    const rowLink = host().querySelector<HTMLElement>('a.row-link');

    // MatDrawer's openedChange is asynchronous: it answers on the next turn.
    const settleEmit = () => new Promise(resolve => setTimeout(resolve));

    (document.activeElement as HTMLElement | null)?.blur();
    sheet.openedChange.emit(false);
    await settleEmit();

    expect(document.activeElement).toBe(heading);

    rowLink?.focus();
    sheet.openedChange.emit(false);
    await settleEmit();

    expect(document.activeElement).toBe(rowLink);
  });

  it('discards a message from its row and keeps the focus on the page', async () => {
    const message = requestOf({ type: 'CONTACT', message: 'Hola.' });

    store.pending.set([message, requestOf({ type: 'CONTACT' })]);
    await open('/?safata=missatges');

    const discard = host().querySelector<HTMLButtonElement>('button.row-discard');

    discard?.focus();
    discard?.click();

    expect(dismissMessage).toHaveBeenCalledWith(message);
    expect(document.activeElement).toBe(host().querySelector('h1'));
  });

  it('leaves the focus where it is when the discard is cancelled', async () => {
    dismissMessage.mockReturnValue(of(false));
    store.pending.set([requestOf({ type: 'CONTACT' })]);
    await open('/?safata=missatges');

    const discard = host().querySelector<HTMLButtonElement>('button.row-discard');

    discard?.focus();
    discard?.click();

    expect(document.activeElement).toBe(discard);
  });

  it('has no accessibility violations', async () => {
    store.pending.set([requestOf({ type: 'ACCOUNT_DELETION' }), requestOf({ type: 'SIGNUP' })]);
    await open('/');

    expect(await axe(host())).toHaveNoViolations();

    store.pending.set([requestOf({ type: 'CONTACT', message: 'Hola.' })]);
    await open('/?safata=missatges');

    expect(await axe(host())).toHaveNoViolations();
  });
});
