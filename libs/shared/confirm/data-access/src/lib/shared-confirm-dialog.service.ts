import { inject, Injectable } from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { SafeHtml } from '@angular/platform-browser';
import { map, Observable } from 'rxjs';
import { SharedConfirmFeatureComponent } from './shared-confirm-feature.component';

@Injectable({
  providedIn: 'root',
})
export class SharedConfirmDialogService {
  readonly #dialog = inject(MatDialog);
  #openedCount = 0;

  /**
   * @description Opens a confirmation dialog.
   * @param {string} title The title of the dialog.
   * @param {string | SafeHtml} message The message to display, can be a string or SafeHtml.
   * @param {string} ko The label for the cancel button. Defaults to 'Cancel'.
   * @param {string} ok The label for the confirm button. Defaults to 'Delete'.
   * @param {Record<string, unknown>} params Optional parameters for the translation.
   * @param {string} icon Optional icon to display.
   * @param {'ok' | 'ko'} initialFocus The button that has the focus at first. With `ko`, for what cannot be undone, pressing Enter twice does nothing.
   * @returns {Observable<boolean>} An observable that emits true if confirmed, false otherwise.
   */
  confirm(
    title: string,
    message: string | SafeHtml,
    ko: string | { label: string; route: string[] } = 'Cancel',
    ok: string | { label: string; route: string[] } = 'Delete',
    params: Record<string, unknown> | null = null,
    icon: string | null = null,
    initialFocus: 'ok' | 'ko' = 'ok'
  ): Observable<boolean> {
    const messageId = `shared-confirm-message-${this.#openedCount++}`;
    const dialogRef = this.#dialog.open(SharedConfirmFeatureComponent, {
      data: { title, message, ko, ok, params, icon, messageId },
      // A screen reader says what is asked as the dialog opens, and not only its title.
      ariaDescribedBy: messageId,
      // The ok button has `cdkFocusInitial`, which the default looks for.
      autoFocus: initialFocus === 'ko' ? '[data-confirm-ko]' : 'first-tabbable',
    });

    return dialogRef.afterClosed().pipe(map(result => result || false));
  }
}
