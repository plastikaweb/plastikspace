import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormlyFieldConfig, provideFormlyCore } from '@ngx-formly/core';
import { withFormlyFormField } from '@ngx-formly/material/form-field';
import { withFormlyFieldInput } from '@ngx-formly/material/input';
import { axe } from 'vitest-axe';

import { FILTER_CHIPS_TYPE } from './filter-chips-type.component';
import { provideFilterBarFormly } from './provide-filter-bar-formly';
import {
  areSameFilters,
  SHARED_FILTER_BAR_COMPACT_BELOW_REM,
  SharedFilterBarComponent,
} from './shared-filter-bar.component';

interface Filters {
  search?: string;
  state?: string;
}

const NO_FILTERS: Filters = { search: '', state: 'ALL' };

@Component({
  imports: [SharedFilterBarComponent],
  template: `
    <plastik-shared-filter-bar
      clearLabel="Clear the filters"
      [summary]="summary()"
      [compactBelowRem]="compactBelowRem()"
      [emptyModel]="empty"
      [fields]="fields"
      [model]="model()"
      (changeFilters)="onChange($event)" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly empty = NO_FILTERS;
  readonly model = signal<Filters>({ ...NO_FILTERS });
  readonly compactBelowRem = signal(SHARED_FILTER_BAR_COMPACT_BELOW_REM);
  readonly summary = signal<string | undefined>(undefined);
  readonly changes: Filters[] = [];
  readonly fields: FormlyFieldConfig[] = [
    {
      key: 'search',
      type: 'input',
      className: 'plastik-filter-bar-grow',
      props: { label: 'Search' },
    },
    {
      key: 'state',
      type: FILTER_CHIPS_TYPE,
      props: {
        label: 'State',
        options: [
          { value: 'ALL', label: 'All', count: 4 },
          { value: 'OPEN', label: 'Open', count: 3 },
          { value: 'DONE', label: 'Done' },
        ],
      },
    },
  ];

  // A page tells back what it hears, as its own filters.
  onChange(filters: Filters): void {
    this.changes.push(filters);
    this.model.set({ ...filters });
  }
}

describe('SharedFilterBarComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let page: HostComponent;

  const filterBar = () =>
    fixture.nativeElement.querySelector('plastik-shared-filter-bar') as HTMLElement;
  const input = () => filterBar().querySelector('input') as HTMLInputElement;
  const chips = () => Array.from(filterBar().querySelectorAll('mat-chip-option'));
  const selected = () => chips().map(chip => chip.classList.contains('mat-mdc-chip-selected'));
  const clear = () => filterBar().querySelector<HTMLButtonElement>('.plastik-filter-bar-clear');
  const menuButton = () => filterBar().querySelector<HTMLButtonElement>('.filter-chips-menu');
  const menuItems = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('.mat-mdc-menu-item'));
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const type = async (text: string) => {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    await settle();
  };
  const choose = async (index: number) => {
    chips()[index].querySelector<HTMLElement>('button')?.click();
    await settle();
  };
  const open = async (filters: Filters = NO_FILTERS) => {
    fixture = TestBed.createComponent(HostComponent);
    page = fixture.componentInstance;
    page.model.set({ ...filters });
    await settle();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideFormlyCore([withFormlyFormField(), withFormlyFieldInput()]),
        provideFilterBarFormly(),
      ],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  describe('the filters', () => {
    it('draws the fields of the config with the filters of the page', async () => {
      await open({ search: 'marta', state: 'OPEN' });

      expect(input().value).toBe('marta');
      expect(chips().map(chip => chip.textContent?.trim())).toEqual([
        'All · 4',
        'Open · 3',
        'Done',
      ]);
      expect(selected()).toEqual([false, true, false]);
    });

    it('tells the page every change, with all the filters', async () => {
      await open();
      await choose(1);
      await type('marta');

      expect(page.changes).toEqual([
        { search: '', state: 'OPEN' },
        { search: 'marta', state: 'OPEN' },
      ]);
    });

    it('keeps its fields when the page tells back the filters it heard', async () => {
      await open();

      const field = input();

      await type('mar');

      // The page answered with an object of its own: the field is the same one, as typed.
      expect(page.model()).toEqual({ search: 'mar', state: 'ALL' });
      expect(input()).toBe(field);
      expect(input().value).toBe('mar');
    });

    it('takes the filters the page changes by itself', async () => {
      await open({ search: 'marta', state: 'OPEN' });
      page.model.set({ search: '', state: 'DONE' });
      await settle();

      expect(input().value).toBe('');
      expect(selected()).toEqual([false, false, true]);
      expect(page.changes).toEqual([]);
    });
  });

  describe('the clear button', () => {
    it('is there only while a filter is set', async () => {
      await open();

      expect(clear()).toBeNull();

      await choose(1);

      expect(clear()?.textContent).toContain('Clear the filters');

      await choose(0);

      expect(clear()).toBeNull();
    });

    it('does not count a search of spaces as a filter', async () => {
      await open();
      await type('   ');

      expect(clear()).toBeNull();
    });

    it('clears every filter, tells the page and moves the focus to the first field', async () => {
      await open({ search: 'marta', state: 'OPEN' });
      clear()?.click();
      await settle();

      expect(page.changes).toEqual([NO_FILTERS]);
      expect(input().value).toBe('');
      expect(selected()).toEqual([true, false, false]);
      expect(document.activeElement).toBe(input());
      expect(clear()).toBeNull();
    });
  });

  describe('the summary', () => {
    const end = () => filterBar().querySelector('.plastik-filter-bar-end');

    it('says what the filters leave at the end of the bar, before the clear button', async () => {
      await open({ search: '', state: 'OPEN' });
      page.summary.set('3 addresses');
      await settle();

      expect(end()?.firstElementChild?.textContent?.trim()).toBe('3 addresses');
      expect(end()?.lastElementChild).toBe(clear());
    });

    it('stays with no filter set, and is no live region of its own', async () => {
      await open();
      page.summary.set('12 addresses');
      await settle();

      const summary = filterBar().querySelector('.plastik-filter-bar-summary');

      expect(summary?.textContent?.trim()).toBe('12 addresses');
      expect(summary?.hasAttribute('role')).toBe(false);
      expect(summary?.hasAttribute('aria-live')).toBe(false);
      expect(clear()).toBeNull();
    });

    it('leaves no box at the end of the bar without a summary or a filter', async () => {
      await open();

      expect(end()).toBeNull();
    });
  });

  describe('compact', () => {
    type Callback = (entries: { contentRect: { width: number } }[]) => void;

    const narrow = () => vi.stubGlobal('innerWidth', 600);
    const WIDE = SHARED_FILTER_BAR_COMPACT_BELOW_REM * 16;
    const NARROW = WIDE - 1;

    /**
     * Puts a ResizeObserver that the test drives in place of the browser's.
     * @returns {{ resize: (width: number) => Promise<void>, disconnect: () => void }} The driver.
     */
    const observeBySelf = () => {
      const observers: { callback: Callback; targets: Element[] }[] = [];
      const disconnect = vi.fn();

      vi.stubGlobal(
        'ResizeObserver',
        vi.fn(function (callback: Callback) {
          const observer = { callback, targets: [] as Element[] };

          observers.push(observer);

          return {
            observe: (target: Element) => observer.targets.push(target),
            unobserve: vi.fn(),
            disconnect,
          };
        })
      );

      const resize = async (width: number) => {
        observers
          .filter(({ targets }) => targets.includes(filterBar()))
          .forEach(({ callback }) => callback([{ contentRect: { width } }]));
        await settle();
      };

      return { resize, disconnect };
    };

    it('is the full bar on a wide window', async () => {
      await open({ search: '', state: 'OPEN' });

      expect(filterBar().classList).not.toContain('is-compact');
      expect(chips()).toHaveLength(3);
      expect(clear()?.hasAttribute('aria-label')).toBe(false);
    });

    it('shrinks the clear button to its icon, named, and the chips to one button', async () => {
      narrow();
      await open({ search: '', state: 'OPEN' });

      expect(filterBar().classList).toContain('is-compact');
      expect(chips()).toHaveLength(0);
      expect(menuButton()?.textContent).toContain('Open · 3');
      expect(clear()?.getAttribute('aria-label')).toBe('Clear the filters');
      expect(clear()?.textContent?.trim()).toBe('filter_alt_off');
    });

    it('names the one button after the group and the choice, and lists the choices in its menu', async () => {
      narrow();
      await open({ search: '', state: 'OPEN' });

      expect(menuButton()?.getAttribute('aria-label')).toBe('State: Open · 3');

      menuButton()?.click();
      await settle();

      expect(menuItems().map(entry => entry.getAttribute('role'))).toEqual(
        Array.from({ length: 3 }, () => 'menuitemradio')
      );
      expect(menuItems().map(entry => entry.getAttribute('aria-checked'))).toEqual([
        'false',
        'true',
        'false',
      ]);
      expect(menuItems()[0].textContent).toContain('All · 4');
      expect(document.querySelector('.mat-mdc-menu-panel')?.getAttribute('aria-label')).toBe(
        'State'
      );
    });

    it('sets the filter to the choice taken in the menu, and nothing when it is the chosen one', async () => {
      narrow();
      await open({ search: '', state: 'OPEN' });
      menuButton()?.click();
      await settle();
      menuItems()[1].click();
      await settle();

      expect(page.changes).toEqual([]);

      menuButton()?.click();
      await settle();
      menuItems()[2].click();
      await settle();

      expect(page.changes).toEqual([{ search: '', state: 'DONE' }]);
      expect(menuButton()?.textContent).toContain('Done');
    });

    it('is compact below the width the page asks for', async () => {
      narrow();
      await open();
      page.compactBelowRem.set(30);
      await settle();

      expect(filterBar().classList).not.toContain('is-compact');
    });

    it('follows its own width, not the window, and stops when it leaves', async () => {
      const { resize, disconnect } = observeBySelf();

      await open();
      await resize(NARROW);

      expect(chips()).toHaveLength(0);

      await resize(WIDE);

      expect(chips()).toHaveLength(3);

      // Hidden, it measures nothing and keeps what it had.
      await resize(0);

      expect(chips()).toHaveLength(3);

      fixture.destroy();

      expect(disconnect).toHaveBeenCalled();
    });

    describe('the focus, when the bar changes form', () => {
      const focused = () => document.activeElement;
      const chosenChip = () =>
        filterBar().querySelector<HTMLElement>('mat-chip-option [aria-selected="true"]');

      // Focus needs the bar in the document.
      afterEach(() => fixture.nativeElement.remove());

      it('goes from the clear button to its icon, and back', async () => {
        const { resize } = observeBySelf();

        await open({ search: '', state: 'OPEN' });
        document.body.appendChild(fixture.nativeElement);
        clear()?.focus();
        await resize(NARROW);

        expect(focused()).toBe(clear());
        expect(clear()?.hasAttribute('aria-label')).toBe(true);

        await resize(WIDE);

        expect(focused()).toBe(clear());
        expect(clear()?.hasAttribute('aria-label')).toBe(false);
      });

      it('goes from the chosen chip to the menu button, and back to the chosen chip', async () => {
        const { resize } = observeBySelf();

        await open({ search: '', state: 'OPEN' });
        document.body.appendChild(fixture.nativeElement);
        chosenChip()?.focus();
        await resize(NARROW);

        expect(focused()).toBe(menuButton());

        await resize(WIDE);

        expect(focused()).toBe(chosenChip());
        expect(chosenChip()?.textContent).toContain('Open');
      });

      it('stays where it is when it was not on a control that changes form', async () => {
        const { resize } = observeBySelf();

        await open({ search: '', state: 'OPEN' });
        document.body.appendChild(fixture.nativeElement);
        input().focus();
        await resize(NARROW);

        expect(focused()).toBe(input());
      });
    });
  });

  describe('accessibility', () => {
    it('has no violations with a filter set', async () => {
      await open({ search: 'marta', state: 'OPEN' });

      expect(await axe(filterBar())).toHaveNoViolations();
    });

    it('has no violations when compact', async () => {
      vi.stubGlobal('innerWidth', 600);
      await open({ search: 'marta', state: 'OPEN' });

      expect(await axe(filterBar())).toHaveNoViolations();
    });
  });
});

describe('areSameFilters', () => {
  it('takes nothing, an empty text and a text of spaces for the same', () => {
    expect(areSameFilters({ search: '  ' }, { search: undefined, state: null })).toBe(true);
    expect(areSameFilters({ search: ' a ' }, { search: 'a' })).toBe(true);
  });

  it('tells apart filters that differ, lists included', () => {
    expect(areSameFilters({ state: 'ALL' }, { state: 'OPEN' })).toBe(false);
    expect(areSameFilters({ tags: ['a'] }, { tags: ['a', 'b'] })).toBe(false);
    expect(areSameFilters({ tags: ['a'] }, { tags: ['a'] })).toBe(true);
  });
});
