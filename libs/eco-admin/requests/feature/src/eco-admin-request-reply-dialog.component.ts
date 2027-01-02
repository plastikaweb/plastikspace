import { LowerCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminPlannedDay, EcoAdminRequestReply } from '@plastik/eco-admin/requests/data-access';
import { dateOf } from '@plastik/shared/calendar-day';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { startOfDay } from 'date-fns';

import {
  ecoAdminReplyKind,
  ecoAdminReplyLanguage,
  ecoAdminReplyMentionsDay,
  ecoAdminReplyTemplate,
  ecoAdminReplyTextForDay,
} from './eco-admin-request-reply-templates';
import {
  ecoAdminDayOfDate,
  ecoAdminRequestReplyFormConfig,
  EcoAdminRequestReplyModel,
} from './eco-admin-requests-form.config';

/**
 * The reply to a request (AREQ-07), one dialog for every type: the text, starting from the template
 * of the requester's language, and for an account deletion the planned day, kept in step with the
 * date the text states. For a message it quotes what the person wrote, since the detail is hidden
 * behind the dialog while the answer is written.
 *
 * It closes with the reply, or with nothing when cancelled. It sends nothing itself: the reply
 * waits for the «Desfés» snackbar and NOT-07 mails it with the write.
 */
@Component({
  selector: 'eco-admin-request-reply-dialog',
  imports: [
    LowerCasePipe,
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-request-reply-dialog.component.html',
  styleUrl: './eco-admin-request-reply-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestReplyDialogComponent {
  /** The request being answered; set by whoever opens the dialog. */
  readonly request = input.required<EcoTenantRequest>();
  /** A reply to this request that was undone or failed: the dialog starts from it. */
  readonly draft = input<EcoAdminRequestReply | null>(null);

  readonly #dialogRef =
    inject<MatDialogRef<EcoAdminRequestReplyDialogComponent, EcoAdminRequestReply>>(MatDialogRef);
  readonly #translate = inject(TranslateService);

  protected readonly kind = computed(() => ecoAdminReplyKind(this.request()));
  protected readonly language = computed(() => ecoAdminReplyLanguage(this.request()));

  readonly #form = computed(() =>
    ecoAdminRequestReplyFormConfig(this.kind(), this.#translate, startOfDay(new Date()), date =>
      this.#onDayCommitted(date)
    )
  );
  protected readonly fields = computed(() => this.#form().getConfig());
  protected readonly submitConfig = computed(() => this.#form().getSubmitFormConfig?.() ?? null);

  protected readonly titleKey = computed(() =>
    this.kind() === 'newDate' ? 'requests.reply.newDateTitle' : 'requests.reply.title'
  );

  /**
   * Where the mail goes. An account deletion or an exit filed from an account is answered at that
   * account's current address, which the panel does not see and which may no longer be the one on
   * the request.
   */
  protected readonly recipientKey = computed(() => {
    const { type, user } = this.request();
    const isFromAccount =
      (type === 'ACCOUNT_DELETION' || type === 'MEMBERSHIP_TERMINATION') && user;

    return isFromAccount ? 'requests.reply.toAccount' : 'requests.reply.toEmail';
  });

  /** The requester's language, when it is not the one the administrator reads the panel in. */
  protected readonly otherLanguage = computed(() => {
    const language = this.request().language;

    return language && language !== this.#translate.getCurrentLang() ? language : null;
  });

  /** What the dialog opens with: the draft, or the template with no day chosen. */
  readonly #start = computed(() => {
    const draft = this.draft();
    const day = draft?.plannedDay ?? null;
    const generated = ecoAdminReplyTemplate(this.kind(), this.language(), day);

    return { day, generated, text: draft?.text ?? generated };
  });

  /** The last text this dialog wrote into the field: while the field holds it, nobody edited it. */
  readonly #generated = linkedSignal(() => this.#start().generated);
  /** The last day chosen in the datepicker, as opposed to one still being typed. */
  readonly #committedDay = linkedSignal(() => this.#start().day);

  /** What the form starts from, and what it is given again when the dialog rewrites the text. */
  protected readonly seed = linkedSignal<EcoAdminRequestReplyModel>(() => {
    const { text, day } = this.#start();

    return { text, plannedDate: day ? dateOf(day) : null };
  });

  /** What the form holds now. */
  protected readonly current = linkedSignal(() => ({
    text: this.#start().text,
    day: this.#start().day,
  }));
  protected readonly isValid = signal(false);

  /** A reply with nothing new mails nothing, so it cannot be sent as if it did. */
  protected readonly canSend = computed(() => {
    const { text, day } = this.current();
    const request = this.request();
    const reply = text.trim();
    const hasNews =
      reply !== request.reply.trim() ||
      (day !== null && day !== ecoAdminPlannedDay(request.plannedExecutionAt));

    return this.isValid() && reply !== '' && hasNews;
  });

  /** Whether a day is chosen that the text does not state: the mail states it anyway. */
  protected readonly isDayMissingFromText = computed(() => {
    const { text, day } = this.current();

    return day !== null && !ecoAdminReplyMentionsDay(text, day, this.language());
  });

  /**
   * Follows what the form holds.
   * @param {EcoAdminRequestReplyModel} model The form's model.
   * @returns {void}
   */
  protected onChange(model: EcoAdminRequestReplyModel): void {
    this.current.set({ text: model.text ?? '', day: ecoAdminDayOfDate(model.plannedDate) });
  }

  /** Closes with the reply. */
  protected send(): void {
    if (!this.canSend()) {
      return;
    }

    const { text, day } = this.current();

    this.#dialogRef.close({ text: text.trim(), plannedDay: day });
  }

  /**
   * Puts the day just chosen into the text (AREQ-07).
   * An untouched text is written again from the template; an edited one that states the previous
   * date gets the new one; any other is left as it is.
   * @param {Date | null} date The date chosen, or null when the field was emptied.
   * @returns {void}
   */
  #onDayCommitted(date: Date | null): void {
    const day = ecoAdminDayOfDate(date);
    const { text } = this.current();
    const next = ecoAdminReplyTextForDay({
      kind: this.kind(),
      language: this.language(),
      text,
      generated: this.#generated(),
      previousDay: this.#committedDay(),
      day,
    });

    if (text === this.#generated()) {
      this.#generated.set(next);
    }

    this.#committedDay.set(day);

    if (next !== text) {
      this.seed.set({ text: next, plannedDate: day ? dateOf(day) : null });
      this.current.set({ text: next, day });
    }
  }
}
