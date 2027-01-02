import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

import { capitalize } from './capitalize';

/**
 * Puts the first letter of a text in upper case and leaves the rest as it comes, unlike the
 * `titlecase` pipe of Angular, which does it to every word.
 */
@Pipe({ name: 'capitalize' })
export class CapitalizePipe implements PipeTransform {
  readonly #locale = inject(LOCALE_ID);

  transform(text: string | null | undefined, locale = this.#locale): string {
    return text ? capitalize(text, locale) : '';
  }
}
