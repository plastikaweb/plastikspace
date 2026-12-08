import { DOCUMENT } from '@angular/common';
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
  linkedSignal,
  LOCALE_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatChipListbox, MatChipListboxChange, MatChipOption } from '@angular/material/chips';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SortConfig } from '@plastik/core/entities';
import { MEMBER_ALLOWLIST_STATUS_CHIPS } from '@plastik/eco/entities';
import {
  EcoAdminAllowlistFilter,
  EcoAdminAllowlistQuery,
  EcoAdminAllowlistSort,
  ecoAdminAllowlistStore,
} from '@plastik/eco-admin/members/data-access';
import { PaginationComponent } from '@plastik/pagination/ui';
import { PocketbasePaginationNavigationDirective } from '@plastik/pagination/util';
import { SharedChipComponent } from '@plastik/shared/chip/ui';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TableSortingConfig, TableSortTexts } from '@plastik/shared/table/entities';
import { SharedTableCellDirective, SharedTableUiComponent } from '@plastik/shared/table/ui';
import { map } from 'rxjs';

import { EcoAdminAllowlistActionsService } from './eco-admin-allowlist-actions.service';
import {
  ecoAdminAllowlistSearchFormConfig,
  EcoAdminAllowlistSearchModel,
} from './eco-admin-allowlist-form.config';
import type { EcoAdminAllowlistRowAction } from './eco-admin-allowlist-row-dialog.component';
import {
  ECO_ADMIN_ALLOWLIST_MENU_COLUMN,
  ECO_ADMIN_ALLOWLIST_STATUS_COLUMN,
  ECO_ADMIN_ALLOWLIST_STICKY_MIN_REM,
  ECO_ADMIN_ALLOWLIST_TABLE_MIN_WIDTH,
  ecoAdminAllowlistColumns,
} from './eco-admin-allowlist-table.config';
import {
  ECO_ADMIN_ALLOWLIST_FILTER_SLUGS,
  ECO_ADMIN_ALLOWLIST_PAGE_SIZE,
  ECO_ADMIN_ALLOWLIST_PAGE_SIZES,
  ECO_ADMIN_ALLOWLIST_SORT_SLUGS,
  ecoAdminAllowlistFilterOf,
  ecoAdminAllowlistRow,
  EcoAdminAllowlistRow,
  ecoAdminAllowlistSortOf,
  ecoAdminAllowlistSortParam,
} from './eco-admin-allowlist-view';
import { ECO_ADMIN_MEMBERS_TITLE_ID } from './eco-admin-members-title';

/** The query parameter of the state filter. */
const FILTER_PARAM = 'estat';

/** The query parameter of the order. */
const SORT_PARAM = 'ordre';

/**
 * The width of the page, in rem, below which the filter bar is compact: the four state chips no
 * longer fit beside the search, so one button holds them in a menu and the reset shrinks to its
 * icon (DESIGN-BRIEF §3.3: the bar collapses on tablet).
 */
export const ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM = 60;

/** The filters, in the order of their chips. */
const FILTERS: readonly { value: EcoAdminAllowlistFilter; labelKey: string }[] = [
  { value: 'ALL', labelKey: 'allowlist.filter.all' },
  { value: 'PENDING', labelKey: 'allowlist.filter.pending' },
  { value: 'CONSUMED', labelKey: 'allowlist.filter.consumed' },
  { value: 'REVOKED', labelKey: 'allowlist.filter.revoked' },
];

/** What the screen shows as a whole. */
type EcoAdminAllowlistView = 'loading' | 'error' | 'empty' | 'list';

/**
 * The member allowlist of a tenant administrator (eco-admin AP-1 1.4, AMBR-04): the addresses that
 * may create an account in the store.
 *
 * The state filter, the order, the page and its size live in the address; the search does not, as
 * in Sol·licituds. The server pages, searches, filters and orders, and counts each state within the
 * search.
 * A row's menu offers what its state allows; a used invitation whose account exists carries a
 * lock instead. Every write goes through a dialog that stays open until the server answers, so
 * this page only moves the focus back when one closes.
 */
@Component({
  selector: 'eco-admin-allowlist',
  imports: [
    MatButton,
    MatChipListbox,
    MatChipOption,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuContent,
    MatMenuItem,
    MatMenuTrigger,
    MatTooltip,
    PaginationComponent,
    PocketbasePaginationNavigationDirective,
    SharedChipComponent,
    SharedFormFeatureComponent,
    SharedTableCellDirective,
    SharedTableUiComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-allowlist.component.html',
  styleUrl: './eco-admin-allowlist.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminAllowlistComponent {
  protected readonly store = inject(ecoAdminAllowlistStore);
  protected readonly searchForm = ecoAdminAllowlistSearchFormConfig();
  protected readonly pageSizes = ECO_ADMIN_ALLOWLIST_PAGE_SIZES;
  protected readonly filters = FILTERS;
  protected readonly chips = MEMBER_ALLOWLIST_STATUS_CHIPS;
  protected readonly statusColumn = ECO_ADMIN_ALLOWLIST_STATUS_COLUMN;
  protected readonly menuColumn = ECO_ADMIN_ALLOWLIST_MENU_COLUMN;
  protected readonly tableMinWidth = ECO_ADMIN_ALLOWLIST_TABLE_MIN_WIDTH;

  readonly #document = inject(DOCUMENT);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);
  readonly #locale = inject(LOCALE_ID);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #translate = inject(TranslateService);
  readonly #actions = inject(EcoAdminAllowlistActionsService);
  private readonly table = viewChild(SharedTableUiComponent, { read: ElementRef });
  readonly #params = toSignal(this.#route.queryParamMap, {
    initialValue: this.#route.snapshot.queryParamMap,
  });
  /** The language of the interface: what is translated in code follows it. */
  readonly #language = toSignal(this.#translate.onLangChange.pipe(map(event => event.lang)), {
    initialValue: this.#translate.getCurrentLang() || '',
  });

  /** What the administrator typed in the search. */
  protected readonly search = signal('');
  /** Bumped to empty the search field. */
  protected readonly searchResets = signal(0);
  /** Whether the table is wide enough to keep the address and the actions in place. */
  protected readonly isStickyPair = signal(true);
  /**
   * Whether the page is too narrow for the state chips. The window is never narrower than the
   * page, so its width settles the first paint of a phone; the observer below corrects the rest.
   */
  protected readonly isCompact = signal(
    (this.#document.defaultView?.innerWidth ?? Infinity) <
      ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM * this.#rootFontSize()
  );

  protected readonly filter = computed(() =>
    ecoAdminAllowlistFilterOf(this.#params().get(FILTER_PARAM))
  );
  protected readonly page = computed(() => Math.max(Number(this.#params().get('page')) || 1, 1));
  protected readonly perPage = computed(() => {
    const perPage = Number(this.#params().get('perPage'));

    return ECO_ADMIN_ALLOWLIST_PAGE_SIZES.includes(perPage)
      ? perPage
      : ECO_ADMIN_ALLOWLIST_PAGE_SIZE;
  });
  protected readonly sort = computed<EcoAdminAllowlistSort>(
    () => ecoAdminAllowlistSortOf(this.#params().get(SORT_PARAM)),
    { equal: (one, other) => one.field === other.field && one.direction === other.direction }
  );
  /** The order as the table takes it: the sort id of the column, and the direction. */
  protected readonly tableSort = computed<TableSortingConfig>(() => [
    ECO_ADMIN_ALLOWLIST_SORT_SLUGS[this.sort().field],
    this.sort().direction,
  ]);
  readonly #query = computed<EcoAdminAllowlistQuery>(() => ({
    page: this.page(),
    perPage: this.perPage(),
    search: this.search().trim(),
    state: this.filter(),
    sort: this.sort(),
  }));

  protected readonly isSearching = computed(() => this.search().trim() !== '');
  protected readonly isFiltering = computed(() => this.isSearching() || this.filter() !== 'ALL');

  /** Whether a page has been read since the screen opened, or since the store was emptied. */
  readonly #hasLoaded = linkedSignal<string, boolean>({
    source: this.store.status,
    computation: (status, previous) =>
      status === 'loaded' || (status !== 'idle' && (previous?.value ?? false)),
  });

  /**
   * What the screen shows. The list is empty only when a page read with no search counts no
   * address at all: a filter or a search with no match is the list with no results.
   */
  protected readonly view = computed<EcoAdminAllowlistView>(() => {
    const status = this.store.status();

    if (!this.#hasLoaded()) {
      return status === 'error' ? 'error' : 'loading';
    }

    const isWholeListEmpty =
      status === 'loaded' && this.store.query()?.search === '' && this.store.counts().ALL === 0;

    return isWholeListEmpty ? 'empty' : 'list';
  });

  protected readonly rows = computed<EcoAdminAllowlistRow[]>(() =>
    this.store.rows().map(entry => ecoAdminAllowlistRow(entry, this.#locale))
  );
  protected readonly hasNoResults = computed(
    () =>
      this.store.status() === 'loaded' && this.rows().length === 0 && !this.store.isPageOutOfRange()
  );

  /**
   * Why there are no results. The search is the cause only when it matches nothing under any
   * filter; with matches elsewhere, which the chips count, it is the filter that leaves none.
   */
  protected readonly isSearchWithoutMatch = computed(
    () => this.isSearching() && (this.filter() === 'ALL' || this.store.counts().ALL === 0)
  );

  /** The filters with their texts: the label, and the count of the last read when there is one. */
  protected readonly filterOptions = computed(() => {
    this.#language();

    const counts = this.store.counts();

    return FILTERS.map(({ value, labelKey }) => {
      const label = this.#translate.instant(labelKey) as string;
      const count = counts[value];

      return {
        value,
        label:
          count === null
            ? label
            : (this.#translate.instant('allowlist.filter.counted', { label, count }) as string),
      };
    });
  });
  protected readonly currentFilter = computed(
    () =>
      this.filterOptions().find(({ value }) => value === this.filter()) ?? this.filterOptions()[0]
  );

  /** What the table says of sorting, in the language of the interface. */
  protected readonly sortTexts = computed<TableSortTexts>(() => {
    this.#language();

    return {
      action: column => this.#translate.instant('allowlist.table.sortBy', { column }) as string,
      announcement: (column, direction) =>
        this.#translate.instant('allowlist.table.sorted', { column, direction }) as string,
    };
  });

  protected readonly columns = computed(() => {
    // The table prints the titles as given: they are translated here, again with each language.
    this.#language();

    return ecoAdminAllowlistColumns(key => this.#translate.instant(key), this.isStickyPair());
  });

  /** What the page read last says, as the table's name: the filter, the count and the search. */
  readonly #liveCaption = computed(() => {
    this.#language();

    const query = this.store.query();
    const filter = FILTERS.find(({ value }) => value === (query?.state ?? 'ALL')) ?? FILTERS[0];

    return this.#translate.instant(
      query?.search ? 'allowlist.table.captionSearch' : 'allowlist.table.caption',
      {
        count: this.store.total(),
        filter: this.#translate.instant(filter.labelKey),
        query: query?.search ?? '',
      }
    ) as string;
  });

  /**
   * The bones of the skeleton shown while the first page is out: the four filters, or the one
   * button that holds them on a narrow page, and five rows.
   */
  protected readonly skeletonChips = computed(() =>
    Array.from({ length: this.isCompact() ? 1 : FILTERS.length })
  );
  protected readonly skeletonRows = Array.from({ length: 5 });

  /**
   * The table's name, which a polite region also says after each read. It keeps what the last
   * read said while the next one is out, so it never names a filter with the count of another.
   */
  protected readonly caption = linkedSignal<{ isLoaded: boolean; text: string }, string>({
    source: () => ({ isLoaded: this.store.status() === 'loaded', text: this.#liveCaption() }),
    computation: ({ isLoaded, text }, previous) => (isLoaded ? text : (previous?.value ?? '')),
  });

  constructor() {
    // The addresses do not outlive the screen.
    inject(DestroyRef).onDestroy(() => this.store.clear());

    // After an add the new addresses are on top of «Totes», newest first: the list goes there to
    // show them.
    this.#actions.added$.pipe(takeUntilDestroyed()).subscribe(() => this.#showAll(true));

    let loaded: EcoAdminAllowlistQuery | null = null;

    effect(() => {
      const query = this.#query();
      // The store empties itself when the cooperative changes: the same page is then read again.
      const isEmptied = this.store.status() === 'idle';

      untracked(() => {
        if (query !== loaded || isEmptied) {
          loaded = query;
          void this.store.load(query);
        }
      });
    });

    // The last row of the last page was deleted, or the list shrank: step back to the last page.
    effect(() => {
      if (!this.store.isPageOutOfRange()) {
        return;
      }

      const last = Math.max(Math.ceil(this.store.total() / this.perPage()), 1);

      untracked(() => {
        if (last !== this.page()) {
          this.#navigate({ page: last === 1 ? null : last }, true);
        }
      });
    });

    // DESIGN-BRIEF, DS §13-ter, clause 9: the address and the actions stay in place only while
    // the table is wide enough to leave something to scroll between them.
    effect(onCleanup => {
      const table = this.table()?.nativeElement as HTMLElement | undefined;

      if (!table || typeof ResizeObserver === 'undefined') {
        return;
      }

      const rootFontSize = this.#rootFontSize();
      const observer = new ResizeObserver(([entry]) => {
        const { width } = entry.contentRect;

        // Hidden while it has no rows, it measures nothing.
        if (width > 0) {
          this.isStickyPair.set(width >= ECO_ADMIN_ALLOWLIST_STICKY_MIN_REM * rootFontSize);
        }
      });

      observer.observe(table);
      onCleanup(() => observer.disconnect());
    });

    // The filter bar follows the room the page has, whatever the side navigation takes.
    if (typeof ResizeObserver !== 'undefined') {
      const rootFontSize = this.#rootFontSize();
      const observer = new ResizeObserver(([entry]) => {
        const { width } = entry.contentRect;

        if (width > 0) {
          this.isCompact.set(width < ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM * rootFontSize);
        }
      });

      observer.observe(this.#host.nativeElement);
      inject(DestroyRef).onDestroy(() => observer.disconnect());
    }
  }

  /**
   * The id of a row's menu button, where the focus returns after a dialog.
   * @param {string} id The row.
   * @returns {string} The id.
   */
  protected triggerId(id: string): string {
    return `eco-admin-allowlist-actions-${id}`;
  }

  /**
   * Keeps what was typed and goes back to the first page.
   * @param {EcoAdminAllowlistSearchModel} model The search form's model.
   * @returns {void}
   */
  protected onSearch(model: EcoAdminAllowlistSearchModel): void {
    const search = model.search ?? '';

    if (search !== this.search()) {
      this.search.set(search);

      if (this.page() !== 1) {
        this.#navigate({ page: null });
      }
    }
  }

  /**
   * Switches the state filter; the search stays, the page goes back to the first.
   *
   * A click on the selected chip deselects it, and the listbox then reports no value. The list
   * always has a filter, so the chip is selected again and nothing else happens.
   * @param {MatChipListboxChange} change The listbox's change.
   * @returns {void}
   */
  protected onFilter(change: MatChipListboxChange): void {
    const filter = change.value as EcoAdminAllowlistFilter | undefined;

    if (filter === undefined) {
      change.source.value = this.filter();

      return;
    }

    this.setFilter(filter);
  }

  /**
   * Shows the addresses of one state, or all of them, from the first page.
   * @param {EcoAdminAllowlistFilter} filter The state, or `ALL`.
   * @returns {void}
   */
  protected setFilter(filter: EcoAdminAllowlistFilter): void {
    if (filter !== this.filter()) {
      this.#navigate({
        [FILTER_PARAM]: filter === 'ALL' ? null : ECO_ADMIN_ALLOWLIST_FILTER_SLUGS[filter],
        page: null,
      });
    }
  }

  /**
   * Orders the list by the column whose header was clicked, from the first page.
   * @param {SortConfig} sort The sort id of the column and the new direction.
   * @returns {void}
   */
  protected onSort({ active, direction }: SortConfig): void {
    this.#navigate({
      [SORT_PARAM]: ecoAdminAllowlistSortParam(
        ecoAdminAllowlistSortOf(`${direction === 'desc' ? '-' : ''}${active}`)
      ),
      page: null,
    });
  }

  /**
   * Shows every address again. The order stays: a reset clears the filters, never the order
   * (DESIGN-BRIEF §3.3, the reset-filters rule). The button that asked for it leaves the screen,
   * so the focus goes to the search.
   * @returns {void}
   */
  protected clearFilters(): void {
    this.#showAll();
    this.#host.nativeElement.querySelector<HTMLElement>('.allowlist-search input')?.focus();
  }

  /**
   * Opens the add dialog from the empty list. When it adds, the button that opened it is gone
   * with the empty state, and the focus goes to the section's heading (WCAG 2.4.3).
   * @returns {void}
   */
  protected add(): void {
    this.#actions.add().subscribe(() =>
      afterNextRender(
        () => {
          const active = this.#document.activeElement;

          if (active === null || active === this.#document.body) {
            this.#heading()?.focus();
          }
        },
        { injector: this.#injector }
      )
    );
  }

  /**
   * Opens the dialog of one write to a row, and puts the focus back on the row when it closes.
   *
   * The menu item that opened it no longer exists. The focus goes to the row's menu button; when
   * the row has left the page, to the button now in its place (the next row, or the last); with
   * no row left, to the section's heading.
   * @param {EcoAdminAllowlistRowAction} action What to do.
   * @param {EcoAdminAllowlistRow} row The row.
   * @returns {void}
   */
  protected onAction(action: EcoAdminAllowlistRowAction, row: EcoAdminAllowlistRow): void {
    const id = this.triggerId(row.id);
    const index = this.#triggers().findIndex(trigger => trigger.id === id);

    this.#actions.write(action, row).subscribe(() =>
      afterNextRender(
        () => {
          const triggers = this.#triggers();
          const target =
            triggers.find(trigger => trigger.id === id) ??
            triggers[Math.min(Math.max(index, 0), triggers.length - 1)] ??
            this.#heading();

          target?.focus();
        },
        { injector: this.#injector }
      )
    );
  }

  /**
   * Empties the search and the filter, back on the first page.
   * @param {boolean} [isDefaultOrder] Whether the list also goes back to the newest first.
   * @returns {void}
   */
  #showAll(isDefaultOrder = false): void {
    this.search.set('');
    this.searchResets.update(count => count + 1);
    this.#navigate({
      [FILTER_PARAM]: null,
      page: null,
      ...(isDefaultOrder ? { [SORT_PARAM]: null } : {}),
    });
  }

  /**
   * The root font size, which every width written in rem is measured against.
   * @returns {number} The size in pixels.
   */
  #rootFontSize(): number {
    const view = this.#document.defaultView;

    return parseFloat(view?.getComputedStyle(this.#document.documentElement).fontSize || '16');
  }

  /**
   * The menu buttons of the rows on screen, in order.
   * @returns {HTMLElement[]} The buttons.
   */
  #triggers(): HTMLElement[] {
    return Array.from(
      this.#host.nativeElement.querySelectorAll<HTMLElement>('button.allowlist-actions')
    );
  }

  /**
   * The heading of the members section, which lives in the shell around this page.
   * @returns {HTMLElement | null} The heading.
   */
  #heading(): HTMLElement | null {
    return this.#document.getElementById(ECO_ADMIN_MEMBERS_TITLE_ID);
  }

  /**
   * Merges query parameters into the address.
   * @param {Record<string, string | number | null>} queryParams The parameters; null removes one.
   * @param {boolean} [replaceUrl] Whether the address replaces the current one in the history.
   * @returns {void}
   */
  #navigate(queryParams: Record<string, string | number | null>, replaceUrl = false): void {
    void this.#router.navigate(['.'], {
      relativeTo: this.#route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }
}
