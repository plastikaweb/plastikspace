import { TRACKER_URLS } from '@plastik/tracker/entities';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { axe } from 'vitest-axe';

import { createExpense, TODAY } from '../testing/records';
import { createAppExpensesStore } from '../testing/store-stand-ins';
import { TRACKER_NAV } from '../shell/tracker-nav';
import { TrackerMoreComponent } from './tracker-more.component';

describe('TrackerMoreComponent', () => {
  let host: HTMLElement;

  /**
   * Paints the screen.
   * @param {number} binned How many expenses are in the bin.
   */
  async function open(binned: number): Promise<void> {
    const expenses = createAppExpensesStore([
      createExpense('kept'),
      ...Array.from({ length: binned }, (_, index) =>
        createExpense(`deleted${index}`, { deletedAt: TODAY })
      ),
    ]);

    await TestBed.configureTestingModule({
      imports: [TrackerMoreComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: trackerExpensesStore, useValue: expenses },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(TrackerMoreComponent);

    await fixture.whenStable();
    host = fixture.nativeElement;
  }

  it('links to every section that the bottom bar leaves out', async () => {
    await open(0);

    const links = [...host.querySelectorAll('a')].map(link => link.getAttribute('href'));
    const offTheBottomBar = TRACKER_NAV.filter(entry => entry.shownOn === 'side');

    expect(links).toEqual(offTheBottomBar.map(entry => entry.path));
    expect(links).toContain(TRACKER_URLS.tags);
    expect(links).toContain(TRACKER_URLS.settings);
  });

  it('says how many expenses the bin has, and nothing when it is empty', async () => {
    const binLink = () => host.querySelector(`a[href="${TRACKER_URLS.bin}"]`);

    await open(0);
    expect(binLink()?.textContent).not.toContain('bin.count');

    TestBed.resetTestingModule();
    await open(2);
    expect(binLink()?.querySelector('.tabular-nums > [aria-hidden]')?.textContent).toBe('2');
    expect(binLink()?.querySelector('.sr-only')?.textContent).toBe('bin.count');
  });

  it('has no accessibility violations', async () => {
    await open(2);

    expect(await axe(host)).toHaveNoViolations();
  });
});
