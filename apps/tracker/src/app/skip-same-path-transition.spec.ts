import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, ViewTransitionInfo } from '@angular/router';

import { skipSamePathTransition } from './skip-same-path-transition';

describe('skipSamePathTransition', () => {
  /**
   * Goes from one address to another and asks for the transition between them.
   * @param {string} from The first address.
   * @param {string} to The second one.
   * @returns {Promise<boolean>} Whether it was left out.
   */
  const isSkipped = async (from: string, to: string): Promise<boolean> => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            children: [
              { path: 'expenses', children: [] },
              { path: 'expenses/bin', children: [] },
            ],
          },
        ]),
      ],
    });

    const router = TestBed.inject(Router);

    await router.navigateByUrl(from);

    const before = router.routerState.snapshot.root;

    await router.navigateByUrl(to);

    const skipTransition = vi.fn();

    skipSamePathTransition({
      transition: { skipTransition },
      from: before,
      to: router.routerState.snapshot.root,
    } as unknown as ViewTransitionInfo);

    return skipTransition.mock.calls.length > 0;
  };

  it('leaves it out when only the query changes', async () => {
    expect(await isSkipped('/expenses', '/expenses?month=2026-11')).toBe(true);
  });

  it('keeps it between two screens', async () => {
    expect(await isSkipped('/expenses', '/expenses/bin')).toBe(false);
  });
});
