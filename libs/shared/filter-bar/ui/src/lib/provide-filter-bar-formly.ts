import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideFormlyCore } from '@ngx-formly/core';

import { FILTER_CHIPS_TYPE, FilterChipsTypeComponent } from './filter-chips-type.component';

/**
 * Registers the field types of the filter bar.
 * `filter-chips` is the only one; the other fields of a bar (a search, a select) bring their own.
 * @returns {EnvironmentProviders} The providers, for the route of a page with a filter bar.
 */
export function provideFilterBarFormly(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideFormlyCore({
      types: [{ name: FILTER_CHIPS_TYPE, component: FilterChipsTypeComponent }],
    }),
  ]);
}
