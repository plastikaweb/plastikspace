import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';

import { EcoAdminDeferredWrites } from './eco-admin-deferred-writes.service';
import { EcoAdminUndoSnackBarComponent } from './eco-admin-undo-snack-bar.component';

describe('EcoAdminDeferredWrites', () => {
  let closed: Subject<{ dismissedByAction: boolean }>;
  const messageKey = signal('');
  const closeSnackBar = vi.fn();
  const openFromComponent = vi.fn();
  const undo = vi.fn();
  const write = vi.fn();

  const defer = () =>
    TestBed.inject(EcoAdminDeferredWrites).defer({
      messageKey: 'requests.snackbar.replySaved',
      undo,
      write,
    });
  const leavePage = () => window.dispatchEvent(new Event('pagehide'));

  beforeEach(() => {
    closed = new Subject();
    messageKey.set('');
    closeSnackBar.mockReset();
    openFromComponent.mockReset().mockReturnValue({
      instance: { messageKey },
      afterDismissed: () => closed.asObservable(),
      dismiss: closeSnackBar,
    });
    undo.mockReset();
    write.mockReset();

    TestBed.configureTestingModule({
      providers: [{ provide: MatSnackBar, useValue: { openFromComponent } }],
    });
  });

  it('opens the undo snackbar with the message and writes nothing meanwhile', () => {
    defer();

    // No `duration`: the snackbar counts its own time, which stops under the pointer or the focus.
    expect(openFromComponent).toHaveBeenCalledWith(EcoAdminUndoSnackBarComponent, {
      politeness: 'polite',
    });
    expect(messageKey()).toBe('requests.snackbar.replySaved');
    expect(write).not.toHaveBeenCalled();
    expect(undo).not.toHaveBeenCalled();
  });

  it('undoes instead of writing when «Desfés» is pressed', () => {
    defer();
    closed.next({ dismissedByAction: true });

    expect(undo).toHaveBeenCalledTimes(1);
    expect(write).not.toHaveBeenCalled();
  });

  it('writes once the snackbar closes without undo', () => {
    defer();
    closed.next({ dismissedByAction: false });

    expect(write).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledWith(false);
  });

  it('writes at once, to outlive the page, when the page closes meanwhile', () => {
    defer();
    leavePage();

    expect(write).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledWith(true);
  });

  it('closes the snackbar of a write the page closing has sent, so it offers no undo', () => {
    defer();

    expect(closeSnackBar).not.toHaveBeenCalled();

    leavePage();

    expect(closeSnackBar).toHaveBeenCalledTimes(1);
  });

  it('settles each write once', () => {
    defer();
    leavePage();
    closed.next({ dismissedByAction: false });
    leavePage();

    expect(write).toHaveBeenCalledTimes(1);

    defer();
    closed.next({ dismissedByAction: true });
    leavePage();

    expect(write).toHaveBeenCalledTimes(1);
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('sends every write still waiting when the page closes', () => {
    defer();
    defer();
    leavePage();

    expect(write).toHaveBeenCalledTimes(2);
  });
});
