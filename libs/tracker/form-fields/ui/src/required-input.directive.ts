import { booleanAttribute, Directive, inject, input, OnChanges } from '@angular/core';
import { MatInput } from '@angular/material/input';

/**
 * Says that an input has to be filled in, with no validator: the ones of its field ask for more than a
 * text. The `required` attribute would add the one of Angular, and Material overwrites `aria-required`.
 */
@Directive({ selector: 'input[trackerRequiredInput]' })
export class TrackerRequiredInputDirective implements OnChanges {
  readonly isRequired = input(true, { alias: 'trackerRequiredInput', transform: booleanAttribute });

  readonly #input = inject(MatInput);

  // Before Material writes the attributes, in the same check.
  ngOnChanges(): void {
    this.#input.required = this.isRequired();
  }
}
