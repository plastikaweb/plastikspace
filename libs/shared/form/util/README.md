# shared-form-util

## Table of Contents

- [shared-form-util](#shared-form-util)
  - [Table of Contents](#table-of-contents)
  - [Description](#description)
  - [Features](#features)
    - [Addons Extension](#addons-extension)
    - [Addons Wrapper](#addons-wrapper)
    - [Validators](#validators)
    - [Providers](#providers)
  - [Usage](#usage)
    - [Addons Example](#addons-example)
    - [URL Validator Example](#url-validator-example)
    - [Plain Input Provider](#plain-input-provider)
    - [Addons Provider](#addons-provider)
  - [API Reference](#api-reference)
    - [Addons Extension](#addons-extension-1)
    - [URL Validator](#url-validator)
  - [Running unit tests](#running-unit-tests)

## Description

A utility library that provides extensions, wrappers, and validators for Formly forms.
It includes functionality for adding input addons (left/right icons or content), custom form validators, and specialized providers for Formly integration.

## Features

### Addons Extension

The addons extension allows you to add left and right addons (icons, buttons, or content) to form inputs. It automatically wraps fields with the appropriate wrapper when addons are configured.

### Addons Wrapper

A Formly wrapper component that handles the rendering of left and right addons for form inputs. It provides a consistent layout and styling for inputs with addons.

### Validators

Custom form validators including:

- **URL validator**: Validates that a field contains a valid URL format.
- **Phone validator**: Validates that a field contains a valid phone number format with 9 digits starting with 6, 7 or 9.
- **Zip validator**: Validates that a field contains a valid Spanish postal code format (5 digits, valid province code).

### Providers

Specialized providers to simplify Formly configuration in standalone components and routes:

- **providePlainInputFormly**: Registers standard `input` and `textarea` types with their associated validation message extensions.
- **provideFormlyAddons**: Registers the `addons` wrapper and the extension that applies it to every field with `props.addonLeft` or `props.addonRight`.
  For routes that want a leading or trailing icon, text or button without the whole Formly Material set.
- **withSelectPanelWidth**: Gives the panel of every `select` the width of its field. Add it after `withFormlyFieldSelect()` or `withFormlyMaterial()`:
  since Formly 11 a `select` without `props.panelWidth` no longer gets Material's default.
- **registerAuthValidatorsTranslateExtension**: Registers translation-based validation messages for authentication-specific fields like `password`, `passwordMatch`, `username`,
  and `loginCode` (a code of a login that is too short, `auth.login.code.error.length`).

## Usage

### Addons Example

```typescript
import { addonsExtension } from '@plastik/shared/form/util';

const fields: FormlyFieldConfig[] = [
  {
    key: 'search',
    type: 'input',
    props: {
      addonLeft: {
        icon: 'search',
        type: 'icon',
        ariaHidden: true,
      },
      addonRight: {
        icon: 'clear',
        type: 'button',
        aria: 'empty value',
        onClick: field => field.formControl?.reset(),
      },
    },
  },
];
```

### URL Validator Example

```typescript
import { urlValidator } from '@plastik/shared/form/util';

const fields: FormlyFieldConfig[] = [
  {
    key: 'website',
    type: 'input',
    props: {
      label: 'Website URL',
    },
    validators: {
      validation: [urlValidator],
    },
  },
];
```

### Plain Input Provider

```typescript
// In your route providers or component providers
providers: [providePlainInputFormly()];
```

### Addons Provider

```typescript
// Alongside a Formly core provider: on its own it registers no field type
providers: [providePlainInputFormly(), provideFormlyAddons()];
```

The measures and the color of an addon icon are said in its `classes`. Material sizes and pads the icon of a prefix or a suffix with rules of its own,
so a Tailwind utility has to be important to win:

```typescript
addonLeft: { type: 'icon', icon: 'mail', classes: 'size-[18px]! text-[18px]! text-sys-primary!' };
```

## API Reference

### Addons Extension

```typescript
function addonsExtension(field: FormlyFieldConfig): void;

interface AddonConfig {
  /**
   * Icon name to display
   */
  icon?: string;

  /**
   * Click handler for the addon
   */
  onClick?: (field: FormlyFieldConfig) => void;

  /**
   * Aria label for accessibility
   */
  aria?: string;

  /**
   * Type of the addon (icon, button or text)
   */
  type?: 'icon' | 'button' | 'text';

  /**
   * CSS classes for the addon, in any shape a `[class]` binding takes.
   * A string may hold several classes separated by spaces.
   */
  classes?: string | string[] | Set<string> | { [klass: string]: boolean | number | string };

  /**
   * Whether the icon should be hidden from screen readers
   */
  ariaHidden?: boolean;
}

interface FormlyFieldProps {
  /**
   * Configuration for the left addon
   */
  addonLeft?: AddonConfig;

  /**
   * Configuration for the right addon
   */
  addonRight?: AddonConfig;
}
```

### URL Validator

```typescript
function urlValidator(control: AbstractControl): null | { url: true };
```

Validates that a form control value matches a URL pattern. Returns:

- `null` if the value is valid or empty
- `{ url: true }` if the value is invalid

## Running unit tests

Run `nx test shared-form-util` to execute the unit tests via Vitest.
