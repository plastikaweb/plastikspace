import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access';
import { mockEcoAdminRequestsStore } from '@plastik/eco-admin/requests/data-access/testing';
import { Subject } from 'rxjs';

import { EcoAdminRequestConflictDialogComponent } from './eco-admin-request-conflict-dialog.component';
import {
  ECO_ADMIN_UNDO_DURATION,
  EcoAdminRequestDismissService,
} from './eco-admin-request-dismiss.service';

const request = { id: 'r1', type: 'SIGNUP', name: 'Anna' } as EcoTenantRequest;
const rgpd = { id: 'r2', type: 'ACCOUNT_DELETION', name: 'Pau' } as EcoTenantRequest;

describe('EcoAdminRequestDismissService', () => {
  let store: ReturnType<typeof mockEcoAdminRequestsStore>;
  let closed: Subject<{ dismissedByAction: boolean }>;
  const open = vi.fn();
  const openDialog = vi.fn();
  const setInput = vi.fn();

  const flush = () => new Promise(resolve => setTimeout(resolve));

  beforeEach(() => {
    store = mockEcoAdminRequestsStore();
    closed = new Subject();
    open.mockReset().mockReturnValue({ afterDismissed: () => closed.asObservable() });
    openDialog.mockReset().mockReturnValue({ componentRef: { setInput } });
    setInput.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: ecoAdminRequestsStore, useValue: store },
        { provide: MatSnackBar, useValue: { open } },
        { provide: MatDialog, useValue: { open: openDialog } },
      ],
    });
  });

  const service = () => TestBed.inject(EcoAdminRequestDismissService);

  it('holds the request and offers to undo for six seconds', () => {
    service().dismiss(request, { reason: '', shouldSendReply: false });

    expect(store.hold).toHaveBeenCalledWith('r1');
    expect(open).toHaveBeenCalledWith('requests.snackbar.dismissed', 'requests.snackbar.undo', {
      duration: ECO_ADMIN_UNDO_DURATION,
      politeness: 'polite',
    });
    expect(store.dismiss).not.toHaveBeenCalled();
  });

  it('says the reply goes out when there is one', () => {
    service().dismiss(request, { reason: 'Duplicada', shouldSendReply: true });
    service().dismiss(rgpd, { reason: 'No és sòcia', shouldSendReply: true });

    expect(open.mock.calls.map(call => call[0])).toEqual([
      'requests.snackbar.dismissedWithReply',
      'requests.snackbar.dismissedRgpd',
    ]);
  });

  it('undoing puts the request back and writes nothing', async () => {
    service().dismiss(request, { reason: '', shouldSendReply: false });
    closed.next({ dismissedByAction: true });
    await flush();

    expect(store.release).toHaveBeenCalledWith('r1');
    expect(store.dismiss).not.toHaveBeenCalled();
  });

  it('writes the dismissal once the snackbar closes without undo', async () => {
    const dismissal = { reason: 'Duplicada', shouldSendReply: false };

    service().dismiss(request, dismissal);
    closed.next({ dismissedByAction: false });
    await flush();

    expect(store.dismiss).toHaveBeenCalledWith(request, dismissal);
    expect(openDialog).not.toHaveBeenCalled();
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

  it('says so when the write fails', async () => {
    store.dismiss.mockResolvedValue('error');

    service().dismiss(request, { reason: '', shouldSendReply: false });
    closed.next({ dismissedByAction: false });
    await flush();

    expect(open).toHaveBeenLastCalledWith('requests.snackbar.failed', undefined, {
      duration: ECO_ADMIN_UNDO_DURATION,
      politeness: 'assertive',
    });
  });
});
