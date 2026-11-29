import { CdkTextareaAutosize, TextFieldModule } from '@angular/cdk/text-field';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { FieldTypeConfig, FormlyModule } from '@ngx-formly/core';
import { FieldType } from '@ngx-formly/material/form-field';
import { StatusVariant } from '@plastik/core/entities';

@Component({
  selector: 'plastik-textarea-with-counter-type',
  templateUrl: './textarea-with-counter-type.component.html',
  imports: [
    CdkTextareaAutosize,
    TextFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    FormlyModule,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/**
 * A component that extends the `FieldType` from the `@ngx-formly/material/form-field` library.
 * It provides a textarea input with a character counter functionality.
 * The component uses the `CdkTextareaAutosize` directive from the Angular CDK to automatically resize the textarea based on its content.
 */
export class TextareaWithCounterTypeComponent extends FieldType<FieldTypeConfig> {
  readonly #injector = inject(Injector);

  readonly autosize = viewChild<CdkTextareaAutosize>('autosize');

  /**
   * Gives the status variant of the count. It is a warning from 90 % of the length the field
   * admits, and an error once that length is reached.
   * @param {number} length The length of the text in the field.
   * @returns {StatusVariant | null} The variant, or null under 90 % and in a field with no limit.
   */
  protected counterStatus(length: number): StatusVariant | null {
    const max = this.props.maxLength;

    if (!max || length < max * 0.9) return null;

    return length >= max ? 'error' : 'warning';
  }

  triggerResize() {
    afterNextRender(
      () => {
        this.autosize()?.resizeToFitContent(true);
      },
      {
        injector: this.#injector,
      }
    );
  }
}
