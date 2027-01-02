# capitalize

`@plastik/shared/capitalize` (`scope:shared`, `type:util`): the first letter of a text in upper case, and the rest as it comes.

In a template, the pipe:

```html
{{ day() | date: 'EEEE' | capitalize }}
<!-- «Dilluns» -->
```

In code, the function, which takes the language of the text:

```typescript
import { capitalize } from '@plastik/shared/capitalize';

capitalize('desembre de 2026', 'ca'); // 'Desembre de 2026'
```

- The pipe uses the `LOCALE_ID` of the app, or the language it is given: `{{ text | capitalize: 'ca' }}`. With `null`, `undefined` or an empty text it gives `''`.
- The `titlecase` pipe of Angular is not the same: it changes every word («Desembre De 2026») and puts the rest of each one in lower case.
- When only the look changes, and the text is on its own in a block, the CSS `first-letter:uppercase` is enough.

## Running unit tests

Run `yarn nx test capitalize` to execute the unit tests.
