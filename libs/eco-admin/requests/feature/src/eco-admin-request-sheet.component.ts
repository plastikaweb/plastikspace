import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  EnvironmentInjector,
  inject,
  Injector,
  input,
  linkedSignal,
  resource,
} from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TENANT_REQUEST_STATUS_CHIPS } from '@plastik/eco/entities';
import { ecoPbDate } from '@plastik/eco/util';
import {
  ecoAdminRequestsStore,
  ecoAdminRgpdChip,
  ecoAdminRgpdClock,
} from '@plastik/eco-admin/requests/data-access';
import { SharedChipComponent } from '@plastik/shared/chip/ui';
import { SharedFormFeatureComponent } from '@plastik/shared/form';

import { EcoAdminRequestDismissDialogComponent } from './eco-admin-request-dismiss-dialog.component';
import { EcoAdminRequestDismissService } from './eco-admin-request-dismiss.service';
import { EcoAdminRequestReplyService } from './eco-admin-request-reply.service';
import {
  ECO_ADMIN_REQUEST_MARKERS,
  ECO_ADMIN_REQUEST_TITLE_KEYS,
  ECO_ADMIN_REQUEST_TYPE_KEYS,
} from './eco-admin-request-view';
import {
  ecoAdminRequestDismissFormConfig,
  EcoAdminRequestDismissModel,
} from './eco-admin-requests-form.config';

/** The id of the sheet's title, which names the sheet. */
export const ECO_ADMIN_REQUEST_SHEET_TITLE_ID = 'eco-admin-request-sheet-title';

/**
 * The detail of a request, in the side sheet over the list (`/sol-licituds/:id`, DESIGN-BRIEF: the
 * state of the sheet lives in the URL). It reads the request from the lists already loaded, or
 * fetches it when the address was opened directly.
 *
 * A pending request can be dismissed: for an account deletion the reason is written here and is
 * the legal reply; for a signup or an exit a dialog asks for an optional one; a message asks a
 * light confirm. A message and an account deletion can also be answered (AP-1 1.1b, AREQ-07 and
 * AREQ-08): the answer resolves the message and leaves the deletion pending, where a second reply
 * gives a new planned date. Approving and executing arrive with 1.7 and 1.6.
 */
@Component({
  selector: 'eco-admin-request-sheet',
  imports: [
    DatePipe,
    MatButton,
    MatIcon,
    MatIconButton,
    SharedChipComponent,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-request-sheet.component.html',
  styleUrl: './eco-admin-request-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestSheetComponent {
  /** The request's id, from the route. */
  readonly id = input.required<string>();

  protected readonly store = inject(ecoAdminRequestsStore);
  protected readonly titleId = ECO_ADMIN_REQUEST_SHEET_TITLE_ID;
  protected readonly reasonForm = ecoAdminRequestDismissFormConfig(true);

  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #dialog = inject(MatDialog);
  readonly #injector = inject(Injector);
  /** The injector of the inbox route: it outlives this sheet, which the reply dialog may too. */
  readonly #routeInjector = inject(EnvironmentInjector);
  readonly #translate = inject(TranslateService);
  readonly #dismissal = inject(EcoAdminRequestDismissService);
  readonly #reply = inject(EcoAdminRequestReplyService);

  /** What was written for a dismissal of this request that was undone or failed. */
  readonly #dismissalDraft = computed(() => this.#dismissal.draftOf(this.id()));

  /** What the reason form starts from: the reason kept for this request, or nothing. */
  protected readonly reasonModel = computed<EcoAdminRequestDismissModel>(() => ({
    reason: this.#dismissalDraft()?.reason ?? '',
  }));

  /** The reason being written; it starts again with each request. */
  protected readonly reason = linkedSignal(() => this.#dismissalDraft()?.reason ?? '');

  /** The request as the lists hold it, if they do. */
  readonly #known = computed(() => {
    const id = this.id();

    return (
      this.store.pending().find(request => request.id === id) ??
      this.store.resolved().find(request => request.id === id) ??
      null
    );
  });

  /** The request read on its own, when the lists do not hold it. */
  readonly #fetched = resource({
    params: () => (this.#known() ? undefined : this.id()),
    loader: ({ params }) => this.store.fetchOne(params),
  });

  protected readonly request = computed(() => this.#known() ?? this.#fetched.value() ?? null);
  protected readonly isLoading = computed(() => !this.#known() && this.#fetched.isLoading());
  protected readonly now = computed(() => new Date(this.store.loadedAt() || Date.now()));

  protected readonly marker = computed(() => {
    const request = this.request();

    return request ? ECO_ADMIN_REQUEST_MARKERS[request.type] : '';
  });

  protected readonly titleKey = computed(() => {
    const request = this.request();

    return request ? ECO_ADMIN_REQUEST_TITLE_KEYS[request.type] : '';
  });

  protected readonly typeKey = computed(() => {
    const request = this.request();

    return request ? ECO_ADMIN_REQUEST_TYPE_KEYS[request.type] : '';
  });

  protected readonly isPending = computed(() => this.request()?.status === 'PENDING');
  protected readonly isRgpd = computed(() => this.request()?.type === 'ACCOUNT_DELETION');

  protected readonly isMessage = computed(() => this.request()?.type === 'CONTACT');

  /** Every pending request can be dismissed here. */
  protected readonly canDismiss = this.isPending;

  /**
   * A pending message or account deletion can be answered here. A signup is answered when it is
   * approved, and the server takes one reply per request, so answering it now would spend the one
   * the approval needs (1.7); an exit takes a note, not a reply (AREQ-06).
   */
  protected readonly canReply = computed(
    () => this.isPending() && (this.isMessage() || this.isRgpd())
  );

  /** Whether a write of this request waits for its snackbar or is on its way: no second one. */
  protected readonly isBusy = computed(() => {
    const id = this.id();

    return this.store.replyingIds().includes(id) || this.store.heldIds().includes(id);
  });

  /** An account deletion is dismissed only with a reason: it is the legal reply. */
  protected readonly isDismissDisabled = computed(
    () => this.isBusy() || (this.isRgpd() && this.reason().trim() === '')
  );

  protected readonly dismissKey = computed(() =>
    this.isMessage() ? 'requests.message.discard' : 'requests.dismiss.confirm'
  );

  /** A deletion already answered is answered again only to give a new date (AREQ-09). */
  protected readonly replyKey = computed(() => {
    if (this.isMessage()) {
      return 'requests.reply.action';
    }

    return this.request()?.repliedAt
      ? 'requests.reply.actionNewDate'
      : 'requests.reply.actionMember';
  });

  /** The art. 12.3 clock of a pending account deletion. */
  protected readonly clock = computed(() => {
    const request = this.request();

    return request && this.isPending() && this.isRgpd()
      ? ecoAdminRgpdClock(request.created, this.now())
      : null;
  });

  /** The chip of the header: the deadline of a pending account deletion, else the status. */
  protected readonly chip = computed(() => {
    const request = this.request();

    if (!request) {
      return null;
    }

    if (this.isPending() && this.isRgpd()) {
      return ecoAdminRgpdChip(request, this.now());
    }

    return {
      labelKey: TENANT_REQUEST_STATUS_CHIPS.labels[request.status],
      params: {},
      icon: TENANT_REQUEST_STATUS_CHIPS.icons[request.status],
      type: TENANT_REQUEST_STATUS_CHIPS.types[request.status],
    };
  });

  protected readonly inFlightOrders = computed(() => {
    const user = this.request()?.user;
    const counts = this.store.inFlightOrders();

    return user && counts ? (counts[user] ?? 0) : null;
  });

  /**
   * Turns a PocketBase date into an instant for the date pipe.
   * @param {string} value The date, or an empty string.
   * @returns {Date | null} The instant, or null when unset.
   */
  protected dateOf(value: string): Date | null {
    return value ? ecoPbDate(value) : null;
  }

  /**
   * Keeps the reason the administrator is writing.
   * @param {EcoAdminRequestDismissModel} model The form's model.
   * @returns {void}
   */
  protected onReasonChange(model: EcoAdminRequestDismissModel): void {
    this.reason.set(model.reason ?? '');
  }

  /** Back to the list; the sheet closes with the route. */
  protected close(): void {
    void this.#router.navigate(['..'], {
      relativeTo: this.#route,
      queryParamsHandling: 'preserve',
    });
  }

  /**
   * Opens the reply dialog.
   * Once a reply is written the sheet closes and the snackbar offers «Desfés».
   */
  protected reply(): void {
    const request = this.request();

    if (!request || !this.canReply() || this.isBusy()) {
      return;
    }

    this.#reply.open(request, this.#routeInjector).subscribe(isWaiting => {
      if (isWaiting) {
        this.close();
      }
    });
  }

  /**
   * Dismisses the request and closes the sheet; the snackbar offers «Desfés».
   * An account deletion goes at once with the written reason; a message asks a light confirm; any
   * other request asks through the dialog first.
   */
  protected dismiss(): void {
    const request = this.request();

    if (!request || !this.canDismiss() || this.isDismissDisabled()) {
      return;
    }

    if (this.isMessage()) {
      this.#dismissal.dismissMessage(request).subscribe(isConfirmed => {
        if (isConfirmed) {
          this.close();
        }
      });

      return;
    }

    if (this.isRgpd()) {
      this.#dismissal.dismiss(request, { reason: this.reason(), shouldSendReply: true });
      this.close();

      return;
    }

    const dialogRef = this.#dialog.open(EcoAdminRequestDismissDialogComponent, {
      injector: this.#injector,
      width: '32rem',
    });

    dialogRef.componentRef?.setInput(
      'title',
      this.#translate.instant(this.titleKey(), { name: request.name })
    );
    dialogRef.componentRef?.setInput('initial', this.#dismissalDraft());
    dialogRef.afterClosed().subscribe(dismissal => {
      if (dismissal) {
        this.#dismissal.dismiss(request, dismissal);
        this.close();
      }
    });
  }
}
