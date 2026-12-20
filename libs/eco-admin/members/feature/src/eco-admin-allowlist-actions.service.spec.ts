import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideTranslateService } from '@ngx-translate/core';
import { ecoMemberAllowlistEntryOf } from '@plastik/eco-admin/members/data-access/testing';
import { firstValueFrom, Subject } from 'rxjs';

import {
  ECO_ADMIN_ALLOWLIST_NOTICE_MS,
  EcoAdminAllowlistActionsService,
} from './eco-admin-allowlist-actions.service';
import { EcoAdminAllowlistAddDialogComponent } from './eco-admin-allowlist-add-dialog.component';
import {
  EcoAdminAllowlistRowAction,
  EcoAdminAllowlistRowDialogComponent,
} from './eco-admin-allowlist-row-dialog.component';
import { ecoAdminAllowlistRow } from './eco-admin-allowlist-view';

registerLocaleData(localeCa);

describe('EcoAdminAllowlistActionsService', () => {
  let closed: Subject<unknown>;
  const openDialog = vi.fn();
  const setInput = vi.fn();
  const openSnack = vi.fn();
  const row = ecoAdminAllowlistRow(ecoMemberAllowlistEntryOf('a1'), 'ca');

  const service = () => TestBed.inject(EcoAdminAllowlistActionsService);
  // Closes the dialog that is open with a result.
  const closeWith = (result: unknown) => {
    closed.next(result);
    closed.complete();
  };
  const notice = { duration: ECO_ADMIN_ALLOWLIST_NOTICE_MS, politeness: 'polite' };

  beforeEach(() => {
    closed = new Subject();
    setInput.mockReset();
    openSnack.mockReset();
    openDialog.mockReset().mockImplementation(() => ({
      componentRef: { setInput },
      afterClosed: () => closed.asObservable(),
    }));

    TestBed.configureTestingModule({
      providers: [
        EcoAdminAllowlistActionsService,
        provideTranslateService(),
        { provide: MatDialog, useValue: { open: openDialog } },
        { provide: MatSnackBar, useValue: { open: openSnack } },
      ],
    });
  });

  describe('adding', () => {
    it('opens the add dialog on its field, with the form pieces of its own injector', () => {
      service().add();

      expect(openDialog).toHaveBeenCalledWith(EcoAdminAllowlistAddDialogComponent, {
        injector: TestBed.inject(Injector),
        width: '480px',
        disableClose: true,
        autoFocus: 'textarea',
      });
    });

    it('says how many addresses went in, and tells the list', async () => {
      const added = vi.fn();
      const count = firstValueFrom(service().add());

      service().added$.subscribe(added);
      closeWith(3);

      expect(await count).toBe(3);
      expect(openSnack).toHaveBeenCalledWith('allowlist.snackbar.added', undefined, notice);
      expect(added).toHaveBeenCalledTimes(1);
    });

    it('says so when every address was on the list already', async () => {
      const added = vi.fn();
      const count = firstValueFrom(service().add());

      service().added$.subscribe(added);
      closeWith(0);

      expect(await count).toBe(0);
      expect(openSnack).toHaveBeenCalledWith('allowlist.snackbar.noneAdded', undefined, notice);
      expect(added).not.toHaveBeenCalled();
    });

    it('says nothing when the dialog was cancelled', async () => {
      const count = firstValueFrom(service().add());

      closeWith(undefined);

      expect(await count).toBe(0);
      expect(openSnack).not.toHaveBeenCalled();
    });

    it('works with nobody listening for its result', () => {
      service().add();
      closeWith(2);

      expect(openSnack).toHaveBeenCalledTimes(1);
    });
  });

  describe('a write to a row', () => {
    it.each<[EcoAdminAllowlistRowAction, string]>([
      ['revoke', 'first-tabbable'],
      ['restore', 'first-tabbable'],
      ['delete', 'first-tabbable'],
      ['note', 'textarea'],
    ])(
      'opens the dialog of %s, focused on %s, and keeps the focus for the page',
      (action, focus) => {
        service().write(action, row);

        expect(openDialog).toHaveBeenCalledWith(EcoAdminAllowlistRowDialogComponent, {
          injector: TestBed.inject(Injector),
          width: '460px',
          disableClose: true,
          autoFocus: focus,
          restoreFocus: false,
        });
        expect(setInput).toHaveBeenCalledWith('action', action);
        expect(setInput).toHaveBeenCalledWith('row', row);
      }
    );

    it.each<[EcoAdminAllowlistRowAction, string]>([
      ['revoke', 'allowlist.snackbar.revoked'],
      ['restore', 'allowlist.snackbar.restored'],
      ['delete', 'allowlist.snackbar.deleted'],
      ['note', 'allowlist.snackbar.noteSaved'],
    ])('says what %s did once it is through', async (action, key) => {
      const result = firstValueFrom(service().write(action, row), { defaultValue: undefined });

      closeWith('done');

      expect(await result).toBe('done');
      expect(openSnack).toHaveBeenCalledWith(key, undefined, notice);
    });

    it.each(['refreshed', undefined])('says nothing when it closed with %s', async closedWith => {
      const result = firstValueFrom(service().write('revoke', row), { defaultValue: undefined });

      closeWith(closedWith);

      expect(await result).toBe(closedWith);
      expect(openSnack).not.toHaveBeenCalled();
    });
  });
});
