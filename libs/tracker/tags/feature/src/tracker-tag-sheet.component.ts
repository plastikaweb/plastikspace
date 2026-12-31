import { hasModifierKey } from '@angular/cdk/keycodes';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TrackerTagChanges, trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerTag } from '@plastik/tracker/entities';
import { TrackerTagChipComponent } from '@plastik/tracker/form-fields/ui';
import {
  cleanTagName,
  ignoreSecondClick,
  tagColor,
  tagIcon,
  tagNameKey,
} from '@plastik/tracker/util';
import { filter } from 'rxjs';

import { TrackerTagAvatarComponent } from './tracker-tag-avatar.component';
import { TrackerTagLookPickerComponent } from './tracker-tag-look-picker.component';
import { trackerTagNameFormConfig, TrackerTagNameModel } from './tracker-tags-form.config';

/** What the sheet did to the tag. */
export type TrackerTagSheetAction = 'edited' | 'archived' | 'restored' | 'removed';

export interface TrackerTagSheetResult {
  action: TrackerTagSheetAction;
  /** What it wrote. Empty for a deletion. */
  changes: TrackerTagChanges;
}

/** Why the sheet could not write. */
export interface TrackerTagSheetFailure {
  /** The key of the text that says it. */
  errorKey: string;
}

export type TrackerTagSheetOutcome = TrackerTagSheetResult | TrackerTagSheetFailure;

const SAVE_FAILED = 'tags.edit.error.failed';

/**
 * Edits a tag: its name, its color and its icon. It also archives it, or brings it back, or deletes it
 * when it has no expenses.
 *
 * It writes while open and closes once the server has answered: a write that fails keeps the sheet, and
 * what was typed, for another try. It closes with what it did, or with nothing. Open it with
 * `disableClose`: it decides itself when Escape and the backdrop may close it.
 */
@Component({
  selector: 'tracker-tag-sheet',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatIcon,
    MatIconButton,
    MatProgressBar,
    SharedFormFeatureComponent,
    TrackerTagAvatarComponent,
    TrackerTagChipComponent,
    TrackerTagLookPickerComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-tag-sheet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagSheetComponent {
  /** The tag, as the list showed it. */
  readonly tag = input.required<TrackerTag>();

  readonly #store = inject(trackerTagsStore);
  readonly #dialogRef =
    inject<MatDialogRef<TrackerTagSheetComponent, TrackerTagSheetResult>>(MatDialogRef);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly nameForm = trackerTagNameFormConfig(inject(TranslateService), name =>
    this.#findOther(name)
  );
  protected readonly nameFields = this.nameForm.getConfig();
  protected readonly nameSubmitConfig = this.nameForm.getSubmitFormConfig?.() ?? null;
  /** What the form starts from. */
  protected readonly nameSeed = computed<TrackerTagNameModel>(() => ({ name: this.tag().name }));

  readonly #typedName = linkedSignal(() => this.tag().name);
  /** A color or an icon that the application does not know shows as none. */
  protected readonly color = linkedSignal<string>(() => tagColor(this.tag().color));
  protected readonly icon = linkedSignal<string>(() => tagIcon(this.tag().icon));

  /** The key of the text that says what it is writing, empty when it writes nothing. */
  protected readonly busyKey = signal('');
  protected readonly isBusy = computed(() => !!this.busyKey());
  /** The key of the text that says why it has not closed, empty when there is nothing to say. */
  protected readonly errorKey = signal('');
  /** Whether the server has refused to delete it because it has expenses. */
  readonly #isInUse = signal(false);

  /** The tag as it would be saved. With the name empty it keeps the one it had. */
  protected readonly preview = computed(() => ({
    name: cleanTagName(this.#typedName()) || this.tag().name,
    color: this.color(),
    icon: this.icon(),
    archived: false,
  }));

  /** The number of the list leaves out the planned expenses and the bin, so at zero it asks. */
  readonly #expenses = resource({
    params: () => ({ id: this.tag().id, isCounted: !!this.#store.uses()?.[this.tag().id] }),
    loader: ({ params }) =>
      params.isCounted ? Promise.resolve(true) : this.#store.hasExpenses(params.id),
  });

  /**
   * What the second button does. Undefined until it is known: a button that went from archiving to
   * deleting would change under the finger. When it cannot be known it archives, which loses nothing.
   */
  protected readonly secondAction = computed(() => {
    if (this.tag().archived) {
      return 'restore';
    }

    if (this.#isInUse()) {
      return 'archive';
    }

    if (this.#expenses.isLoading()) {
      return undefined;
    }

    return this.#expenses.value() === false ? 'remove' : 'archive';
  });

  /** Only what differs from the tag. */
  readonly #changes = computed<TrackerTagChanges>(() => {
    const tag = this.tag();
    const name = cleanTagName(this.#typedName());

    return {
      ...(name !== tag.name && { name }),
      ...(this.color() !== tagColor(tag.color) && { color: this.color() }),
      ...(this.icon() !== tagIcon(tag.icon) && { icon: this.icon() }),
    };
  });
  readonly #hasChanges = computed(() => Object.keys(this.#changes()).length > 0);

  /** The last write that was sent, for whoever sees the sheet close before it ends. */
  #writing: Promise<TrackerTagSheetOutcome | null> = Promise.resolve(null);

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

    // A touch outside must not throw away what was changed. Escape and the cross still close.
    this.#dialogRef
      .backdropClick()
      .pipe(
        filter(() => !this.#hasChanges()),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        ignoreSecondClick(event);
        this.dismiss();
      });
  }

  /**
   * How the write that is out ends. The back button closes the sheet at any moment.
   * @returns {Promise<TrackerTagSheetOutcome | null>} What it did, or null when nothing is being written.
   */
  pendingWrite(): Promise<TrackerTagSheetOutcome | null> {
    return this.isBusy() ? this.#writing : Promise.resolve(null);
  }

  /**
   * Follows the name as it is typed.
   * @param {TrackerTagNameModel} model The model of the form.
   */
  protected onNameChange(model: TrackerTagNameModel): void {
    this.#typedName.set(model.name ?? '');
  }

  /**
   * Saves with Enter from the name, as a form with a button would. Not while an input method is
   * composing a letter.
   * @param {Event} event The key press.
   */
  protected onNameEnter(event: Event): void {
    if (!(event as KeyboardEvent).isComposing) {
      event.preventDefault();
      void this.save();
    }
  }

  /**
   * Saves what changed, or closes when nothing did.
   * @returns {Promise<void>} Resolves when it has closed, or shows why it has not.
   */
  protected async save(): Promise<void> {
    if (this.isBusy()) {
      return;
    }

    if (this.#hasNameError()) {
      this.#showNameError();

      return;
    }

    if (this.#hasChanges()) {
      await this.#send(this.#write('edited', this.#changes()));
    } else {
      this.#dialogRef.close();
    }
  }

  /**
   * Archives the tag, brings it back or deletes it.
   * @returns {Promise<void>} Resolves when it has closed, or shows why it has not.
   */
  protected async runSecondAction(): Promise<void> {
    if (this.isBusy()) {
      return;
    }

    switch (this.secondAction()) {
      case 'restore':
        return this.#send(this.#write('restored', { archived: false }));
      case 'archive':
        return this.#send(this.#write('archived', { archived: true }));
      case 'remove':
        return this.#send(this.#remove());
    }
  }

  /** Closes without writing. While a write is out it does nothing: the answer decides. */
  protected dismiss(): void {
    if (!this.isBusy()) {
      this.#dialogRef.close();
    }
  }

  /**
   * Closes with what a write did. When it fails, the write has already said so.
   * @param {Promise<TrackerTagSheetOutcome>} writing The write, already sent.
   * @returns {Promise<void>} Resolves when it has closed, or shows why it has not.
   */
  async #send(writing: Promise<TrackerTagSheetOutcome>): Promise<void> {
    this.#writing = writing;

    const outcome = await writing;

    if ('action' in outcome && !this.#destroyRef.destroyed) {
      this.#dialogRef.close(outcome);
    }
  }

  async #write(
    action: TrackerTagSheetAction,
    changes: TrackerTagChanges
  ): Promise<TrackerTagSheetOutcome> {
    this.#start('tags.edit.saving');

    const result = await this.#store.update(this.tag().id, changes);

    this.busyKey.set('');

    if (result === 'saved') {
      return { action, changes };
    }

    if (result === 'taken' && !this.#destroyRef.destroyed) {
      // Another device had given that name to a tag, which the store has read by now.
      this.#showNameError();
    } else {
      this.errorKey.set(SAVE_FAILED);
    }

    return { errorKey: SAVE_FAILED };
  }

  async #remove(): Promise<TrackerTagSheetOutcome> {
    this.#start('tags.edit.removing');

    const result = await this.#store.remove(this.tag().id);

    this.busyKey.set('');

    if (result === 'removed') {
      return { action: 'removed', changes: {} };
    }

    const errorKey = result === 'in-use' ? 'tags.edit.error.inUse' : 'tags.edit.error.removeFailed';

    this.#isInUse.set(result === 'in-use');
    this.errorKey.set(errorKey);

    return { errorKey };
  }

  #start(busyKey: string): void {
    this.errorKey.set('');
    this.busyKey.set(busyKey);
  }

  // The name it already has is never taken: a clash that was there must not stop another change.
  #findOther(name: string): TrackerTag | undefined {
    if (name === this.tag().name) {
      return undefined;
    }

    return this.#store
      .tags()
      .find(
        ({ id, name: other }) => id !== this.tag().id && tagNameKey(other) === tagNameKey(name)
      );
  }

  #hasNameError(): boolean {
    const name = cleanTagName(this.#typedName());

    return !name || !!this.#findOther(name);
  }

  /** Shows the error of the name in its field, and goes there. */
  #showNameError(): void {
    const [field] = this.nameFields;

    field.formControl?.markAsTouched();
    field.formControl?.updateValueAndValidity();
    field.options?.detectChanges?.(field);
    this.#host.nativeElement.querySelector('input')?.focus();
  }
}
