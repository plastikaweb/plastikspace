# trend-line

`@plastik/shared/trend-line` (`scope:shared`, `type:util`): `trendLine(values)` fits a straight line to evenly spaced values by least squares.

```typescript
import { trendLine } from '@plastik/shared/trend-line';

const line = trendLine([10, 20, 30, 40]);

line?.slope; // 10: how much it rises from one value to the next
line?.at(4); // 50: its height at a position, counted from 0
```

- With fewer than three values there is no line: it gives `null`.
- The results are not rounded.

## Running unit tests

Run `yarn nx test trend-line` to execute the unit tests.
