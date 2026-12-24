import { ConfigOption } from '@ngx-formly/core';

/**
 * @description Gives the panel of every `select` the width of its field, which is Material's default.
 * Since v11 the Formly template always binds `[panelWidth]="props.panelWidth"`, and without a value that binding replaces the default with `undefined`.
 * Add it after `withFormlyFieldSelect()` or `withFormlyMaterial()`; a field may still set its own `props.panelWidth`.
 * @returns {ConfigOption} Formly configuration merged into the `select` type.
 */
export function withSelectPanelWidth(): ConfigOption {
  return {
    types: [{ name: 'select', defaultOptions: { props: { panelWidth: 'auto' } } }],
  };
}
