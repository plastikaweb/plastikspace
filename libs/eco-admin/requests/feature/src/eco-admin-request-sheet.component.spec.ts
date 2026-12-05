import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access';
import { mockEcoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access/testing';
import { of } from 'rxjs';
import { axe } from 'vitest-axe';

import { EcoAdminRequestDismissService } from './eco-admin-request-dismiss.service';
import { EcoAdminRequestSheetComponent } from './eco-admin-request-sheet.component';
import { provideEcoAdminRequestsFormly } from './eco-admin-requests-formly.providers';

registerLocaleData(localeCa);

/**
 * Builds a request with the fields the sheet reads.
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
    message: 'Voldria fer-me sòcia.',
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

describe('EcoAdminRequestSheetComponent', () => {
  let fixture: ComponentFixture<EcoAdminRequestSheetComponent>;
  let host: HTMLElement;
  let store: ReturnType<typeof mockEcoAdminRequestsStore>;
  const dismiss = vi.fn();
  const openDialog = vi.fn();
  const setInput = vi.fn();

  const render = async (request: EcoTenantRequest) => {
    store.pending.set(request.status === 'PENDING' ? [request] : []);
    store.resolved.set(request.status === 'PENDING' ? [] : [request]);
    fixture.componentRef.setInput('id', request.id);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const dismissButton = () => host.querySelector<HTMLButtonElement>('.sheet-actions button');

  beforeEach(async () => {
    store = mockEcoAdminRequestsStore();
    dismiss.mockReset();
    openDialog.mockReset();
    setInput.mockReset();

    await TestBed.configureTestingModule({
      imports: [EcoAdminRequestSheetComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        provideEcoAdminRequestsFormly(),
        { provide: LOCALE_ID, useValue: 'ca' },
        { provide: ecoAdminRequestsStore, useValue: store },
        { provide: EcoAdminRequestDismissService, useValue: { dismiss } },
        { provide: MatDialog, useValue: { open: openDialog } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoAdminRequestSheetComponent);
    host = fixture.nativeElement;
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  it('heads the sheet with the request and a close button', async () => {
    await render(requestOf());

    expect(host.querySelector('h2')?.id).toBe('eco-admin-request-sheet-title');
    expect(host.querySelector('h2')?.textContent).toContain('requests.title.signup');
    expect(host.querySelector('.sheet-head button')?.getAttribute('aria-label')).toBe(
      'requests.sheet.close'
    );
    expect(host.querySelector('.sheet-message')?.textContent).toContain('Voldria fer-me sòcia.');
  });

  it('dismisses an account deletion only with a reason, sent as the reply', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    // disabledInteractive keeps the button focusable: aria-disabled, never the native attribute.
    expect(dismissButton()?.getAttribute('aria-disabled')).toBe('true');

    const textarea = host.querySelector<HTMLTextAreaElement>('textarea');

    textarea!.value = '   ';
    textarea!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    dismissButton()?.click();

    expect(dismissButton()?.getAttribute('aria-disabled')).toBe('true');
    expect(dismiss).not.toHaveBeenCalled();

    textarea!.value = 'No consta cap compte amb aquest correu.';
    textarea!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    dismissButton()?.click();

    expect(dismiss).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }), {
      reason: 'No consta cap compte amb aquest correu.',
      shouldSendReply: true,
    });
    expect(TestBed.inject(Router).navigate).toHaveBeenCalled();
  });

  it('asks through the dialog before dismissing a signup', async () => {
    openDialog.mockReturnValue({
      componentRef: { setInput },
      afterClosed: () => of({ reason: 'Duplicada', shouldSendReply: false }),
    });
    await render(requestOf());

    dismissButton()?.click();

    expect(setInput).toHaveBeenCalledWith('title', 'requests.title.signup');
    expect(dismiss).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }), {
      reason: 'Duplicada',
      shouldSendReply: false,
    });
  });

  it('dismisses nothing when the dialog is cancelled', async () => {
    openDialog.mockReturnValue({ componentRef: { setInput }, afterClosed: () => of(undefined) });
    await render(requestOf());

    dismissButton()?.click();

    expect(dismiss).not.toHaveBeenCalled();
  });

  it('offers no action on a message or a resolved request', async () => {
    await render(requestOf({ type: 'CONTACT' }));

    expect(dismissButton()).toBeNull();

    await render(
      requestOf({ id: 'r9', status: 'PROCESSED', processedAt: '2026-12-03 10:00:00.000Z' })
    );

    expect(dismissButton()).toBeNull();
  });

  it('has no accessibility violations', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(await axe(host)).toHaveNoViolations();
  });
});
