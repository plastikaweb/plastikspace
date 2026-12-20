import { hasModifierKey } from '@angular/cdk/keycodes';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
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
  ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES,
  EcoAdminAllowlistAddProgress,
  ecoAdminAllowlistAddressesOf,
  ecoAdminAllowlistStore,
} from '@plastik/eco-admin/members/data-access';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { debounceTime, filter, from, of, switchMap } from 'rxjs';

import {
  ecoAdminAllowlistAddFormConfig,
  EcoAdminAllowlistAddModel,
} from './eco-admin-allowlist-form.config';

/** How long the dialog waits after the last keystroke before it asks which addresses are listed. */
export const ECO_ADMIN_ALLOWLIST_LOOKUP_WAIT_MS = 400;

/** What a run that did not add everything left behind. */
interface AddFailure {
  /** Addresses added by that run. */
  readonly added: number;
  /** Addresses that were not, now back in the field. */
  readonly failed: number;
  /** Those of them the server refused as addresses: sending them again changes nothing. */
  readonly invalid: readonly string[];
}

/**
 * Adds addresses to the allowlist (AMBR-04): free text in, one invitation per address out.
 *
 * It reads the addresses out of whatever is pasted, says how many it found and, once a lookup
 * answers, how many are on the list already and will be skipped. The lookup is a hint: when it
 * fails the dialog claims nothing, and the unique index of the server decides. One submit sends at
 * most `ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES`, one after another, with its progress on screen; it
 * cannot be cancelled halfway. A run that fails keeps the dialog open with the addresses that did
 * not go in back in the field, and sending them again is safe.
 *
 * It closes with how many addresses were added (0 when all were on the list already), or with
 * nothing when cancelled before adding any. Open it with `disableClose`: it decides itself when
 * Escape and the backdrop may close it.
 */
@Component({
  selector: 'eco-admin-allowlist-add-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatProgressBar,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-allowlist-add-dialog.component.html',
  styleUrl: './eco-admin-allowlist-add-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminAllowlistAddDialogComponent {
  readonly #store = inject(ecoAdminAllowlistStore);
  readonly #dialogRef =
    inject<MatDialogRef<EcoAdminAllowlistAddDialogComponent, number>>(MatDialogRef);

  protected readonly form = ecoAdminAllowlistAddFormConfig();
  protected readonly max = ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES;

  /** What the field holds when the dialog writes into it: nothing, then the addresses that failed. */
  protected readonly seed = signal<EcoAdminAllowlistAddModel>({ addresses: '' });
  /** The text as typed. */
  readonly #text = signal('');

  /** The addresses in the text. The same list again is the same value, so it asks nothing new. */
  protected readonly addresses = computed(() => ecoAdminAllowlistAddressesOf(this.#text()), {
    equal: (previous, next) =>
      previous.length === next.length &&
      previous.every((address, index) => address === next[index]),
  });
  protected readonly isOverCap = computed(() => this.addresses().length > this.max);

  /** The addresses the last lookup found on the list; empty when it failed or found none. */
  readonly #listed = signal<ReadonlySet<string>>(new Set());
  protected readonly duplicates = computed(
    () => this.addresses().filter(address => this.#listed().has(address)).length
  );
  /** What a submit sends: the addresses not known to be on the list. */
  protected readonly sendable = computed(() =>
    this.addresses().filter(address => !this.#listed().has(address))
  );

  /** Where the run stands; null while none is out. */
  protected readonly progress = signal<EcoAdminAllowlistAddProgress | null>(null);
  protected readonly isWriting = computed(() => this.progress() !== null);
  protected readonly failure = signal<AddFailure | null>(null);
  protected readonly canSubmit = computed(
    () => !this.isWriting() && !this.isOverCap() && this.sendable().length > 0
  );

  /** Addresses added since the dialog opened, over every run. */
  #added = 0;

  constructor() {
    toObservable(this.addresses)
      .pipe(
        debounceTime(ECO_ADMIN_ALLOWLIST_LOOKUP_WAIT_MS),
        // A newer list drops the answer of an older one.
        switchMap(addresses =>
          addresses.length > 0 && addresses.length <= this.max
            ? from(this.#store.findListed(addresses))
            : of([])
        ),
        takeUntilDestroyed()
      )
      .subscribe(matches =>
        this.#listed.set(new Set((matches ?? []).map(({ email }) => email.toLowerCase())))
      );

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

    // The backdrop must not throw the pasted addresses away (DESIGN-BRIEF); Escape still closes.
    this.#dialogRef
      .backdropClick()
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.#text().trim() === '') {
          this.dismiss();
        }
      });
  }

  /**
   * Follows the text as it is typed.
   * @param {EcoAdminAllowlistAddModel} model The form's model.
   * @returns {void}
   */
  protected onChange(model: EcoAdminAllowlistAddModel): void {
    this.#text.set(model.addresses ?? '');
  }

  /**
   * Sends the addresses, one after another, and says how the run ended.
   * @returns {Promise<void>} Resolves when the dialog shows the failure, or has closed.
   */
  protected async submit(): Promise<void> {
    if (!this.canSubmit()) {
      return;
    }

    const addresses = this.sendable();

    this.failure.set(null);
    this.progress.set({ sent: 0, total: addresses.length, isWaiting: false });

    const report = await this.#store.addAddresses(addresses, progress =>
      this.progress.set(progress)
    );

    this.#added += report.added.length;
    this.progress.set(null);

    if (report.failed.length === 0) {
      this.#dialogRef.close(this.#added);

      return;
    }

    const failed = report.failed.map(({ address }) => address).join('\n');

    this.failure.set({
      added: report.added.length,
      failed: report.failed.length,
      invalid: report.failed
        .filter(({ reason }) => reason === 'invalid')
        .map(({ address }) => address),
    });
    this.seed.set({ addresses: failed });
    this.#text.set(failed);
  }

  /**
   * Closes without sending. A run cannot be left halfway: while one is out this does nothing.
   * What earlier runs added still counts, so the list is read as changed.
   * @returns {void}
   */
  protected dismiss(): void {
    if (!this.isWriting()) {
      this.#dialogRef.close(this.#added > 0 ? this.#added : undefined);
    }
  }
}
