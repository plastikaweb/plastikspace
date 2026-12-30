# cents

`@plastik/shared/cents` (`scope:shared`, `type:util`): amounts in euros as whole cents, as pure functions. A negative amount is a refund.

```typescript
import { formatCents, parseCents, splitVat } from '@plastik/shared/cents';

const total = parseCents('1.234,5'); // 123450
formatCents(-123456); // '−1.234,56 €'
splitVat(2500, 2100); // { baseCents: 2066, vatCents: 434 }
```

| Function                | Gives                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `parseCents(text)`      | The cents of a typed amount, or `null`                                                 |
| `formatCents(cents)`    | The amount written the Catalan way, with the minus sign U+2212                         |
| `parsePercentage(text)` | A percentage from 0 to 100 in hundredths of a point (2100 is 21 %), or `null`          |
| `roundCents(value)`     | Whole cents, a half away from zero: −2.5 gives −3, as 2.5 gives 3                      |
| `splitVat(total, rate)` | The base, rounded, and the VAT, which is the rest: the two always add up to the amount |
| `vatOfBase(base, rate)` | The VAT of a base                                                                      |

- `parseCents` takes a decimal comma or point, thousands points, a sign and a trailing `€`. A point followed by three digits separates thousands, so `1.234` is 1234 €.
- It rejects letters, dates and more than two decimals instead of guessing.
- No function gives −0.

Not for amounts in euros with decimals, such as the prices of eco-store.

## Running unit tests

Run `yarn nx test cents` to execute the unit tests.
