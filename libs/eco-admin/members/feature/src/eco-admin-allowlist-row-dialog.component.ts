import { hasModifierKey } from '@angular/cdk/keycodes';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatProgressBar } from '@angular/material/progress-bar';
import { TranslatePipe } from '@ngx-translate/core';
import {
  ecoAdminAllowlistStore,
  EcoAdminAllowlistWriteResult,
} from '@plastik/eco-admin/members/data-access';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { filter } from 'rxjs';

import {
  ecoAdminAllowlistNoteFormConfig,
  EcoAdminAllowlistNoteModel,
} from './eco-admin-allowlist-form.config';
import type { EcoAdminAllowlistRow } from './eco-admin-allowlist-view';

/** What the dialog does to a row. */
export type EcoAdminAllowlistRowAction = 'revoke' | 'restore' | 'delete' | 'note';

/** How the dialog closed when it did something: the write landed, or the list was read again. */
export type EcoAdminAllowlistRowDialogResult = 'done' | 'refreshed';

/**
 * Where the dialog stands. `conflict` and `usedMeanwhile` are final: the row is no longer what the
 * administrator saw, and all that is left is to read the list again.
 */
type Phase = 'idle' | 'busy' | 'failed' | 'unconfirmed' | 'conflict' | 'usedMeanwhile';

/** The title, the body and the button of each action. */
const TEXTS: Record<EcoAdminAllowlistRowAction, { title: string; body: string; confirm: string }> =
  {
    revoke: {
      title: 'allowlist.confirm.revoke.title',
      body: 'allowlist.confirm.revoke.body',
      confirm: 'allowlist.confirm.revoke.confirm',
    },
    restore: {
      title: 'allowlist.confirm.restore.title',
      body: 'allowlist.confirm.restore.body',
      confirm: 'allowlist.confirm.restore.confirm',
    },
    delete: {
      title: 'allowlist.confirm.delete.title',
      body: 'allowlist.confirm.delete.body',
      confirm: 'allowlist.confirm.delete.confirm',
    },
    note: { title: 'allowlist.note.title', body: '', confirm: 'allowlist.note.save' },
  };

/** What each final phase says instead of the action. */
const SETTLED_TEXTS = {
  conflict: { title: 'allowlist.conflict.title', body: 'allowlist.conflict.body' },
  usedMeanwhile: { title: 'allowlist.usedMeanwhile.title', body: 'allowlist.usedMeanwhile.body' },
};

/**
 * One write to a row of the allowlist (AMBR-04): revoke, restore or delete it after a confirm, or
 * edit its note.
 *
 * It writes while open and says how the write ended: nothing is deferred and nothing has an undo,
 * so the dialog stays until the server answers. A refused or unanswered write keeps the dialog,
 * and the note typed, for another try; all four writes are safe to send again. A row that changed
 * under the administrator ends the dialog on «Actualitza», which reads the list again.
 *
 * It closes with `done` or `refreshed`, or with nothing when cancelled. Open it with
 * `disableClose`: it decides itself when Escape and the backdrop may close it.
 */
@Component({
  selector: 'eco-admin-allowlist-row-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatProgressBar,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-allowlist-row-dialog.component.html',
  styleUrl: './eco-admin-allowlist-row-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminAllowlistRowDialogComponent {
  /** What to do; set by whoever opens the dialog. */
  readonly action = input.required<EcoAdminAllowlistRowAction>();
  /** The row, as the list showed it. */
  readonly row = input.required<EcoAdminAllowlistRow>();

  readonly #store = inject(ecoAdminAllowlistStore);
  readonly #dialogRef =
    inject<MatDialogRef<EcoAdminAllowlistRowDialogComponent, EcoAdminAllowlistRowDialogResult>>(
      MatDialogRef
    );

  protected readonly noteForm = ecoAdminAllowlistNoteFormConfig();
  protected readonly phase = signal<Phase>('idle');
  /** Whether «Actualitza» is reading the list. */
  protected readonly isRefreshing = signal(false);

  /** What the note form starts from. */
  protected readonly seed = computed<EcoAdminAllowlistNoteModel>(() => ({
    notes: this.row().notes,
  }));
  /** The note as typed. */
  protected readonly notes = linkedSignal(() => this.row().notes);
  protected readonly isNoteValid = signal(true);

  protected readonly isSettled = computed(
    () => this.phase() === 'conflict' || this.phase() === 'usedMeanwhile'
  );
  protected readonly isBusy = computed(() => this.phase() === 'busy' || this.isRefreshing());
  protected readonly isNote = computed(() => this.action() === 'note');
  readonly #isNoteChanged = computed(() => this.notes().trim() !== this.row().notes.trim());

  protected readonly titleKey = computed(() => {
    const phase = this.phase();

    return phase === 'conflict' || phase === 'usedMeanwhile'
      ? SETTLED_TEXTS[phase].title
      : TEXTS[this.action()].title;
  });

  /**
   * What the action will do. A used invitation whose account is gone can only be deleted, so its
   * text does not suggest revoking it instead.
   */
  protected readonly bodyKey = computed(() =>
    this.action() === 'delete' && this.row().status === 'CONSUMED'
      ? 'allowlist.confirm.delete.bodyConsumed'
      : TEXTS[this.action()].body
  );

  /** What went wrong, for the alert; empty while nothing has. */
  protected readonly alertKey = computed(() => {
    const phase = this.phase();

    if (phase === 'conflict' || phase === 'usedMeanwhile') {
      return SETTLED_TEXTS[phase].body;
    }

    if (phase === 'failed') {
      return 'allowlist.dialog.error';
    }

    return phase === 'unconfirmed' ? 'allowlist.dialog.unconfirmed' : '';
  });

  protected readonly primaryKey = computed(() => {
    if (this.isSettled()) {
      return 'allowlist.conflict.refresh';
    }

    return this.phase() === 'failed' || this.phase() === 'unconfirmed'
      ? 'allowlist.dialog.retry'
      : TEXTS[this.action()].confirm;
  });

  /** A note that reads as it did saves nothing, so it cannot be saved as if it did. */
  protected readonly canSubmit = computed(
    () =>
      !this.isBusy() &&
      (this.isSettled() || !this.isNote() || (this.isNoteValid() && this.#isNoteChanged()))
  );

  constructor() {
    this.#dialogRef
      .keydownEvents()
      .pipe(
        filter(event => event.key === 'Escape' && !hasModifierKey(event)),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        event.preventDefault();
        this.dismiss();
      });

    // The backdrop must not throw a typed note away (DESIGN-BRIEF); Escape still closes.
    this.#dialogRef
      .backdropClick()
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!this.isNote() || !this.#isNoteChanged() || this.isSettled()) {
          this.dismiss();
        }
      });
  }

  /**
   * Follows the note as it is typed.
   * @param {EcoAdminAllowlistNoteModel} model The form's model.
   * @returns {void}
   */
  protected onNoteChange(model: EcoAdminAllowlistNoteModel): void {
    this.notes.set(model.notes ?? '');
  }

  /**
   * Sends the write, or reads the list again once the row is known to have changed.
   * @returns {Promise<void>} Resolves when the dialog shows how it ended, or has closed.
   */
  protected async submit(): Promise<void> {
    if (!this.canSubmit()) {
      return;
    }

    if (this.isSettled()) {
      await this.#refresh();

      return;
    }

    this.phase.set('busy');

    const result = await this.#send();

    if (result === 'done') {
      this.#dialogRef.close('done');
    } else {
      this.phase.set(result === 'error' ? 'failed' : result);
    }
  }

  /**
   * Closes without writing. While a write is out it does nothing: the answer decides. Once the
   * row is known to have changed, leaving reads the list again, as «Actualitza» does.
   * @returns {void}
   */
  protected dismiss(): void {
    if (this.isBusy()) {
      return;
    }

    if (this.isSettled()) {
      void this.#refresh();
    } else {
      this.#dialogRef.close();
    }
  }

  /**
   * Sends the write of the action.
   * @returns {Promise<EcoAdminAllowlistWriteResult>} How it ended.
   */
  #send(): Promise<EcoAdminAllowlistWriteResult> {
    const { id, email } = this.row();

    switch (this.action()) {
      case 'revoke':
        return this.#store.revoke({ id, email });
      case 'restore':
        return this.#store.restore(id);
      case 'delete':
        return this.#store.remove(id);
      case 'note':
        return this.#store.saveNotes(id, this.notes());
    }
  }

  /**
   * Reads the list again and closes: the page then shows the row as it is now, or without it.
   * @returns {Promise<void>} Resolves when the dialog has closed.
   */
  async #refresh(): Promise<void> {
    this.isRefreshing.set(true);
    await this.#store.reload();
    this.#dialogRef.close('refreshed');
  }
}
