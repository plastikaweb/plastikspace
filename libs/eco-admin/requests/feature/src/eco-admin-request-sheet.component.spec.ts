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
import { EcoAdminRequestReplyService } from './eco-admin-request-reply.service';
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
  const dismissMessage = vi.fn();
  const draftOf = vi.fn();
  const openReply = vi.fn();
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
  const replyButton = () =>
    host.querySelector<HTMLButtonElement>('.sheet-actions button[matButton="filled"]');
  const facts = () => host.querySelector('.sheet-facts')?.textContent ?? '';

  beforeEach(async () => {
    store = mockEcoAdminRequestsStore();
    dismiss.mockReset();
    dismissMessage.mockReset().mockReturnValue(of(true));
    draftOf.mockReset().mockReturnValue(null);
    openReply.mockReset().mockReturnValue(of(true));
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
        {
          provide: EcoAdminRequestDismissService,
          useValue: { dismiss, dismissMessage, draftOf },
        },
        { provide: EcoAdminRequestReplyService, useValue: { open: openReply } },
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
    expect(host.querySelector('.sheet-message p')?.getAttribute('lang')).toBe('ca');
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
    expect(setInput).toHaveBeenCalledWith('initial', null);
    expect(dismiss).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }), {
      reason: 'Duplicada',
      shouldSendReply: false,
    });
    expect(replyButton()).toBeNull();
  });

  it('starts a dismissal again from the reason kept for that request', async () => {
    const kept = { reason: 'No consta cap compte.', shouldSendReply: true };

    draftOf.mockImplementation((id: string) => (id === 'r1' ? kept : null));
    openDialog.mockReturnValue({ componentRef: { setInput }, afterClosed: () => of(undefined) });
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(host.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe(
      'No consta cap compte.'
    );
    expect(dismissButton()?.getAttribute('aria-disabled')).not.toBe('true');

    // Another request starts empty: the reason of one never leaks into the next.
    await render(requestOf({ id: 'r2', type: 'ACCOUNT_DELETION' }));

    expect(host.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe('');
    expect(dismissButton()?.getAttribute('aria-disabled')).toBe('true');

    await render(requestOf({ id: 'r1' }));
    dismissButton()?.click();

    expect(setInput).toHaveBeenCalledWith('initial', kept);
  });

  it('dismisses nothing when the dialog is cancelled', async () => {
    openDialog.mockReturnValue({ componentRef: { setInput }, afterClosed: () => of(undefined) });
    await render(requestOf());

    dismissButton()?.click();

    expect(dismiss).not.toHaveBeenCalled();
  });

  it('offers no action on a resolved request', async () => {
    await render(
      requestOf({ id: 'r9', status: 'PROCESSED', processedAt: '2026-12-03 10:00:00.000Z' })
    );

    expect(dismissButton()).toBeNull();
  });

  it('answers or discards a message, at the same level', async () => {
    await render(requestOf({ type: 'CONTACT' }));

    expect(dismissButton()?.textContent).toContain('requests.message.discard');
    expect(replyButton()?.textContent).toContain('requests.reply.action');
    expect(host.querySelector('.sheet-reason')).toBeNull();

    replyButton()?.click();

    expect(openReply).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'r1' }),
      expect.anything()
    );
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledTimes(1);

    dismissButton()?.click();

    expect(dismissMessage).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }));
    expect(dismiss).not.toHaveBeenCalled();
    expect(openDialog).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledTimes(2);
  });

  it('stays open when the reply or the discard is cancelled', async () => {
    openReply.mockReturnValue(of(false));
    dismissMessage.mockReturnValue(of(false));
    await render(requestOf({ type: 'CONTACT' }));

    replyButton()?.click();
    dismissButton()?.click();

    expect(TestBed.inject(Router).navigate).not.toHaveBeenCalled();
  });

  it('answers an account deletion, and gives a new date once it is answered', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(replyButton()?.textContent).toContain('requests.reply.actionMember');
    expect(facts()).not.toContain('requests.sheet.planned');

    await render(
      requestOf({
        type: 'ACCOUNT_DELETION',
        reply: 'Rebuda. La durem a terme aviat.',
        repliedAt: '2026-12-03 10:00:00.000Z',
        plannedExecutionAt: '2027-01-15 12:00:00.000Z',
      })
    );

    expect(replyButton()?.textContent).toContain('requests.reply.actionNewDate');
    // A pending request shows what was already sent and the planned day.
    expect(facts()).toContain('Rebuda. La durem a terme aviat.');
    expect(facts()).toContain('requests.sheet.planned');
    expect(facts()).toContain('15 de gen. 2027');
  });

  it('turns its actions off while a write of the request waits to be sent', async () => {
    store.replyingIds.set(['r1']);
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(host.querySelector('.sheet-busy')?.getAttribute('role')).toBe('status');
    expect(host.querySelector('.sheet-busy')?.textContent).toContain('requests.sheet.busy');
    expect(replyButton()?.getAttribute('aria-disabled')).toBe('true');
    expect(dismissButton()?.getAttribute('aria-disabled')).toBe('true');

    replyButton()?.click();

    expect(openReply).not.toHaveBeenCalled();

    store.replyingIds.set([]);
    fixture.detectChanges();

    // The region stays, with no text node at all: `:empty` gives it no room, and a screen reader
    // announces it the next time it fills.
    const busyTexts = Array.from(host.querySelector('.sheet-busy')?.childNodes ?? []).filter(
      node => node.nodeType === Node.TEXT_NODE
    );

    expect(host.querySelector('.sheet-busy')).not.toBeNull();
    expect(busyTexts).toHaveLength(0);
    expect(replyButton()?.getAttribute('aria-disabled')).not.toBe('true');
  });

  it('has no accessibility violations', async () => {
    await render(requestOf({ type: 'ACCOUNT_DELETION' }));

    expect(await axe(host)).toHaveNoViolations();

    store.heldIds.set(['r1']);
    await render(requestOf({ type: 'CONTACT' }));

    expect(await axe(host)).toHaveNoViolations();
  });
});
