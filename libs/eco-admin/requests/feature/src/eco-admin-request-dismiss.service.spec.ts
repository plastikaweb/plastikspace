import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access';
import { mockEcoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access/testing';
import { firstValueFrom, of, Subject } from 'rxjs';

import { EcoAdminRequestConflictDialogComponent } from './eco-admin-request-conflict-dialog.component';
import { EcoAdminRequestDiscardDialogComponent } from './eco-admin-request-discard-dialog.component';
import { EcoAdminRequestDismissService } from './eco-admin-request-dismiss.service';
import { EcoAdminRequestFailureDialogComponent } from './eco-admin-request-failure-dialog.component';
import { EcoAdminUndoSnackBarComponent } from './eco-admin-undo-snack-bar.component';

const request = { id: 'r1', type: 'SIGNUP', name: 'Anna' } as EcoTenantRequest;
const rgpd = { id: 'r2', type: 'ACCOUNT_DELETION', name: 'Pau' } as EcoTenantRequest;
const message = { id: 'r3', type: 'CONTACT', name: 'Mar' } as EcoTenantRequest;

describe('EcoAdminRequestDismissService', () => {
  let store: ReturnType<typeof mockEcoAdminRequestsStore>;
  let closed: Subject<{ dismissedByAction: boolean }>;
  /** What the dialog on screen closes with. */
  let dialogResult: unknown;
  const open = vi.fn();
  const setMessageKey = vi.fn();
  const openDialog = vi.fn();
  const setInput = vi.fn();
  const user = signal<{ id: string } | null>({ id: 'admin-1' });

  const flush = () => new Promise(resolve => setTimeout(resolve));

  beforeEach(() => {
    store = mockEcoAdminRequestsStore();
    closed = new Subject();
    dialogResult = undefined;
    user.set({ id: 'admin-1' });
    setMessageKey.mockReset();
    open.mockReset().mockReturnValue({
      instance: { messageKey: { set: setMessageKey } },
      afterDismissed: () => closed.asObservable(),
      dismiss: vi.fn(),
    });
    openDialog.mockReset().mockImplementation(() => ({
      componentRef: { setInput },
      afterClosed: () => of(dialogResult),
    }));
    setInput.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: ecoAdminRequestsStore, useValue: store },
        { provide: pocketBaseUserProfileStore, useValue: { user } },
        { provide: MatSnackBar, useValue: { openFromComponent: open } },
        { provide: MatDialog, useValue: { open: openDialog } },
      ],
    });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    vi.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue('/sol-licituds/r2');
  });

  const service = () => TestBed.inject(EcoAdminRequestDismissService);

  it('holds the request and offers to undo', () => {
    service().dismiss(request, { reason: '', shouldSendReply: false });

    expect(store.hold).toHaveBeenCalledWith('r1');
    expect(open).toHaveBeenCalledWith(EcoAdminUndoSnackBarComponent, { politeness: 'polite' });
    expect(setMessageKey).toHaveBeenCalledWith('requests.snackbar.dismissed');
    expect(store.dismiss).not.toHaveBeenCalled();
  });

  it('says the reply goes out when there is one, and names a message as one', () => {
    service().dismiss(request, { reason: 'Duplicada', shouldSendReply: true });
    service().dismiss(rgpd, { reason: 'No és sòcia', shouldSendReply: true });
    service().dismiss(message, { reason: '', shouldSendReply: false });

    expect(setMessageKey.mock.calls.map(call => call[0])).toEqual([
      'requests.snackbar.dismissedWithReply',
      'requests.snackbar.dismissedRgpd',
      'requests.snackbar.messageDismissed',
    ]);
  });

  it('undoing puts the request back, writes nothing and keeps the reason', async () => {
    const dismissal = { reason: 'No és sòcia', shouldSendReply: true };

    service().dismiss(rgpd, dismissal);
    closed.next({ dismissedByAction: true });
    await flush();

    expect(store.release).toHaveBeenCalledWith('r2');
    expect(store.dismiss).not.toHaveBeenCalled();
    expect(service().draftOf('r2')).toEqual(dismissal);
  });

  it('writes the dismissal once the snackbar closes without undo, and forgets the reason', async () => {
    const dismissal = { reason: 'Duplicada', shouldSendReply: false };

    service().dismiss(request, dismissal);
    closed.next({ dismissedByAction: false });
    await flush();

    expect(store.dismiss).toHaveBeenCalledWith(request, dismissal, false);
    expect(openDialog).not.toHaveBeenCalled();
    expect(service().draftOf('r1')).toBeNull();
  });

  it('lets the write outlive the page when the page closes meanwhile', async () => {
    service().dismiss(request, { reason: '', shouldSendReply: false });
    window.dispatchEvent(new Event('pagehide'));
    await flush();

    expect(store.dismiss).toHaveBeenCalledWith(request, expect.anything(), true);
  });

  it('tells who got there first when the server refuses the write', async () => {
    store.dismiss.mockResolvedValue('conflict');
    store.resolverName.mockResolvedValue('Laia');

    service().dismiss(request, { reason: '', shouldSendReply: false });
    closed.next({ dismissedByAction: false });
    await flush();

    expect(openDialog).toHaveBeenCalledWith(EcoAdminRequestConflictDialogComponent, {
      role: 'alertdialog',
      autoFocus: 'first-tabbable',
    });
    expect(setInput).toHaveBeenCalledWith('name', 'Laia');
  });

  it('says why a dismissal failed and goes back to it with the reason kept', async () => {
    const dismissal = { reason: 'Ja resposta', shouldSendReply: true };

    store.dismiss.mockResolvedValue('needsReason');
    dialogResult = true;

    service().dismiss(rgpd, dismissal);
    closed.next({ dismissedByAction: false });
    await flush();

    expect(openDialog).toHaveBeenCalledWith(
      EcoAdminRequestFailureDialogComponent,
      expect.objectContaining({ role: 'alertdialog' })
    );
    expect(setInput).toHaveBeenCalledWith('action', 'dismiss');
    expect(setInput).toHaveBeenCalledWith('result', 'needsReason');
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/sol-licituds/r2');
    expect(service().draftOf('r2')).toEqual(dismissal);
  });

  it('stays where the administrator is when the failure dialog is just closed', async () => {
    store.dismiss.mockResolvedValue('mailDown');

    service().dismiss(rgpd, { reason: 'No és sòcia', shouldSendReply: true });
    closed.next({ dismissedByAction: false });
    await flush();

    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
  });

  it('forgets the reason when the mail went out and a retry would mail twice', async () => {
    store.dismiss.mockResolvedValue('sentNotSaved');

    service().dismiss(rgpd, { reason: 'No és sòcia', shouldSendReply: true });
    closed.next({ dismissedByAction: false });
    await flush();

    expect(setInput).toHaveBeenCalledWith('result', 'sentNotSaved');
    expect(service().draftOf('r2')).toBeNull();
  });

  it('never offers the reason to another administrator who signs in', async () => {
    const dismissal = { reason: 'No és sòcia', shouldSendReply: true };

    service().dismiss(rgpd, dismissal);
    closed.next({ dismissedByAction: true });
    await flush();
    user.set({ id: 'admin-2' });

    expect(service().draftOf('r2')).toBeNull();

    user.set({ id: 'admin-1' });

    expect(service().draftOf('r2')).toEqual(dismissal);
  });

  it('says a failure, with no way back, when the session was closed meanwhile', async () => {
    store.dismiss.mockResolvedValue('mailDown');
    dialogResult = true;

    service().dismiss(rgpd, { reason: 'No és sòcia', shouldSendReply: true });
    user.set(null);
    closed.next({ dismissedByAction: false });
    await flush();

    expect(setInput).toHaveBeenCalledWith('result', 'mailDown');
    expect(setInput).toHaveBeenCalledWith('canGoBack', false);
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
  });

  describe('a message', () => {
    it('is held only after the light confirm', async () => {
      dialogResult = true;

      await expect(firstValueFrom(service().dismissMessage(message))).resolves.toBe(true);

      expect(openDialog).toHaveBeenCalledWith(
        EcoAdminRequestDiscardDialogComponent,
        expect.anything()
      );
      expect(setInput).toHaveBeenCalledWith('name', 'Mar');
      expect(store.hold).toHaveBeenCalledWith('r3');
      expect(setMessageKey.mock.calls[0][0]).toBe('requests.snackbar.messageDismissed');
    });

    it('stays when the confirm is cancelled', async () => {
      await expect(firstValueFrom(service().dismissMessage(message))).resolves.toBe(false);

      expect(store.hold).not.toHaveBeenCalled();
      expect(open).not.toHaveBeenCalled();
    });

    it('is dismissed with no reason and no reply', async () => {
      dialogResult = true;
      service().dismissMessage(message).subscribe();
      closed.next({ dismissedByAction: false });
      await flush();

      expect(store.dismiss).toHaveBeenCalledWith(
        message,
        { reason: '', shouldSendReply: false },
        false
      );
    });
  });
});
