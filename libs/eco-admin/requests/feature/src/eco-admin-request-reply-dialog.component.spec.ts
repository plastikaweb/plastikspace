import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import type { EcoAdminRequestReply } from '@plastik/eco-admin/requests/data-access';
import { axe } from 'vitest-axe';

import { EcoAdminRequestReplyDialogComponent } from './eco-admin-request-reply-dialog.component';
import { ecoAdminReplyTemplate } from './eco-admin-request-reply-templates';
import { provideEcoAdminRequestsFormly } from './eco-admin-requests-formly.providers';

/**
 * Builds a pending request with the fields the dialog reads.
 * @param {Partial<EcoTenantRequest>} overrides Fields to change.
 * @returns {EcoTenantRequest} The request.
 */
function requestOf(overrides: Partial<EcoTenantRequest> = {}): EcoTenantRequest {
  return {
    id: 'r1',
    tenant: 't1',
    type: 'ACCOUNT_DELETION',
    status: 'PENDING',
    name: 'Anna Puig',
    email: 'anna@example.com',
    message: '',
    language: 'ca',
    user: 'u1',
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

describe('EcoAdminRequestReplyDialogComponent', () => {
  let fixture: ComponentFixture<EcoAdminRequestReplyDialogComponent>;
  let host: HTMLElement;
  const close = vi.fn();

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const render = async (request: EcoTenantRequest, draft: EcoAdminRequestReply | null = null) => {
    fixture.componentRef.setInput('request', request);
    fixture.componentRef.setInput('draft', draft);
    await settle();
  };
  const textarea = () => host.querySelector<HTMLTextAreaElement>('textarea');
  const dateInput = () => host.querySelector<HTMLInputElement>('input.mat-datepicker-input');
  const sendButton = () =>
    host.querySelector<HTMLButtonElement>('mat-dialog-actions button:last-of-type');
  const isSendDisabled = () => sendButton()?.getAttribute('aria-disabled') === 'true';
  const notes = () =>
    Array.from(host.querySelectorAll('.reply-note')).map(note => note.textContent?.trim());

  const write = async (text: string) => {
    textarea()!.value = text;
    textarea()!.dispatchEvent(new Event('input'));
    await settle();
  };
  // Types a date and leaves the field, which is when the datepicker says a day was chosen.
  const chooseDate = async (value: string) => {
    dateInput()!.value = value;
    dateInput()!.dispatchEvent(new Event('input'));
    dateInput()!.dispatchEvent(new Event('change'));
    await settle();
  };

  beforeEach(async () => {
    close.mockReset();

    await TestBed.configureTestingModule({
      imports: [EcoAdminRequestReplyDialogComponent],
      providers: [
        provideTranslateService(),
        provideEcoAdminRequestsFormly(),
        { provide: MatDialogRef, useValue: { close } },
      ],
    }).compileComponents();

    TestBed.inject(TranslateService).use('ca');
    fixture = TestBed.createComponent(EcoAdminRequestReplyDialogComponent);
    host = fixture.nativeElement;
  });

  describe('a message', () => {
    const message = requestOf({
      type: 'CONTACT',
      user: '',
      message: 'Voldria saber si feu repartiment.',
    });

    it('quotes what the person wrote and says where the answer goes', async () => {
      await render(message);

      expect(host.querySelector('h2')?.textContent).toContain('requests.reply.title');
      expect(host.querySelector('.reply-message p')?.textContent).toContain(
        'Voldria saber si feu repartiment.'
      );
      expect(host.querySelector('.reply-message p')?.getAttribute('tabindex')).toBe('0');
      expect(host.querySelector('.reply-message p')?.getAttribute('lang')).toBe('ca');
      expect(notes()).toContain('requests.reply.toEmail');
      expect(dateInput()).toBeNull();
    });

    it('starts empty and cannot be sent until something is written', async () => {
      await render(message);

      expect(textarea()?.value).toBe('');
      expect(isSendDisabled()).toBe(true);

      await write('   ');

      expect(isSendDisabled()).toBe(true);

      sendButton()?.click();

      expect(close).not.toHaveBeenCalled();
    });

    it('closes with the answer, trimmed, and no day', async () => {
      await render(message);
      await write('  Sí, els divendres.  ');

      expect(isSendDisabled()).toBe(false);

      sendButton()?.click();

      expect(close).toHaveBeenCalledWith({ text: 'Sí, els divendres.', plannedDay: null });
    });
  });

  describe('an account deletion', () => {
    it('starts from the acknowledgment in the language of the requester', async () => {
      await render(requestOf({ language: 'es' }));

      expect(textarea()?.value).toBe(ecoAdminReplyTemplate('acknowledgment', 'es', null));
      expect(notes()).toContain('requests.reply.toAccount');
      expect(notes()).toContain('requests.reply.languageNote');
      expect(host.querySelector('.reply-message')).toBeNull();
      expect(isSendDisabled()).toBe(false);
    });

    it('says nothing about the language when it is the one of the panel', async () => {
      await render(requestOf());

      expect(notes()).not.toContain('requests.reply.languageNote');
    });

    it('answers at the address of the request when no account is linked', async () => {
      await render(requestOf({ user: '' }));

      expect(notes()).toContain('requests.reply.toEmail');
    });

    it('writes the chosen day into an untouched text and closes with it', async () => {
      await render(requestOf());
      await chooseDate('15/01/2099');

      expect(textarea()?.value).toBe(ecoAdminReplyTemplate('acknowledgment', 'ca', '2099-01-15'));
      expect(notes()).not.toContain('requests.reply.dayNotInText');

      await chooseDate('20/01/2099');

      expect(textarea()?.value).toContain('20 de gener de 2099');

      sendButton()?.click();

      expect(close).toHaveBeenCalledWith({
        text: ecoAdminReplyTemplate('acknowledgment', 'ca', '2099-01-20'),
        plannedDay: '2099-01-20',
      });
    });

    it('swaps the date inside an edited text that still states it', async () => {
      await render(requestOf());
      await chooseDate('15/01/2099');
      await write('Hola Anna. Ho farem el 15 de gener de 2099.');
      await chooseDate('20/01/2099');

      expect(textarea()?.value).toBe('Hola Anna. Ho farem el 20 de gener de 2099.');
    });

    it('leaves an edited text without the date alone, and says the mail states it', async () => {
      await render(requestOf());
      await write('Hola Anna. Ho farem aviat.');
      await chooseDate('15/01/2099');

      expect(textarea()?.value).toBe('Hola Anna. Ho farem aviat.');
      expect(notes()).toContain('requests.reply.dayNotInText');
    });

    it('refuses a day that has passed', async () => {
      await render(requestOf());
      await chooseDate('15/01/2020');

      expect(isSendDisabled()).toBe(true);
    });

    it('opens again with what was written before', async () => {
      await render(requestOf(), { text: 'Hola Anna, rebuda.', plannedDay: '2099-03-01' });

      expect(textarea()?.value).toBe('Hola Anna, rebuda.');
      expect(dateInput()?.value).toBe('01/03/2099');
      expect(isSendDisabled()).toBe(false);
    });
  });

  describe('a new date for a deletion already answered', () => {
    const replied = requestOf({
      reply: 'Rebuda.',
      repliedAt: '2026-12-03 10:00:00.000Z',
      plannedExecutionAt: '2099-01-15 12:00:00.000Z',
    });

    it('asks for the day before it has anything to send', async () => {
      await render(replied);

      expect(host.querySelector('h2')?.textContent).toContain('requests.reply.newDateTitle');
      expect(textarea()?.value).toBe('');
      expect(isSendDisabled()).toBe(true);

      await chooseDate('20/02/2099');

      expect(textarea()?.value).toBe(ecoAdminReplyTemplate('newDate', 'ca', '2099-02-20'));
      expect(isSendDisabled()).toBe(false);
    });

    it('cannot send the reply and the day the request already has', async () => {
      await render(replied);
      await write('Rebuda.');
      await chooseDate('15/01/2099');

      expect(isSendDisabled()).toBe(true);

      await chooseDate('16/01/2099');

      expect(isSendDisabled()).toBe(false);
    });
  });

  it('has no accessibility violations', async () => {
    await render(requestOf());

    expect(await axe(host)).toHaveNoViolations();

    fixture = TestBed.createComponent(EcoAdminRequestReplyDialogComponent);
    host = fixture.nativeElement;
    await render(requestOf({ type: 'CONTACT', message: 'Hola.', language: 'en' }));

    expect(await axe(host)).toHaveNoViolations();
  });
});
