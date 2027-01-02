import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

import { ExpenseFiltersLoaderService } from './expense-filters-loader.service';

const filters = vi.hoisted(() => ({ isBroken: false }));

vi.mock('@plastik/tracker/expenses/feature', async () => {
  const { InjectionToken } = await import('@angular/core');
  const token = new InjectionToken('filters', { providedIn: 'root', factory: () => filters });

  return Object.defineProperty({}, 'TrackerExpenseFilterService', {
    enumerable: true,
    get: () => {
      if (filters.isBroken) throw new Error('No connection');

      return token;
    },
  });
});

describe('ExpenseFiltersLoaderService', () => {
  const openNotice = vi.fn();
  const use = vi.fn();
  let loader: ExpenseFiltersLoaderService;

  beforeEach(() => {
    filters.isBroken = false;
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: MatSnackBar, useValue: { open: openNotice } },
        { provide: trackerSessionStore, useValue: { user: signal({ id: 'user1' }) } },
      ],
    });
    loader = TestBed.inject(ExpenseFiltersLoaderService);
  });

  it('gives the filters once for two taps while their file is on its way', async () => {
    const opening = loader.use(use);

    expect(loader.isOpening()).toBe(true);

    await Promise.all([opening, loader.use(use)]);

    expect(use).toHaveBeenCalledExactlyOnceWith(filters);
    expect(loader.isOpening()).toBe(false);
  });

  it('says that it could not load them, and tries again at the next tap', async () => {
    filters.isBroken = true;
    await loader.use(use);

    expect(openNotice.mock.calls[0][0]).toBe('expenses.filter.failed');
    expect(use).not.toHaveBeenCalled();

    filters.isBroken = false;
    await loader.use(use);

    expect(use).toHaveBeenCalledOnce();
  });
});
