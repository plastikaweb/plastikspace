import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { TrackerExpensesFilter } from '@plastik/tracker/util';

import { TrackerExpenseFilterFormComponent } from './tracker-expense-filter-form.component';

/**
 * The filters on a desktop: a column next to the list, which changes with each of them. The screen
 * decides where it goes and what closes it.
 */
@Component({
  selector: 'tracker-expense-filter-panel',
  imports: [MatButton, MatIcon, MatIconButton, TrackerExpenseFilterFormComponent, TranslatePipe],
  template: `
    <div class="flex items-center gap-2 pt-4 pr-3 pl-6">
      <h2
        #title
        id="tracker-filter-panel-title"
        tabindex="-1"
        class="text-title-large leading-title-large flex-1 font-bold">
        {{ 'expenses.filter.title' | translate }}
      </h2>
      @if (filterForm.canClear()) {
        <button matButton type="button" (click)="clear()">
          {{ 'expenses.filter.clear' | translate }}
        </button>
      }
      <button
        matIconButton
        type="button"
        [attr.aria-label]="'expenses.filter.close' | translate"
        (click)="closed.emit()">
        <mat-icon aria-hidden="true">close</mat-icon>
      </button>
    </div>
    <tracker-expense-filter-form
      #filterForm
      class="px-6 pt-3 pb-6"
      [filter]="filter()"
      (changed)="changed.emit($event)" />
  `,
  styleUrl: './tracker-expense-filter-panel.component.scss',
  host: {
    role: 'complementary',
    class:
      'bg-surface-container-low text-on-surface rounded-extra-large block max-h-[calc(100dvh-3rem)] overflow-y-auto',
    'aria-labelledby': 'tracker-filter-panel-title',
    '(keydown.escape)': 'closed.emit()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseFilterPanelComponent {
  /** The filter of the list. */
  readonly filter = input.required<TrackerExpensesFilter>();
  /** The filter to show now. */
  readonly changed = output<TrackerExpensesFilter>();
  /** Its close button, or Escape inside it. */
  readonly closed = output();

  readonly #injector = inject(Injector);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly form = viewChild.required(TrackerExpenseFilterFormComponent);
  private readonly title = viewChild.required<unknown, ElementRef<HTMLElement>>('title', {
    read: ElementRef,
  });

  /**
   * Takes the focus to its title, or to the first date.
   * @param {TrackerFilterFocus} target Where.
   * @returns {void}
   */
  focus(target: TrackerFilterFocus): void {
    afterNextRender(
      () => {
        if (target === 'dates') {
          this.form().focusDates();
        } else {
          this.title().nativeElement.focus({ preventScroll: true });
        }
      },
      { injector: this.#injector }
    );
  }

  /**
   * Plays its way out. Not with `animate.leave`, which adds 9 kB to the first files of the application.
   * @returns {Promise<void>} Resolves when it is out of sight, and can be destroyed.
   */
  async leave(): Promise<void> {
    const host = this.#host.nativeElement;

    host.classList.add('leaving');
    // It rejects when something cuts it short.
    await Promise.allSettled(host.getAnimations().map(({ finished }) => finished));
  }

  protected clear(): void {
    this.form().clear();
    this.focus('title');
  }
}

/** Where the filters open. */
export type TrackerFilterFocus = 'title' | 'dates';
