import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { axe } from 'vitest-axe';

import { EcoAdminRequestRowComponent } from './eco-admin-request-row.component';

registerLocaleData(localeCa);

/**
 * Builds a request with the fields the row reads.
 * @param {Partial<EcoTenantRequest>} overrides Fields to change.
 * @returns {EcoTenantRequest} The request.
 */
function requestOf(overrides: Partial<EcoTenantRequest> = {}): EcoTenantRequest {
  return {
    id: 'r1',
    tenant: 't1',
    type: 'SIGNUP',
    status: 'PENDING',
    name: 'Anna Puig',
    email: 'anna@example.com',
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

describe('EcoAdminRequestRowComponent', () => {
  let fixture: ComponentFixture<EcoAdminRequestRowComponent>;
  let host: HTMLElement;

  const render = async (request: EcoTenantRequest, inFlightOrders: number | null = null) => {
    fixture.componentRef.setInput('request', request);
    fixture.componentRef.setInput('inFlightOrders', inFlightOrders);
    fixture.componentRef.setInput('now', new Date('2026-12-05T10:00:00Z'));
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const link = () => host.querySelector<HTMLAnchorElement>('a.row-link');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoAdminRequestRowComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: LOCALE_ID, useValue: 'ca' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoAdminRequestRowComponent);
    host = fixture.nativeElement;
  });

  it('links its title to the detail and names the link with the meta line', async () => {
    await render(requestOf());

    expect(link()?.getAttribute('href')).toBe('/r1');
    expect(link()?.textContent?.trim()).toBe('requests.title.signup');
    expect(link()?.getAttribute('aria-label')).toBe(
      'requests.title.signup — anna@example.com. requests.row.open'
    );
  });

  it('gives a pending account deletion its deadline chip, never a bare age', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION', user: 'u1' }), 2);

    expect(host.querySelector('plastik-shared-chip')?.textContent).toContain(
      'requests.chip.remaining'
    );
    expect(host.querySelector('.row-age')).toBeNull();
    expect(host.querySelector('.row-meta')?.textContent).toBe(
      'anna@example.com · requests.row.inFlightOrders'
    );
  });

  it('gives any other pending request its age', async () => {
    await render(requestOf());

    expect(host.querySelector('plastik-shared-chip')).toBeNull();
    expect(host.querySelector('.row-age')?.textContent).toBe('requests.age.days');
  });

  it('shows an excerpt of a message on its meta line', async () => {
    await render(requestOf({ type: 'CONTACT', message: 'Voldria saber si feu repartiment.' }));

    expect(host.querySelector('.row-meta')?.textContent).toBe(
      'anna@example.com · «Voldria saber si feu repartiment.»'
    );
  });

  it('shows the resolution, and who made it, on a resolved request', async () => {
    await render(
      requestOf({
        status: 'DISMISSED',
        processedAt: '2026-12-04 10:00:00.000Z',
        expand: { processedBy: { id: 'a1', name: 'Laia' } },
      })
    );

    expect(host.querySelector('plastik-shared-chip')?.textContent).toContain(
      'requests.status.dismissed'
    );
    expect(host.querySelector('.row-meta')?.textContent).toBe(
      'anna@example.com · requests.row.resolvedBy'
    );
  });

  it('gives a pending message a «×» of its own that asks to discard it', async () => {
    const discarded = vi.fn();

    fixture.componentInstance.discard.subscribe(discarded);
    await render(requestOf({ type: 'CONTACT', message: 'Hola.' }));

    const button = host.querySelector<HTMLButtonElement>('button.row-discard');

    expect(button?.getAttribute('type')).toBe('button');
    expect(button?.getAttribute('aria-label')).toBe('requests.message.discardNamed');
    expect(button?.querySelector('mat-icon')?.getAttribute('aria-hidden')).toBe('true');

    button?.click();

    expect(discarded).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }));
  });

  it('gives no «×» to a request, nor to a message already resolved', async () => {
    await render(requestOf());

    expect(host.querySelector('.row-discard')).toBeNull();

    await render(
      requestOf({ type: 'CONTACT', status: 'DISMISSED', processedAt: '2026-12-04 10:00:00.000Z' })
    );

    expect(host.querySelector('.row-discard')).toBeNull();
  });

  it('keeps the marker and the chevron away from assistive technology', async () => {
    await render(requestOf());

    expect(host.querySelector('.row-marker')?.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('.row-chevron')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no accessibility violations', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(await axe(host)).toHaveNoViolations();

    await render(requestOf({ type: 'CONTACT', message: 'Hola.' }));

    expect(await axe(host)).toHaveNoViolations();
  });
});
