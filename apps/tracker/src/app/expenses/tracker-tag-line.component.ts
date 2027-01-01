import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** How many tags the line shows at most. */
const MAX_TAGS = 3;

const SEPARATOR = ' · ';

/** The room before the «+N», in pixels: its padding. */
const MORE_GAP_PX = 8;

/**
 * The names of some tags in one line. It shows up to three, and only the ones that fit whole; the rest
 * are a «+N» that a screen reader hears by name. The first one always shows, cut short if it must.
 */
@Component({
  selector: 'tracker-tag-line',
  imports: [TranslatePipe],
  template: `
    <span class="truncate">
      @for (name of shown(); track $index) {
        @if (!$first) {
          <span aria-hidden="true">{{ separator }}</span><span class="sr-only">, </span>
        }
        <span>{{ name }}</span>
      }
    </span>
    @if (hidden().length; as count) {
      <span class="flex-none pl-2">
        +{{ count }}
        <span class="sr-only">
          {{ 'expenses.list.moreTags' | translate: { count, names: hidden().join(', ') } }}
        </span>
      </span>
    }
  `,
  host: { class: 'flex min-w-0 flex-1 whitespace-nowrap' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagLineComponent {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #document = inject(DOCUMENT);

  readonly names = input.required<readonly string[]>();

  protected readonly separator = SEPARATOR;
  /** How wide the line is, in pixels. Null until it is measured, or where it cannot be. */
  readonly #width = signal<number | null>(null);
  /** Measures a text with the font of the line. A new one each time the font may have changed. */
  readonly #measure = signal<((text: string) => number) | null>(null);

  readonly #shownCount = computed(() => {
    const names = this.names();
    const width = this.#width();
    const measure = this.#measure();
    const most = Math.min(MAX_TAGS, names.length);

    // A width of zero is a line that is folded away: it is measured again when it unfolds.
    if (!width || !measure) {
      return most;
    }

    for (let count = most; count > 1; count--) {
      const left = names.length - count;
      const more = left > 0 ? MORE_GAP_PX + measure(`+${left}`) : 0;

      if (measure(names.slice(0, count).join(SEPARATOR)) + more <= width) {
        return count;
      }
    }

    return Math.min(1, names.length);
  });

  protected readonly shown = computed(() => this.names().slice(0, this.#shownCount()));
  protected readonly hidden = computed(() => this.names().slice(this.#shownCount()));

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const Observer = this.#document.defaultView?.ResizeObserver;

      if (!Observer) {
        return;
      }

      const observer = new Observer(([entry]) => this.#width.set(entry.contentRect.width));

      this.#readFont();
      observer.observe(this.#host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
      // Until the font arrives, the widths are the ones of another.
      void this.#document.fonts?.ready.then(() => {
        if (!destroyRef.destroyed) {
          this.#readFont();
        }
      });
    });
  }

  #readFont(): void {
    const context = this.#document.createElement('canvas').getContext('2d');
    const style = this.#document.defaultView?.getComputedStyle(this.#host.nativeElement);

    if (!context || !style) {
      return;
    }

    const tracking = Number.parseFloat(style.letterSpacing) || 0;

    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    this.#measure.set(text => context.measureText(text).width + text.length * tracking);
  }
}
