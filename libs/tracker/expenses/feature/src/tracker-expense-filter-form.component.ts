import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import { FormlyForm } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import {
  filterCount,
  isSameFilter,
  isSamePeriod,
  onlyPeriod,
  periodChoices,
  TrackerExpensesFilter,
  TrackerExpensesPeriod,
} from '@plastik/tracker/util';

import {
  filterAmountFields,
  filterDatesFields,
  filterTagsFields,
  TrackerFilterTagsSource,
} from './tracker-expense-filter-form.config';
import {
  filterModelOf,
  filterOfModel,
  TrackerFilterBase,
  TrackerFilterModel,
} from './tracker-expense-filter-model';

/**
 * The form that filters the expenses: their tags, their dates and their amounts. What surrounds it
 * decides when its filter counts: at each change that is complete (`changed`) or on submitting it
 * (`submitted`).
 */
@Component({
  selector: 'tracker-expense-filter-form',
  imports: [
    FormlyForm,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatIcon,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './tracker-expense-filter-form.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseFilterFormComponent implements OnInit {
  /** The filter it shows. Another one that is not the last it emitted fills it again. */
  readonly filter = input.required<TrackerExpensesFilter>();
  /** The id of its form, for a submit button that is out of it. */
  readonly formId = input<string>();
  /**
   * A change that is complete: a tag, its mode or a period at once, a date or an amount on leaving its
   * field. There is none while anything is wrong.
   */
  readonly changed = output<TrackerExpensesFilter>();
  readonly submitted = output<TrackerExpensesFilter>();

  readonly #translate = inject(TranslateService);
  readonly #tagsStore = inject(trackerTagsStore);
  readonly #today = inject(trackerExpensesStore).today;
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);

  private readonly dates = viewChild.required<unknown, ElementRef<HTMLElement>>('dates', {
    read: ElementRef,
  });

  /** A group for each part: when Formly builds one, it takes the validators off all the group it is given. */
  protected readonly parts = {
    wanted: new FormGroup({}),
    unwanted: new FormGroup({}),
    dates: new FormGroup({}),
    amount: new FormGroup({}),
  };
  protected readonly form = new FormGroup(this.parts);

  /** One for the four parts. Formly writes in it. */
  protected readonly model: TrackerFilterModel = {
    tags: [],
    withoutTags: [],
    from: null,
    to: null,
    minCents: null,
    maxCents: null,
  };
  protected readonly values = signal<TrackerFilterModel>({ ...this.model });
  protected readonly base = signal<TrackerFilterBase>({ period: { kind: 'all' }, tagsMode: 'any' });
  readonly #isValid = signal(true);
  /** The last filter that it was given or that it emitted. */
  #known?: TrackerExpensesFilter;
  #isFilling = false;

  /** The filter as it is being written, null while anything in it is wrong. */
  readonly draft = computed<TrackerExpensesFilter | null>(() =>
    this.#isValid() ? filterOfModel(this.values(), this.base(), this.#today()) : null
  );
  /** Whether it has anything else than the period. What is wrong also counts. */
  readonly canClear = computed(() => {
    const draft = this.draft();

    return !draft || filterCount(draft) > 0;
  });

  readonly #tagsSource: TrackerFilterTagsSource = {
    tags: this.#tagsStore.tags,
    areTagsRead: computed(
      () => this.#tagsStore.status() === 'loaded' || this.#tagsStore.tags().length > 0
    ),
    uses: this.#tagsStore.uses,
  };
  protected readonly wantedFields = filterTagsFields(
    this.#translate,
    this.#tagsSource,
    'tags',
    computed(() => this.values().withoutTags)
  );
  protected readonly unwantedFields = filterTagsFields(
    this.#translate,
    this.#tagsSource,
    'withoutTags',
    computed(() => this.values().tags)
  );
  protected readonly datesFields = filterDatesFields(this.#translate, () => this.commit());
  protected readonly amountFields = filterAmountFields(this.#translate);

  protected readonly periods = computed(() => {
    const period = this.draft()?.period;

    return [
      ...periodChoices(this.#today()),
      { key: 'expenses.period.all', period: { kind: 'all' } as const },
    ].map(choice => ({ ...choice, isChosen: !!period && isSamePeriod(period, choice.period) }));
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.#isFilling) {
        return;
      }

      const { tags, withoutTags } = this.values();

      this.#read();

      // A tag counts at once. A date or an amount waits for the whole of it.
      if (this.values().tags !== tags || this.values().withoutTags !== withoutTags) {
        this.commit();
      }
    });

    effect(() => {
      const filter = this.filter();

      untracked(() => {
        if (!this.#known || !isSameFilter(filter, this.#known)) {
          this.#known = filter;
          this.#fill(filter);
        }
      });
    });
  }

  ngOnInit(): void {
    // Formly takes the first values from the model.
    this.#known = this.filter();
    this.#fill(this.#known);

    // The list of expenses reads them too, and may have failed.
    if (['idle', 'error'].includes(this.#tagsStore.status())) {
      void this.#tagsStore.load();
    }
  }

  /** Takes every filter away but the period. */
  clear(): void {
    this.#fill(onlyPeriod(this.draft()?.period ?? this.base().period));
    this.commit();
  }

  /** Brings the dates into view and takes the focus to the first one. They have to be painted. */
  focusDates(): void {
    const dates = this.dates().nativeElement;

    // jsdom has no `scrollIntoView`.
    dates.closest('[role=group]')?.scrollIntoView?.({ block: 'start' });
    dates.querySelector('input')?.focus({ preventScroll: true });
  }

  /** Emits the filter when it is complete and is not the last one. */
  protected commit(): void {
    const draft = this.draft();

    // Enter in a field also gets here, and what is wrong has to show.
    this.form.markAllAsTouched();

    if (draft && (!this.#known || !isSameFilter(draft, this.#known))) {
      this.#known = draft;
      this.changed.emit(draft);
    }
  }

  protected submit(): void {
    const draft = this.draft();

    // The parts do not hear that the form was submitted, and would not paint their errors.
    this.form.markAllAsTouched();

    if (draft) {
      this.submitted.emit(draft);
    } else {
      this.#focusFirstError();
    }
  }

  protected chooseMode(tagsMode: TrackerFilterBase['tagsMode']): void {
    this.base.update(base => ({ ...base, tagsMode }));
    this.commit();
  }

  protected choosePeriod(period: TrackerExpensesPeriod): void {
    const { from, to } = filterModelOf(onlyPeriod(period), this.#today());

    this.base.update(base => ({ ...base, period }));
    this.#write({ from, to });
    this.commit();
  }

  /**
   * Fills the whole form, and forgets what was wrong in it.
   * @param {TrackerExpensesFilter} filter What to fill it with.
   * @returns {void}
   */
  #fill(filter: TrackerExpensesFilter): void {
    const { period, tagsMode } = filter;

    this.base.set({ period, tagsMode });
    this.#write(filterModelOf(filter, this.#today()));
  }

  #write(changes: Partial<TrackerFilterModel>): void {
    // Before Formly makes the controls, they take their value from here.
    Object.assign(this.model, changes);
    this.#isFilling = true;
    Object.values(this.parts).forEach(part => part.patchValue(changes));
    this.#isFilling = false;
    this.#read();
  }

  #read(): void {
    this.values.set({
      ...this.model,
      ...Object.assign({}, ...Object.values(this.parts).map(part => part.getRawValue())),
    });
    this.#isValid.set(this.form.valid);
  }

  #focusFirstError(): void {
    afterNextRender(
      () =>
        this.#host.nativeElement
          .querySelector<HTMLInputElement>('.mat-form-field-invalid input')
          ?.focus(),
      { injector: this.#injector }
    );
  }
}
