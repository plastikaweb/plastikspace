import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { SharedConfirmDialogService } from './shared-confirm-dialog.service';

describe('SharedConfirmDialogService', () => {
  let service: SharedConfirmDialogService;

  const focusedText = () => document.activeElement?.textContent?.trim();

  beforeEach(() => {
    // Nothing has a size here, and what has none cannot take the focus of a dialog.
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1);
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    service = TestBed.inject(SharedConfirmDialogService);
  });

  afterEach(() => vi.restoreAllMocks());

  it('starts on the button that confirms', async () => {
    service.confirm('Title', 'Message', 'Cancel', 'Delete');

    await vi.waitFor(() => expect(focusedText()).toBe('Delete'));
  });

  it('is described by its message', async () => {
    service.confirm('Title', 'It is for good');

    await vi.waitFor(() => {
      const dialog = document.querySelector('mat-dialog-container');
      const message = document.getElementById(dialog?.getAttribute('aria-describedby') ?? '');

      expect(message?.textContent).toBe('It is for good');
    });
  });

  it('starts on the button that refuses when it is asked to, and refuses with it', async () => {
    const answer = firstValueFrom(
      service.confirm('Title', 'Message', 'Cancel', 'Delete', null, null, 'ko')
    );

    await vi.waitFor(() => expect(focusedText()).toBe('Cancel'));
    (document.activeElement as HTMLElement).click();

    expect(await answer).toBe(false);
  });
});
