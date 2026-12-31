import { hasModifierKey } from '@angular/cdk/keycodes';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  OnInit,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { FormlyForm } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { StatusVariant } from '@plastik/core/entities';
import { formatCents } from '@plastik/shared/cents';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { settleTypedTag } from '@plastik/tracker/form-fields/ui';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { ignoreSecondClick, isPlannedExpense } from '@plastik/tracker/util';
import { filter } from 'rxjs';

import { injectIsOnline } from './online';
import {
  hasDetails,
  hasUnsavedWork,
  isReadyModel,
  newDraft,
  tagValuesOf,
  titleOf,
  TrackerExpenseDraft,
  TrackerExpenseModel,
  TrackerExpenseReadyModel,
  withPendingTags,
} from './tracker-expense-draft';
import { detailFields, mainFields, tagsFields } from './tracker-expense-form.config';
import { TrackerExpenseWriterService, TrackerSavedExpense } from './tracker-expense-writer.service';

/** What the sheet says over the form. */
interface SheetNote {
  readonly status: StatusVariant;
  readonly icon: string;
  readonly key: string;
  readonly params?: Record<string, string>;
}

/** The value of the button that saves and goes on with another one. */
const AGAIN = 'again';

const TAGS_NOT_READY = 'expenses.sheet.error.tagsNotReady';

/**
 * Adds, edits or copies an expense. In view, what it needs: amount, date and tags. The rest is folded.
 *
 * It writes while open and closes once the server has answered, with what it saved: a save that fails
 * keeps the sheet and what was typed. Closed in any other way, `currentDraft()` has what was in it. Open
 * it with `disableClose`: it decides itself when Escape and the backdrop may close it.
 */
@Component({
  selector: 'tracker-expense-sheet',
  imports: [
    FormlyForm,
    MatButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatIcon,
    MatIconButton,
    MatProgressBar,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './tracker-expense-sheet.component.html',
  host: { class: 'flex min-h-0 flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseSheetComponent implements OnInit {
  /** What it opens with. */
  readonly draft = input.required<TrackerExpenseDraft>();

  readonly #tagsStore = inject(trackerTagsStore);
  readonly #expensesStore = inject(trackerExpensesStore);
  readonly #writer = inject(TrackerExpenseWriterService);
  readonly #dialogRef =
    inject<MatDialogRef<TrackerExpenseSheetComponent, TrackerSavedExpense>>(MatDialogRef);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #translate = inject(TranslateService);

  private readonly formDirective = viewChild.required(FormGroupDirective);
  private readonly tagsPart = viewChild.required<ElementRef<HTMLElement>>('tagsPart');

  /** The draft without what the form has changed. After saving, that of the next expense. */
  readonly #base = linkedSignal(() => this.draft());

  /** A group for each part: when Formly builds one, it takes the validators off all the group it is given. */
  protected readonly parts = {
    main: new FormGroup({}),
    tags: new FormGroup({}),
    details: new FormGroup({}),
  };
  protected readonly form = new FormGroup(this.parts);
  /** One for the three parts. Formly writes in it. */
  protected readonly model = computed<TrackerExpenseModel>(() => ({ ...this.draft().model }));
  protected readonly isRefund = linkedSignal(() => this.draft().isRefund);
  readonly #amountCents = linkedSignal(() => this.draft().model.amountCents);

  protected readonly mainFields = mainFields(this.#translate, this.isRefund);
  protected readonly tagsFields = tagsFields(this.#tagsStore.tags, this.#tagsStore.uses);
  protected readonly detailFields = detailFields(this.#amountCents.asReadonly());

  protected readonly kind = computed(() => this.draft().kind);
  protected readonly areDetailsOpen = linkedSignal(() => hasDetails(this.draft()));

  /** Once true it stays: each save reads the tags again, and the field must not go with what it has. */
  readonly #areTagsReady = signal(false);
  readonly #isReadingTags = signal(false);
  protected readonly tagsState = computed(() => {
    if (this.#areTagsReady()) {
      return 'ready';
    }

    return this.#isReadingTags() || this.#tagsStore.status() === 'loading' ? 'loading' : 'error';
  });

  protected readonly isBusy = signal(false);
  /** The key of the text that says why it was not saved, empty when there is nothing to say. */
  protected readonly errorKey = signal('');
  readonly #isOnline = injectIsOnline();
  readonly #lastSaved = signal<SheetNote | null>(null);

  protected readonly note = computed<SheetNote | null>(() => {
    if (!this.#isOnline()) {
      return { status: 'warning', icon: 'cloud_off', key: 'expenses.sheet.offline' };
    }

    const lastSaved = this.#lastSaved();

    if (lastSaved) {
      return lastSaved;
    }

    // Without a concept its name is made of its tags, which may still be on their way.
    return this.kind() === 'copy' && this.#areTagsReady()
      ? {
          status: 'info',
          icon: 'info',
          key: 'expenses.sheet.copyOf',
          params: { title: titleOf(this.#base().start) },
        }
      : null;
  });

  /** The save that is out, for whoever sees the sheet close before it ends. */
  #saving: Promise<TrackerSavedExpense | null> = Promise.resolve(null);

  constructor() {
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.#amountCents.set(this.#currentModel().amountCents));

    effect(() => {
      const tags = this.#tagsStore.tags();
      const isRead = this.#tagsStore.status() === 'loaded' || tags.length > 0;

      if (isRead && !this.#areTagsReady()) {
        untracked(() => this.#putPendingTags());
      }
    });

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

    // A touch outside must not close what is half written. Escape and the cross still do.
    this.#dialogRef
      .backdropClick()
      .pipe(
        filter(() => !hasUnsavedWork(this.currentDraft())),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        ignoreSecondClick(event);
        this.dismiss();
      });
  }

  ngOnInit(): void {
    this.#putPendingTags();

    if (!this.#areTagsReady() && this.#tagsStore.status() !== 'loading') {
      void this.readTags();
    }
  }

  /**
   * What the sheet holds now. It still answers once closed.
   * @returns {TrackerExpenseDraft} The draft, to open another sheet where this one was left.
   */
  currentDraft(): TrackerExpenseDraft {
    return { ...this.#base(), model: this.#currentModel(), isRefund: this.isRefund() };
  }

  /**
   * How the save that is out ends. The back button closes the sheet at any moment.
   * @returns {Promise<TrackerSavedExpense | null>} What it saved, null when it was not saving.
   */
  pendingSave(): Promise<TrackerSavedExpense | null> {
    return this.#saving;
  }

  /**
   * Reads the tags, for the first time or again.
   * @returns {Promise<void>} Resolves when the load is over.
   */
  protected async readTags(): Promise<void> {
    this.#isReadingTags.set(true);
    await this.#tagsStore.load();
    this.#isReadingTags.set(false);
  }

  /**
   * Reads the tags again. The button that asks for it goes while they come, and the focus with it.
   * @returns {Promise<void>} Resolves when the load is over.
   */
  protected async retryTags(): Promise<void> {
    await this.readTags();
    this.#focusIfLost(() => {
      const tagsPart = this.tagsPart().nativeElement;

      return tagsPart.querySelector('input') ?? tagsPart.querySelector('button');
    });
  }

  /** Closes the sheet, unless it is saving. */
  protected dismiss(): void {
    if (!this.isBusy()) {
      this.#dialogRef.close();
    }
  }

  /**
   * Saves, or shows what is missing. With its second button, it stays open for another expense.
   * @param {SubmitEvent} event The submit, which knows the button.
   * @returns {Promise<void>} Resolves when it has closed, or shows why it has not.
   */
  protected async submit(event: SubmitEvent): Promise<void> {
    if (this.isBusy()) {
      return;
    }

    const isAgain = (event.submitter as HTMLButtonElement | null)?.value === AGAIN;

    this.errorKey.set('');
    settleTypedTag(this.parts.tags.get('tags'));
    // The parts do not hear that the form was submitted, and would not paint their errors.
    this.form.markAllAsTouched();

    const model = this.#currentModel();

    if (this.form.invalid || !isReadyModel(model)) {
      this.#focusFirstError();

      return;
    }

    if (this.tagsState() !== 'ready') {
      this.#refuse(TAGS_NOT_READY);

      return;
    }

    if (!this.#isOnline()) {
      this.#refuse('expenses.sheet.error.offline');

      return;
    }

    this.#saving = this.#save(model);

    const saved = await this.#saving;

    if (!saved || this.#destroyRef.destroyed) {
      return;
    }

    if (isAgain) {
      this.#startAnother(model, saved);
    } else {
      this.#dialogRef.close(saved);
    }
  }

  /**
   * Says why it does not save. It waits for the last reason to go: the same text in the same paragraph
   * would not be read out again.
   * @param {string} key The key of the reason.
   */
  #refuse(key: string): void {
    afterNextRender(() => this.errorKey.set(key), { injector: this.#injector });
  }

  async #save(model: TrackerExpenseReadyModel): Promise<TrackerSavedExpense | null> {
    const focused = document.activeElement;

    this.isBusy.set(true);

    const outcome = await this.#writer.save(this.#base(), model);

    this.isBusy.set(false);

    if (!outcome.saved) {
      this.#base.update(base => ({ ...base, written: outcome.written }));
      this.errorKey.set(`expenses.sheet.error.${this.#isOnline() ? 'failed' : 'offline'}`);
      this.#focusIfLost(() => focused);
    }

    return outcome.saved;
  }

  /**
   * Empties the form for the next expense. It keeps the date, because receipts are noted by days.
   * @param {TrackerExpenseReadyModel} model What the form had.
   * @param {TrackerSavedExpense} saved The expense just saved.
   */
  #startAnother(model: TrackerExpenseReadyModel, saved: TrackerSavedExpense): void {
    const next = newDraft(model.date);
    const isPlanned = isPlannedExpense(saved, this.#expensesStore.today());

    // Closing from here on is about the next expense, and not about the one saved.
    this.#saving = Promise.resolve(null);

    this.#base.set(next);
    this.isRefund.set(false);
    this.formDirective().resetForm({ main: next.model, tags: next.model, details: next.model });
    this.#lastSaved.set({
      status: 'success',
      icon: 'check_circle',
      key: isPlanned ? 'expenses.sheet.lastPlanned' : 'expenses.sheet.lastSaved',
      params: { amount: formatCents(model.amountCents), title: titleOf(model) },
    });
    this.#host.nativeElement.querySelector('mat-dialog-content')?.scrollTo?.({ top: 0 });
    // Once painted: until then the fields are locked, and take no focus.
    afterNextRender(() => this.#host.nativeElement.querySelector('input')?.focus(), {
      injector: this.#injector,
    });
  }

  /** Gives the form the tags of the expense, once they are all known. */
  #putPendingTags(): void {
    const { pendingTagIds } = this.#base();
    const tags = this.#tagsStore.tags();
    const isRead = this.#tagsStore.status() === 'loaded' || tags.length > 0;
    const values = isRead ? tagValuesOf(pendingTagIds, tags) : null;

    if (!values) {
      return;
    }

    if (pendingTagIds.length > 0) {
      this.#base.update(base => withPendingTags(base, values));
      this.model().tags = values;
    }

    this.#areTagsReady.set(true);

    if (this.errorKey() === TAGS_NOT_READY) {
      this.errorKey.set('');
    }
  }

  #currentModel(): TrackerExpenseModel {
    const { main, tags, details } = this.form.getRawValue();

    return { ...this.#base().model, ...main, ...tags, ...details };
  }

  /**
   * Puts the focus on an element once painted, if what had it is locked or gone.
   * @param {() => Element | null} find Looks for the element, after painting.
   */
  #focusIfLost(find: () => Element | null): void {
    if (this.#destroyRef.destroyed) {
      return;
    }

    afterNextRender(
      () => {
        if (document.activeElement === document.body) {
          (find() as HTMLElement | null)?.focus();
        }
      },
      { injector: this.#injector }
    );
  }

  /** Puts the focus on the first field with an error, once it says so. */
  #focusFirstError(): void {
    afterNextRender(
      () =>
        this.#host.nativeElement
          .querySelector<HTMLElement>('.mat-form-field-invalid :is(input, textarea)')
          ?.focus(),
      { injector: this.#injector }
    );
  }
}
