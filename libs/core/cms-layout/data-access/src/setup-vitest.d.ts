import 'jasmine-marbles';
import 'vitest';
import { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  // jasmine-marbles declares its matchers for Jest, whose types Vitest 5 no longer reads.
  interface Matchers<R> extends AxeMatchers, jest.Matchers<R> {}
}
