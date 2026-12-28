import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { POCKETBASE_WITH_TRANSLATION_ENVIRONMENT } from '@plastik/core/environments';
import { notificationStore } from '@plastik/shared/notification/data-access';
import { SharedNotificationUiHotToastComponent } from '@plastik/shared/notification/ui/hot-toast';
import { SkipLinkComponent, trackKeyboardFocus } from '@plastik/shared/skip-link';

@Component({
  imports: [RouterOutlet, SharedNotificationUiHotToastComponent, SkipLinkComponent],
  selector: 'eco-admin-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-h-dvh',
  },
})
export class AppComponent {
  protected readonly notificationStore = inject(notificationStore);

  readonly #environment = inject(POCKETBASE_WITH_TRANSLATION_ENVIRONMENT);
  readonly #translate = inject(TranslateService);

  constructor() {
    this.#translate.addLangs(this.#environment.languages);
    trackKeyboardFocus();
  }
}
