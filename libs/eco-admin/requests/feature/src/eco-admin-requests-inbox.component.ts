import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatTabLink, MatTabNav, MatTabNavPanel } from '@angular/material/tabs';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import {
  ecoAdminRequestsStore,
  EcoAdminRequestsTray,
} from '@plastik/eco-admin/requests/data-access';
import { PaginationComponent } from '@plastik/pagination/ui';
import { PocketbasePaginationNavigationDirective } from '@plastik/pagination/util';
import { SharedFormFeatureComponent } from '@plastik/shared/form';

import { EcoAdminRequestDismissService } from './eco-admin-request-dismiss.service';
import { EcoAdminRequestRowComponent } from './eco-admin-request-row.component';
import { ECO_ADMIN_REQUEST_SHEET_TITLE_ID } from './eco-admin-request-sheet.component';
import {
  ECO_ADMIN_MESSAGES_BATCH,
  ECO_ADMIN_RESOLVED_PAGE_SIZES,
  ecoAdminRequestMatches,
} from './eco-admin-request-view';
import {
  ecoAdminRequestsSearchFormConfig,
  EcoAdminRequestsSearchModel,
} from './eco-admin-requests-form.config';

/** The segment of a tray (design round 30: the segment is the state). */
export type EcoAdminRequestsSegment = 'pending' | 'resolved';

/** The query parameter of the tray, and its value for Missatges. */
const TRAY_PARAM = 'safata';
const MESSAGES_TRAY = 'missatges';
/** The query parameter of the segment, and its value for Resolts. */
const SEGMENT_PARAM = 'estat';
const RESOLVED_SEGMENT = 'resolts';

/**
 * The requests inbox of a tenant administrator (eco-admin AP-1 1.1; REQUIREMENTS AREQ-01..03,
 * design rounds 27.3 and 30).
 *
 * The tabs are the object (Sol·licituds, Missatges) and the segment is the state (Pendents,
 * Resolts); both live in the address, so a link can open Missatges and the back button works.
 * Sol·licituds › Pendents renders whole in two fixed sections; Missatges › Pendents shows batches of
 * 25; the Resolts segments are paged on the server. The detail opens in a side sheet over the list,
 * on the child route `:id`.
 */
@Component({
  selector: 'eco-admin-requests-inbox',
  imports: [
    EcoAdminRequestRowComponent,
    MatButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatIcon,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MatTabLink,
    MatTabNav,
    MatTabNavPanel,
    PaginationComponent,
    PocketbasePaginationNavigationDirective,
    RouterLink,
    RouterOutlet,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-requests-inbox.component.html',
  styleUrl: './eco-admin-requests-inbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestsInboxComponent {
  protected readonly store = inject(ecoAdminRequestsStore);
  protected readonly searchForm = ecoAdminRequestsSearchFormConfig();
  protected readonly pageSizes = ECO_ADMIN_RESOLVED_PAGE_SIZES;
  protected readonly sheetTitleId = ECO_ADMIN_REQUEST_SHEET_TITLE_ID;
  protected readonly messagesTray = MESSAGES_TRAY;
  protected readonly resolvedSegment = RESOLVED_SEGMENT;

  readonly #document = inject(DOCUMENT);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('inboxHeading');
  private readonly sheet = viewChild.required(MatSidenav, { read: ElementRef });
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #dismissal = inject(EcoAdminRequestDismissService);
  readonly #params = toSignal(this.#route.queryParamMap, {
    initialValue: this.#route.snapshot.queryParamMap,
  });

  /** What the administrator typed in the search; a change of tab clears it. */
  protected readonly search = signal('');
  /** Bumped to empty the search field. */
  protected readonly searchResets = signal(0);
  /** How many batches of Missatges › Pendents are on screen. */
  protected readonly messageBatches = signal(1);
  /** Whether the side sheet's route is active. */
  protected readonly isDetailOpen = signal(false);

  protected readonly tray = computed<EcoAdminRequestsTray>(() =>
    this.#params().get(TRAY_PARAM) === MESSAGES_TRAY ? 'messages' : 'requests'
  );
  protected readonly segment = computed<EcoAdminRequestsSegment>(() =>
    this.#params().get(SEGMENT_PARAM) === RESOLVED_SEGMENT ? 'resolved' : 'pending'
  );
  protected readonly page = computed(() => Math.max(Number(this.#params().get('page')) || 1, 1));
  protected readonly perPage = computed(() => {
    const perPage = Number(this.#params().get('perPage'));

    return ECO_ADMIN_RESOLVED_PAGE_SIZES.includes(perPage)
      ? perPage
      : ECO_ADMIN_RESOLVED_PAGE_SIZES[0];
  });

  /** The instant every clock and age on screen is computed against: when the queue was read. */
  protected readonly now = computed(() => new Date(this.store.loadedAt() || Date.now()));

  protected readonly rgpdRequests = computed(() =>
    this.store.rgpdRequests().filter(request => ecoAdminRequestMatches(request, this.search()))
  );
  protected readonly membershipRequests = computed(() =>
    this.store
      .membershipRequests()
      .filter(request => ecoAdminRequestMatches(request, this.search()))
  );
  protected readonly matchingMessages = computed(() =>
    this.store.pendingMessages().filter(request => ecoAdminRequestMatches(request, this.search()))
  );
  protected readonly shownMessages = computed(() =>
    this.matchingMessages().slice(0, this.messageBatches() * ECO_ADMIN_MESSAGES_BATCH)
  );

  /** The pending count of the tray on screen: the tab and the segment say the same. */
  protected readonly pendingCount = computed(() =>
    this.tray() === 'messages'
      ? this.store.pendingMessages().length
      : this.store.pendingRequests().length
  );
  protected readonly resolvedCount = computed(() => this.store.resolvedTotals()[this.tray()]);
  protected readonly isSearching = computed(() => this.search().trim() !== '');

  constructor() {
    void this.store.refresh();
    void this.store.loadResolvedTotals();

    // A new tab starts from an empty search and the first batch (design round 30). Only a change
    // does: on the first run the search form is not built yet and has nothing to empty.
    let previousTray: EcoAdminRequestsTray | null = null;

    effect(() => {
      const tray = this.tray();

      if (previousTray !== null && tray !== previousTray) {
        untracked(() => {
          this.search.set('');
          this.searchResets.update(count => count + 1);
          this.messageBatches.set(1);
        });
      }

      previousTray = tray;
    });

    // The Resolts segment on screen follows its page and the search.
    effect(() => {
      if (this.segment() !== 'resolved') {
        return;
      }

      const query = {
        tray: this.tray(),
        page: this.page(),
        perPage: this.perPage(),
        search: this.search(),
      };

      untracked(() => void this.store.loadResolved(query));
    });
  }

  /**
   * The query parameters that open a tray, on its pending segment and first page.
   * @param {EcoAdminRequestsTray} tray The tray.
   * @returns {Record<string, string | null>} The parameters, merged into the address.
   */
  protected trayParams(tray: EcoAdminRequestsTray): Record<string, string | null> {
    return {
      [TRAY_PARAM]: tray === 'messages' ? MESSAGES_TRAY : null,
      [SEGMENT_PARAM]: null,
      page: null,
      perPage: null,
    };
  }

  /**
   * Switches the segment; the search stays, the page goes back to the first.
   * @param {EcoAdminRequestsSegment} segment The segment.
   * @returns {void}
   */
  protected selectSegment(segment: EcoAdminRequestsSegment): void {
    void this.#router.navigate(['.'], {
      relativeTo: this.#route,
      queryParams: {
        [SEGMENT_PARAM]: segment === 'resolved' ? RESOLVED_SEGMENT : null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  /**
   * Keeps what was typed; a new search starts Missatges from its first batch again.
   * @param {EcoAdminRequestsSearchModel} model The search form's model.
   * @returns {void}
   */
  protected onSearch(model: EcoAdminRequestsSearchModel): void {
    const search = model.search ?? '';

    if (search !== this.search()) {
      this.search.set(search);
      this.messageBatches.set(1);

      if (this.segment() === 'resolved' && this.page() !== 1) {
        void this.#router.navigate(['.'], {
          relativeTo: this.#route,
          queryParams: { page: null },
          queryParamsHandling: 'merge',
        });
      }
    }
  }

  /**
   * The in-progress orders of a request's linked account.
   * @param {EcoTenantRequest} request The request.
   * @returns {number | null} The count; null with no linked account or when the lookup failed.
   */
  protected ordersOf(request: EcoTenantRequest): number | null {
    const counts = this.store.inFlightOrders();

    return request.user && counts ? (counts[request.user] ?? 0) : null;
  }

  /**
   * Discards a message from its row, after the light confirm (AREQ-08).
   * The confirm gives the focus back to the «×» that opened it, and that row then leaves the list:
   * the focus goes to the inbox's heading instead of falling to the document (WCAG 2.4.3).
   * @param {EcoTenantRequest} request The message.
   * @returns {void}
   */
  protected onDiscard(request: EcoTenantRequest): void {
    this.#dismissal.dismissMessage(request).subscribe(isConfirmed => {
      if (isConfirmed) {
        this.heading().nativeElement.focus();
      }
    });
  }

  /** Shows the next batch of messages. */
  protected loadMoreMessages(): void {
    this.messageBatches.update(count => count + 1);
  }

  /**
   * Keeps the focus on the page once the sheet has closed.
   * The sheet gives it back to the row that opened it; a dismissed row has left the list, and
   * the focus would fall to the document, so it goes to the inbox's heading (WCAG 2.4.3).
   * @param {boolean} isOpen Whether the sheet is open now.
   * @returns {void}
   */
  protected onSheetToggled(isOpen: boolean): void {
    const active = this.#document.activeElement;
    const isLost =
      active === null ||
      active === this.#document.body ||
      this.sheet().nativeElement.contains(active);

    if (!isOpen && isLost) {
      this.heading().nativeElement.focus();
    }
  }

  /** The sheet closed by itself (Escape, the backdrop): back to the list. */
  protected onSheetClosed(): void {
    if (this.isDetailOpen()) {
      void this.#router.navigate(['.'], {
        relativeTo: this.#route,
        queryParamsHandling: 'preserve',
      });
    }
  }
}
