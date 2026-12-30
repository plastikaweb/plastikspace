import { Location } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * What the app shows when a screen cannot be opened: its files do not arrive, or it fails on the way.
 * It has the main landmark of the page, because it opens outside the shell, which may be what failed.
 * Its icon and its button are plain elements: those of Material would add 70 kB to the first files of
 * the app, where this screen has to be.
 */
@Component({
  selector: 'tracker-load-error',
  imports: [TranslatePipe],
  templateUrl: './tracker-load-error.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerLoadErrorComponent {
  readonly #document = inject(DOCUMENT);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    const location = inject(Location);

    // The router keeps in the history entry the route it opened, this one, and a reload would bring it
    // back with no attempt at the requested screen. Without that state only the address counts.
    location.replaceState(location.path(true));

    // As the first screen it would leave the focus at the top of the page, as any other, and a retry that
    // fails again would pass unnoticed with a screen reader.
    afterNextRender(() => this.main().nativeElement.focus());
  }

  /**
   * Reloads the page, whose address is still the requested one. A navigation of the router would not
   * do: the browser remembers that the file failed and does not ask for it again.
   */
  protected retry(): void {
    this.#document.defaultView?.location.reload();
  }
}
