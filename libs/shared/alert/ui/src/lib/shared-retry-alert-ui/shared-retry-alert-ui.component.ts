import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SharedAlertUiComponent } from '../shared-alert-ui/shared-alert-ui.component';

/**
 * Says that something could not be loaded, and offers to try again. Place it where the content
 * would be, without a condition around it: it shows itself, and it has to outlive the failure to
 * tell a screen reader that the retry worked.
 */
@Component({
  selector: 'plastik-shared-retry-alert',
  imports: [MatButtonModule, MatIconModule, SharedAlertUiComponent],
  templateUrl: './shared-retry-alert-ui.component.html',
  host: {
    '[class]': "isShown() ? 'block' : 'sr-only'",
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedRetryAlertUiComponent {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #hasRetried = signal(false);

  /** Whether the last load failed. */
  readonly hasFailed = input.required<boolean>();

  /** Loads again. It must settle when the load ends, whatever its result. */
  readonly retry = input.required<() => Promise<unknown>>();

  /** What could not be loaded, translated. */
  readonly errorText = input.required<string>();

  /** Shown while it loads again, translated. */
  readonly retryingText = input.required<string>();

  /** Said to a screen reader once the retry worked, translated. */
  readonly loadedText = input.required<string>();

  /** The label of the button, translated. */
  readonly retryLabel = input.required<string>();

  /**
   * What takes the focus once the retry worked: the content that loaded, or what holds it. It needs
   * `tabindex="-1"` and a visible `:focus-visible` style.
   */
  readonly focusTarget = input.required<HTMLElement>();

  protected readonly isRetrying = signal(false);
  protected readonly isShown = computed(() => this.hasFailed() || this.isRetrying());

  /** The status region is always in the page, because a screen reader only reads its changes. */
  protected readonly statusText = computed(() =>
    this.#hasRetried() && !this.isShown() ? this.loadedText() : ''
  );

  protected async onRetry(): Promise<void> {
    if (this.isRetrying()) return;

    this.isRetrying.set(true);

    try {
      await this.retry()();
    } finally {
      this.#endRetry();
    }
  }

  #endRetry(): void {
    // The person may have left the page while it loaded.
    if (this.#destroyRef.destroyed) return;

    // The button leaves with the notice: whoever pressed it would be left with no focus.
    const hasFocus = this.#host.contains(this.#host.ownerDocument.activeElement);

    this.isRetrying.set(false);
    this.#hasRetried.set(true);
    afterNextRender(
      () => {
        if (hasFocus && !this.hasFailed()) this.focusTarget().focus();
      },
      { injector: this.#injector }
    );
  }
}
