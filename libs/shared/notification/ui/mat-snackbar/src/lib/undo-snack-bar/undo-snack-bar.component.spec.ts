import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBarRef } from '@angular/material/snack-bar';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { UNDO_SNACK_BAR_DURATION, UndoSnackBarComponent } from './undo-snack-bar.component';

describe('UndoSnackBarComponent', () => {
  let fixture: ComponentFixture<UndoSnackBarComponent>;
  let host: HTMLElement;
  const dismiss = vi.fn();
  const dismissWithAction = vi.fn();

  const pass = (milliseconds: number) => vi.advanceTimersByTime(milliseconds);
  const undoButton = () => host.querySelector<HTMLButtonElement>('button');
  const press = (init: KeyboardEventInit, target: EventTarget = document.body): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });

    target.dispatchEvent(event);

    return event;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    dismiss.mockReset();
    dismissWithAction.mockReset();

    TestBed.configureTestingModule({
      imports: [UndoSnackBarComponent],
      providers: [
        provideTranslateService(),
        { provide: MatSnackBarRef, useValue: { dismiss, dismissWithAction } },
      ],
    });

    fixture = TestBed.createComponent(UndoSnackBarComponent);
    fixture.componentInstance.messageKey.set('reply.saved');
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('says the message and offers to undo it', () => {
    expect(host.querySelector('[matSnackBarLabel]')?.textContent).toContain('reply.saved');
    expect(undoButton()?.textContent).toContain('common.undo.action');

    undoButton()?.click();

    expect(dismissWithAction).toHaveBeenCalledTimes(1);
  });

  it('gives its button the text it is told, and the same to who hears the shortcut', () => {
    fixture.componentInstance.actionKey.set('sheet.goOn');
    fixture.componentInstance.shortcutKeys.set({ control: 'sheet.keys', command: 'sheet.keysMac' });
    fixture.detectChanges();

    expect(undoButton()?.textContent).toContain('sheet.goOn');
    expect(host.textContent).toContain('sheet.keys');
    expect(host.textContent).not.toContain('common.undo');
  });

  it('puts its values in the message', () => {
    TestBed.inject(TranslateService).setTranslation('ca', {
      reply: { saved: 'Saved for {{name}}' },
    });
    TestBed.inject(TranslateService).use('ca');
    fixture.componentInstance.messageParams.set({ name: 'Marta' });
    fixture.detectChanges();

    expect(host.querySelector('[matSnackBarLabel]')?.textContent).toContain('Saved for Marta');
  });

  it('closes itself, not undone, when the six seconds are up', () => {
    pass(UNDO_SNACK_BAR_DURATION - 1);

    expect(dismiss).not.toHaveBeenCalled();

    pass(1);

    expect(dismiss).toHaveBeenCalledTimes(1);
    expect(dismissWithAction).not.toHaveBeenCalled();
  });

  it('stops the countdown while the pointer is over it, and goes on with what was left', () => {
    pass(4000);
    host.dispatchEvent(new MouseEvent('mouseenter'));
    pass(60_000);

    expect(dismiss).not.toHaveBeenCalled();

    host.dispatchEvent(new MouseEvent('mouseleave'));
    pass(1999);

    expect(dismiss).not.toHaveBeenCalled();

    pass(1);

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('stops the countdown while the focus is inside it', () => {
    pass(1000);
    undoButton()?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    pass(60_000);

    expect(dismiss).not.toHaveBeenCalled();

    undoButton()?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    pass(4999);

    expect(dismiss).not.toHaveBeenCalled();

    pass(1);

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('stays stopped while it still has the pointer or the focus', () => {
    host.dispatchEvent(new MouseEvent('mouseenter'));
    undoButton()?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    host.dispatchEvent(new MouseEvent('mouseleave'));
    pass(60_000);

    expect(dismiss).not.toHaveBeenCalled();
  });

  it('undoes on Control+Z and on Command+Z, from anywhere in the page', () => {
    const event = press({ key: 'z', ctrlKey: true });

    expect(dismissWithAction).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);

    press({ key: 'Z', metaKey: true });

    expect(dismissWithAction).toHaveBeenCalledTimes(2);
  });

  it('leaves the shortcut to a field being typed in, and to redo', () => {
    const field = document.createElement('textarea');

    document.body.append(field);

    const typed = press({ key: 'z', ctrlKey: true }, field);

    press({ key: 'z', ctrlKey: true, shiftKey: true });
    press({ key: 'z' });
    field.remove();

    expect(dismissWithAction).not.toHaveBeenCalled();
    expect(typed.defaultPrevented).toBe(false);
  });

  it('tells a screen reader the shortcut, with the message and on the button', () => {
    expect(host.querySelector('.cdk-visually-hidden')?.textContent).toContain(
      'common.undo.shortcut'
    );
    expect(undoButton()?.getAttribute('aria-keyshortcuts')).toBe('Control+Z Meta+Z');
  });

  it('counts no more once it is gone', () => {
    fixture.destroy();
    pass(UNDO_SNACK_BAR_DURATION * 2);
    press({ key: 'z', ctrlKey: true });

    expect(dismiss).not.toHaveBeenCalled();
    expect(dismissWithAction).not.toHaveBeenCalled();
  });

  it('has no accessibility violations', async () => {
    vi.useRealTimers();

    expect(await axe(host)).toHaveNoViolations();
  });
});
