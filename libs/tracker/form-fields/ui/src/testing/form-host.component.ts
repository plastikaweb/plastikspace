import { ChangeDetectionStrategy, Component, inject, InjectionToken } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyForm, FormlyFormOptions } from '@ngx-formly/core';

/** What the host opens with, because it needs it before its first render. */
export const FORM_SETUP = new InjectionToken<{
  readonly fields: FormlyFieldConfig[];
  readonly model: Record<string, unknown>;
}>('form setup');

/** A form with the fields of a spec, and a button that submits it. */
@Component({
  selector: 'tracker-test-form-host',
  imports: [ReactiveFormsModule, FormlyForm],
  template: `
    <form [formGroup]="form">
      <formly-form [form]="form" [fields]="fields" [model]="model" [options]="options" />
      <button type="submit">Save</button>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormHostComponent {
  readonly #setup = inject(FORM_SETUP);

  readonly form = new FormGroup({});
  readonly options: FormlyFormOptions = {};
  readonly fields = this.#setup.fields;
  readonly model = this.#setup.model;
}
