import 'vitest';
import { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  interface Matchers {
    toHaveNoViolations: AxeMatchers['toHaveNoViolations'];
  }
}
