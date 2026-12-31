import { Directive } from '@angular/core';
import { ErrorStateMatcher } from '@angular/material/core';
import { FieldType, FieldTypeConfig } from '@ngx-formly/core';

/** What the fields of this library share: they draw their own form field, with no Formly wrapper. */
@Directive()
export abstract class TrackerFieldType<P = unknown> extends FieldType<
  FieldTypeConfig<FieldTypeConfig['props'] & P>
> {
  /** Shows an error when Formly does, which is once the form has been submitted. */
  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError,
  };
}
