import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoMemberAllowlistEntry } from '@plastik/eco/entities';
import {
  ecoAdminAllowlistStore,
  EcoAdminAllowlistWriteResult,
} from '@plastik/eco-admin/members/data-access';
import {
  ecoMemberAllowlistEntryOf,
  mockEcoAdminAllowlistStore,
} from '@plastik/eco-admin/members/data-access/testing';
import { Subject } from 'rxjs';
import { axe } from 'vitest-axe';

import {
  EcoAdminAllowlistRowAction,
  EcoAdminAllowlistRowDialogComponent,
} from './eco-admin-allowlist-row-dialog.component';
import { ecoAdminAllowlistRow } from './eco-admin-allowlist-view';
import { provideEcoAdminMembersFormly } from './eco-admin-members-formly.providers';

registerLocaleData(localeCa);

describe('EcoAdminAllowlistRowDialogComponent', () => {
  let store: ReturnType<typeof mockEcoAdminAllowlistStore>;
  let fixture: ComponentFixture<EcoAdminAllowlistRowDialogComponent>;
  let host: HTMLElement;
  let keydowns: Subject<KeyboardEvent>;
  let backdropClicks: Subject<MouseEvent>;
  const close = vi.fn();

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const render = async (
    action: EcoAdminAllowlistRowAction,
    overrides: Partial<EcoMemberAllowlistEntry> = {}
  ) => {
    fixture.componentRef.setInput('action', action);
    fixture.componentRef.setInput(
      'row',
      ecoAdminAllowlistRow(ecoMemberAllowlistEntryOf('a1', overrides), 'ca')
    );
    await settle();
  };
  const title = () => host.querySelector('h2')?.textContent?.trim();
  const buttons = () =>
    Array.from(host.querySelectorAll<HTMLButtonElement>('mat-dialog-actions button'));
  const labels = () => buttons().map(button => button.textContent?.trim());
  const primary = () => buttons().at(-1) as HTMLButtonElement;
  const isOff = (button: HTMLButtonElement) => button.getAttribute('aria-disabled') === 'true';
  const alert = () => host.querySelector('[role="alert"]')?.textContent?.trim();
  const textarea = () => host.querySelector<HTMLTextAreaElement>('textarea');
  const write = async (text: string) => {
    textarea()!.value = text;
    textarea()!.dispatchEvent(new Event('input'));
    await settle();
  };
  const pressEscape = async (init: KeyboardEventInit = {}) => {
    keydowns.next(new KeyboardEvent('keydown', { key: 'Escape', ...init }));
    await settle();
  };
  // A write that stays out until the test answers it.
  const hold = (method: 'revoke' | 'restore' | 'remove' | 'saveNotes') => {
    let answer: (result: EcoAdminAllowlistWriteResult) => void = () => undefined;

    store[method].mockReturnValue(
      new Promise<EcoAdminAllowlistWriteResult>(resolve => (answer = resolve))
    );

    return (result: EcoAdminAllowlistWriteResult) => answer(result);
  };

  beforeEach(async () => {
    store = mockEcoAdminAllowlistStore();
    keydowns = new Subject();
    backdropClicks = new Subject();
    close.mockReset();

    await TestBed.configureTestingModule({
      imports: [EcoAdminAllowlistRowDialogComponent],
      providers: [
        provideTranslateService(),
        provideEcoAdminMembersFormly(),
        { provide: ecoAdminAllowlistStore, useValue: store },
        {
          provide: MatDialogRef,
          useValue: {
            close,
            keydownEvents: () => keydowns.asObservable(),
            backdropClick: () => backdropClicks.asObservable(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoAdminAllowlistRowDialogComponent);
    host = fixture.nativeElement;
  });

  describe('a confirm', () => {
    it('revokes the invitation, naming its stored address, and closes when it is through', async () => {
      await render('revoke');

      expect(title()).toBe('allowlist.confirm.revoke.title');
      expect(host.querySelector('.row-dialog-body')?.textContent).toContain(
        'allowlist.confirm.revoke.body'
      );
      expect(labels()).toEqual(['allowlist.dialog.cancel', 'allowlist.confirm.revoke.confirm']);

      primary().click();
      await settle();

      expect(store.revoke).toHaveBeenCalledWith({ id: 'a1', email: 'a1@example.test' });
      expect(close).toHaveBeenCalledWith('done');
    });

    it('restores a revoked invitation', async () => {
      await render('restore', { revoked: true });

      expect(title()).toBe('allowlist.confirm.restore.title');

      primary().click();
      await settle();

      expect(store.restore).toHaveBeenCalledWith('a1');
      expect(close).toHaveBeenCalledWith('done');
    });

    it('deletes the address, on a button drawn as destructive', async () => {
      await render('delete');

      expect(title()).toBe('allowlist.confirm.delete.title');
      expect(host.querySelector('.row-dialog-body')?.textContent).toContain(
        'allowlist.confirm.delete.body'
      );
      expect(primary().classList).toContain('is-destructive');

      primary().click();
      await settle();

      expect(store.remove).toHaveBeenCalledWith('a1');
      expect(close).toHaveBeenCalledWith('done');
    });

    it('draws no other action as destructive', async () => {
      await render('revoke');

      expect(primary().classList).not.toContain('is-destructive');
    });

    it('does not suggest revoking a used invitation whose account is gone', async () => {
      await render('delete', { usedAt: '2026-08-14 18:05:00.000Z', user: '' });

      expect(host.querySelector('.row-dialog-body')?.textContent).toContain(
        'allowlist.confirm.delete.bodyConsumed'
      );
    });

    it('stays, with both buttons off, until the server answers', async () => {
      const answer = hold('revoke');

      await render('revoke');
      primary().click();
      await settle();

      expect(host.querySelector('mat-progress-bar')).not.toBeNull();
      expect(host.querySelector('[role="status"]')?.textContent).toContain(
        'allowlist.dialog.saving'
      );
      expect(buttons().every(isOff)).toBe(true);

      await pressEscape();
      backdropClicks.next(new MouseEvent('click'));
      primary().click();
      await settle();

      expect(close).not.toHaveBeenCalled();
      expect(store.revoke).toHaveBeenCalledTimes(1);

      answer('done');
      await settle();

      expect(close).toHaveBeenCalledWith('done');
    });

    it('says a refused write in an alert and sends it again on «Reintenta»', async () => {
      store.revoke.mockResolvedValueOnce('error');
      await render('revoke');

      expect(alert()).toBe('');

      primary().click();
      await settle();

      expect(alert()).toBe('allowlist.dialog.error');
      expect(labels()).toEqual(['allowlist.dialog.cancel', 'allowlist.dialog.retry']);
      expect(close).not.toHaveBeenCalled();

      primary().click();
      await settle();

      expect(store.revoke).toHaveBeenCalledTimes(2);
      expect(close).toHaveBeenCalledWith('done');
    });

    it('says when a write could not be confirmed, and lets it be sent again', async () => {
      store.remove.mockResolvedValueOnce('unconfirmed');
      await render('delete');
      primary().click();
      await settle();

      expect(alert()).toBe('allowlist.dialog.unconfirmed');
      expect(labels()).toEqual(['allowlist.dialog.cancel', 'allowlist.dialog.retry']);
    });

    it('ends on «Actualitza» when the row changed first, and reads the list again', async () => {
      store.remove.mockResolvedValueOnce('conflict');
      await render('delete');
      primary().click();
      await settle();

      expect(title()).toBe('allowlist.conflict.title');
      expect(alert()).toBe('allowlist.conflict.body');
      expect(host.querySelector('.row-dialog-body')?.textContent).not.toContain(
        'allowlist.confirm.delete.body'
      );
      expect(labels()).toEqual(['allowlist.conflict.refresh']);
      expect(primary().classList).not.toContain('is-destructive');

      primary().click();
      await settle();

      expect(store.remove).toHaveBeenCalledTimes(1);
      expect(store.reload).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalledWith('refreshed');
    });

    it('says when the person signed up while the invitation was being revoked', async () => {
      store.revoke.mockResolvedValueOnce('usedMeanwhile');
      await render('revoke');
      primary().click();
      await settle();

      expect(title()).toBe('allowlist.usedMeanwhile.title');
      expect(alert()).toBe('allowlist.usedMeanwhile.body');
      expect(labels()).toEqual(['allowlist.conflict.refresh']);
    });

    it('reads the list again when a changed row is left with Escape', async () => {
      store.revoke.mockResolvedValueOnce('conflict');
      await render('revoke');
      primary().click();
      await settle();
      await pressEscape();

      expect(store.reload).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalledWith('refreshed');
    });

    it('closes with nothing on «Cancel·la», on Escape and on the backdrop', async () => {
      await render('revoke');

      buttons()[0].click();
      await pressEscape();
      backdropClicks.next(new MouseEvent('click'));

      expect(close).toHaveBeenCalledTimes(3);
      expect(close).toHaveBeenCalledWith();
      expect(store.revoke).not.toHaveBeenCalled();
    });

    it('leaves Escape with a modifier to the browser', async () => {
      await render('revoke');
      await pressEscape({ shiftKey: true });

      expect(close).not.toHaveBeenCalled();
    });

    it('has no accessibility violations, before and after a conflict', async () => {
      store.revoke.mockResolvedValueOnce('conflict');
      await render('revoke');

      expect(await axe(host)).toHaveNoViolations();

      primary().click();
      await settle();

      expect(await axe(host)).toHaveNoViolations();
    });
  });

  describe('the note', () => {
    it('starts from the stored note, with its reminder and its count', async () => {
      await render('note', { notes: 'Assemblea de novembre' });

      expect(title()).toBe('allowlist.note.title');
      expect(textarea()?.value).toBe('Assemblea de novembre');
      expect(textarea()?.getAttribute('maxlength')).toBe('140');
      expect(host.querySelector('mat-form-field')?.textContent).toContain('allowlist.note.hint');
      expect(host.querySelector('mat-form-field')?.textContent).toContain('21/140');
      expect(labels()).toEqual(['allowlist.dialog.cancel', 'allowlist.note.save']);
    });

    it('cannot be saved while it reads as it did', async () => {
      await render('note', { notes: 'Assemblea' });

      expect(isOff(primary())).toBe(true);

      await write('  Assemblea  ');

      expect(isOff(primary())).toBe(true);

      primary().click();
      await settle();

      expect(store.saveNotes).not.toHaveBeenCalled();
    });

    it('saves what was typed and closes', async () => {
      await render('note');
      await write('Convidada per la Marta');

      expect(isOff(primary())).toBe(false);

      primary().click();
      await settle();

      expect(store.saveNotes).toHaveBeenCalledWith('a1', 'Convidada per la Marta');
      expect(close).toHaveBeenCalledWith('done');
    });

    it('saves an emptied note', async () => {
      await render('note', { notes: 'Assemblea' });
      await write('');
      primary().click();
      await settle();

      expect(store.saveNotes).toHaveBeenCalledWith('a1', '');
    });

    it('keeps what was typed when the save is refused', async () => {
      store.saveNotes.mockResolvedValueOnce('error');
      await render('note');
      await write('Convidada per la Marta');
      primary().click();
      await settle();

      expect(alert()).toBe('allowlist.dialog.error');
      expect(textarea()?.value).toBe('Convidada per la Marta');

      primary().click();
      await settle();

      expect(store.saveNotes).toHaveBeenCalledTimes(2);
      expect(close).toHaveBeenCalledWith('done');
    });

    it('is not thrown away by the backdrop once changed, but Escape still closes', async () => {
      await render('note');
      backdropClicks.next(new MouseEvent('click'));

      expect(close).toHaveBeenCalledTimes(1);

      await write('Convidada per la Marta');
      backdropClicks.next(new MouseEvent('click'));

      expect(close).toHaveBeenCalledTimes(1);

      await pressEscape();

      expect(close).toHaveBeenCalledTimes(2);
    });

    it('has no accessibility violations', async () => {
      await render('note', { notes: 'Assemblea' });

      expect(await axe(host)).toHaveNoViolations();
    });
  });
});
