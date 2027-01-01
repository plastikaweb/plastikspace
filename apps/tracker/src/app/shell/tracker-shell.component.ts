import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatFabButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { isActive, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatThemeToggleService } from '@plastik/shared/mat-theme-toggle';
import { leaveWhenSignedOut } from '@plastik/tracker/auth/data-access';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { TRACKER_URLS } from '@plastik/tracker/entities';
import { map, of, switchMap, timer } from 'rxjs';

import { TRACKER_APP_NAME } from '../app-name';
import { ExpenseEditorLoaderService } from './expense-editor-loader.service';
import { TRACKER_NAV } from './tracker-nav';
import { whenIdle } from './when-idle';

/**
 * How long a screen may take to open before the bones stand in for it. Under it they would only flicker.
 */
const SLOW_NAVIGATION_MS = 300;

/**
 * The frame of the signed-in screens: the navigation, the main landmark and the heading of the open
 * section, which its screen does not repeat. The navigation is one element, at the bottom of the page
 * or, from the `desk` breakpoint, at its side.
 */
@Component({
  selector: 'tracker-shell',
  imports: [MatFabButton, MatIcon, MatIconButton, RouterLink, RouterOutlet, TranslatePipe],
  templateUrl: './tracker-shell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex min-h-dvh flex-col desk:flex-row',
  },
})
export class TrackerShellComponent {
  readonly #router = inject(Router);
  protected readonly expenseEditor = inject(ExpenseEditorLoaderService);

  protected readonly appName = TRACKER_APP_NAME;
  protected readonly morePath = TRACKER_URLS.more;
  protected readonly entries = TRACKER_NAV.map(entry => ({
    ...entry,
    isOpen: isActive(entry.path, this.#router),
  }));

  /**
   * The entry of the bottom bar that has the button to add an expense before it: that is its middle.
   */
  protected readonly entryAfterAdd = TRACKER_NAV.filter(entry => entry.shownOn !== 'side').find(
    (_entry, index, { length }) => index === Math.floor(length / 2)
  )?.path;

  protected readonly openEntry = computed(() => this.entries.find(entry => entry.isOpen()));
  protected readonly isUnderMore = computed(() => this.openEntry()?.shownOn === 'side');

  /**
   * Whether another screen is taking long to open.
   */
  protected readonly isLoading = toSignal(
    toObservable(computed(() => this.#router.currentNavigation() !== null)).pipe(
      switchMap(isNavigating =>
        isNavigating ? timer(SLOW_NAVIGATION_MS).pipe(map(() => true)) : of(false)
      )
    ),
    { initialValue: false }
  );

  constructor() {
    leaveWhenSignedOut();
    // Creating it is what puts the stored theme on the page. The script of `index.html` has applied it
    // by then: at the start of the app, the service would add 60 kB to the first files.
    inject(MatThemeToggleService);
    this.expenseEditor.preload();

    // Here and not in the bin, which somebody may never open: an expense that is over, and that nobody
    // sees, would keep its tags from being deleted.
    const expenses = inject(trackerExpensesStore);

    inject(DestroyRef).onDestroy(
      whenIdle(inject(DOCUMENT).defaultView, () => void expenses.purgeExpired())
    );
  }

  /**
   * How an entry says that it is the current one. «Més» also says it, in another way, while one of the
   * sections it leads to is open: on a narrow screen those have no entry of their own.
   * @param {(typeof this.entries)[number]} entry The entry of the navigation.
   * @returns {'page' | 'true' | null} The value of its `aria-current`.
   */
  protected currentState(entry: (typeof this.entries)[number]): 'page' | 'true' | null {
    if (entry.isOpen()) return 'page';

    return entry.path === TRACKER_URLS.more && this.isUnderMore() ? 'true' : null;
  }
}
