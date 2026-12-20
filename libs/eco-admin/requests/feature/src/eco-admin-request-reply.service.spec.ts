import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideTranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access';
import { mockEcoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access/testing';
import { firstValueFrom, of, Subject } from 'rxjs';

import { EcoAdminRequestFailureDialogComponent } from './eco-admin-request-failure-dialog.component';
import { EcoAdminRequestReplyDialogComponent } from './eco-admin-request-reply-dialog.component';
import { EcoAdminRequestReplyService } from './eco-admin-request-reply.service';

const message = { id: 'm1', type: 'CONTACT', name: 'Mar' } as EcoTenantRequest;
const deletion = { id: 'd1', type: 'ACCOUNT_DELETION', name: 'Pau' } as EcoTenantRequest;

describe('EcoAdminRequestReplyService', () => {
  let store: ReturnType<typeof mockEcoAdminRequestsStore>;
  let snackClosed: Subject<{ dismissedByAction: boolean }>;
  let keydowns: Subject<KeyboardEvent>;
  /** What the reply dialog closes with, and what the failure dialog closes with. */
  let written: { text: string; plannedDay: string | null } | undefined;
  let wantsBack: boolean | undefined;
  const openSnack = vi.fn();
  const setMessageKey = vi.fn();
  const user = signal<{ id: string } | null>({ id: 'admin-1' });
  const openDialog = vi.fn();
  const setInput = vi.fn();
  const closeDialog = vi.fn();
  const injector = Injector.create({ providers: [] });

  const flush = () => new Promise(resolve => setTimeout(resolve));
  const service = () => TestBed.inject(EcoAdminRequestReplyService);
  const reply = (request: EcoTenantRequest) => firstValueFrom(service().open(request, injector));
  const replyDialogCalls = () =>
    openDialog.mock.calls.filter(
      ([component]) => component === EcoAdminRequestReplyDialogComponent
    );

  beforeEach(() => {
    store = mockEcoAdminRequestsStore();
    snackClosed = new Subject();
    keydowns = new Subject();
    written = { text: 'Obrim els divendres.', plannedDay: null };
    wantsBack = undefined;
    user.set({ id: 'admin-1' });
    setMessageKey.mockReset();
    openSnack.mockReset().mockReturnValue({
      instance: { messageKey: { set: setMessageKey } },
      afterDismissed: () => snackClosed.asObservable(),
      dismiss: vi.fn(),
    });
    setInput.mockReset();
    closeDialog.mockReset();
    openDialog.mockReset().mockImplementation((component: unknown) => ({
      componentRef: { setInput },
      keydownEvents: () => keydowns.asObservable(),
      close: closeDialog,
      afterClosed: () =>
        of(component === EcoAdminRequestReplyDialogComponent ? written : wantsBack),
    }));

    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: ecoAdminRequestsStore, useValue: store },
        { provide: pocketBaseUserProfileStore, useValue: { user } },
        { provide: MatSnackBar, useValue: { openFromComponent: openSnack } },
        { provide: MatDialog, useValue: { open: openDialog } },
      ],
    });
  });

  it('opens the dialog with the request, over the injector of the route', async () => {
    await reply(message);

    expect(openDialog).toHaveBeenCalledWith(
      EcoAdminRequestReplyDialogComponent,
      expect.objectContaining({ injector, disableClose: true })
    );
    expect(setInput).toHaveBeenCalledWith('request', message);
    expect(setInput).toHaveBeenCalledWith('draft', null);
  });

  it('opens a message on the field to write in, and a deletion on its first field', async () => {
    await reply(message);

    expect(openDialog).toHaveBeenLastCalledWith(
      EcoAdminRequestReplyDialogComponent,
      expect.objectContaining({ autoFocus: 'textarea' })
    );

    await reply(deletion);

    expect(openDialog).toHaveBeenLastCalledWith(
      EcoAdminRequestReplyDialogComponent,
      expect.objectContaining({ autoFocus: 'first-tabbable' })
    );
  });

  it('closes on Escape, though the backdrop does not close it', async () => {
    await reply(message);

    keydowns.next(new KeyboardEvent('keydown', { key: 'Escape', shiftKey: true }));
    expect(closeDialog).not.toHaveBeenCalled();

    keydowns.next(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(closeDialog).not.toHaveBeenCalled();

    keydowns.next(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeDialog).toHaveBeenCalledTimes(1);
  });

  it('holds nothing when the dialog is cancelled', async () => {
    written = undefined;

    await expect(reply(message)).resolves.toBe(false);

    expect(store.hold).not.toHaveBeenCalled();
    expect(openSnack).not.toHaveBeenCalled();
  });

  it('takes an answered message out of the list while the snackbar offers undo', async () => {
    await expect(reply(message)).resolves.toBe(true);

    expect(store.hold).toHaveBeenCalledWith('m1');
    expect(store.holdInPlace).not.toHaveBeenCalled();
    expect(setMessageKey.mock.calls[0][0]).toBe('requests.snackbar.replySaved');
    expect(store.reply).not.toHaveBeenCalled();
  });

  it('leaves an answered account deletion in its list, marked', async () => {
    written = { text: 'Rebuda.', plannedDay: '2027-01-15' };
    await reply(deletion);

    expect(store.holdInPlace).toHaveBeenCalledWith('d1');
    expect(store.hold).not.toHaveBeenCalled();
  });

  it('undoing writes nothing and brings the text back the next time', async () => {
    await reply(message);
    snackClosed.next({ dismissedByAction: true });
    await flush();

    expect(store.release).toHaveBeenCalledWith('m1');
    expect(store.reply).not.toHaveBeenCalled();

    await reply(message);

    expect(setInput).toHaveBeenLastCalledWith('draft', {
      text: 'Obrim els divendres.',
      plannedDay: null,
    });
  });

  it('writes the reply once the snackbar closes, and forgets the text', async () => {
    await reply(message);
    snackClosed.next({ dismissedByAction: false });
    await flush();

    expect(store.reply).toHaveBeenCalledWith(
      message,
      { text: 'Obrim els divendres.', plannedDay: null },
      false
    );
    expect(replyDialogCalls()).toHaveLength(1);

    await reply(message);

    expect(setInput).toHaveBeenLastCalledWith('draft', null);
  });

  it('lets the reply outlive the page when the page closes meanwhile', async () => {
    await reply(message);
    window.dispatchEvent(new Event('pagehide'));
    await flush();

    expect(store.reply).toHaveBeenCalledWith(message, expect.anything(), true);
  });

  it('says why a reply failed and opens the dialog again with the text', async () => {
    const fresh = { ...deletion, updated: 'later' } as EcoTenantRequest;

    written = { text: 'Rebuda.', plannedDay: '2027-01-15' };
    wantsBack = true;
    store.reply.mockResolvedValue('mailDown');
    store.pending.set([fresh]);

    await reply(deletion);
    snackClosed.next({ dismissedByAction: false });
    await flush();

    expect(openDialog).toHaveBeenCalledWith(
      EcoAdminRequestFailureDialogComponent,
      expect.objectContaining({ role: 'alertdialog' })
    );
    expect(setInput).toHaveBeenCalledWith('action', 'reply');
    expect(setInput).toHaveBeenCalledWith('result', 'mailDown');
    expect(replyDialogCalls()).toHaveLength(2);
    // As the lists hold it now, with what was written.
    expect(setInput).toHaveBeenCalledWith('request', fresh);
    expect(setInput).toHaveBeenCalledWith('draft', { text: 'Rebuda.', plannedDay: '2027-01-15' });
  });

  it('keeps the text of a failed reply even when the failure dialog is just closed', async () => {
    store.reply.mockResolvedValue('tooMany');

    await reply(message);
    snackClosed.next({ dismissedByAction: false });
    await flush();

    expect(replyDialogCalls()).toHaveLength(1);

    await reply(message);

    expect(setInput).toHaveBeenLastCalledWith('draft', {
      text: 'Obrim els divendres.',
      plannedDay: null,
    });
  });

  it('never offers the text to another administrator who signs in', async () => {
    await reply(message);
    snackClosed.next({ dismissedByAction: true });
    await flush();
    user.set({ id: 'admin-2' });

    await reply(message);

    expect(setInput).toHaveBeenLastCalledWith('draft', null);
  });

  it('says a failure, with no way back, when the session was closed meanwhile', async () => {
    wantsBack = true;
    store.reply.mockResolvedValue('mailDown');

    await reply(message);
    user.set(null);
    snackClosed.next({ dismissedByAction: false });
    await flush();

    expect(setInput).toHaveBeenCalledWith('canGoBack', false);
    expect(replyDialogCalls()).toHaveLength(1);
  });

  it('forgets the text when the mail went out and a retry would mail twice', async () => {
    store.reply.mockResolvedValue('sentNotSaved');

    await reply(message);
    snackClosed.next({ dismissedByAction: false });
    await flush();

    expect(setInput).toHaveBeenCalledWith('result', 'sentNotSaved');

    await reply(message);

    expect(setInput).toHaveBeenLastCalledWith('draft', null);
  });
});
