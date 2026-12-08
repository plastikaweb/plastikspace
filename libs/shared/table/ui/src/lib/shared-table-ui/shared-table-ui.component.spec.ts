import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BaseEntity } from '@plastik/core/entities';
import { FormattingTypes } from '@plastik/shared/formatters';
import { PageEventConfig, TableColumnFormatting } from '@plastik/shared/table/entities';
import { axe } from 'vitest-axe';

import { SharedTableCellDirective } from '../utils/shared-table-cell.directive';
import { SharedTableUiComponent } from './shared-table-ui.component';

/**
 * Renders the deferred table of a fixture: in the app it waits for an idle moment.
 * @param {ComponentFixture<unknown>} fixture The fixture holding a table.
 */
async function renderTable(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();

  for (const block of await fixture.getDeferBlocks()) {
    await block.render(DeferBlockState.Complete);
  }

  fixture.detectChanges();
  await fixture.whenStable();
}

describe('SharedTableUiComponent', () => {
  let component: SharedTableUiComponent<BaseEntity>;
  let fixture: ComponentFixture<SharedTableUiComponent<BaseEntity>>;
  let componentRef: ComponentRef<SharedTableUiComponent<BaseEntity>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedTableUiComponent],
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();

    fixture = TestBed.createComponent(SharedTableUiComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    componentRef.setInput('data', [{ id: 1, name: 'test' }]);
    componentRef.setInput('columnProperties', [
      { key: 'name', title: 'Name', formatting: { type: 'TEXT' } },
    ]);
    componentRef.setInput('resultsLength', 1);
    componentRef.setInput('pagination', { pageSize: 5 });
    componentRef.setInput('noPagination', false);
    componentRef.setInput('paginationVisibility', {});
    componentRef.setInput('caption', '');
    componentRef.setInput('sort', ['name', 'asc']);
    componentRef.setInput('actions', {});
    componentRef.setInput('filterCriteria', {});
    componentRef.setInput(
      'filterPredicate',
      (data: BaseEntity, criteria: Record<string, string>) => data && data.name === criteria['name']
    );
    componentRef.setInput('extraRowStyles', (element: BaseEntity) => element.name);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit changePagination Event', () => {
    let data;
    const pagination: PageEventConfig = {
      previousPageIndex: 0,
      pageIndex: 1,
      pageSize: 5,
    };

    component.changePagination.subscribe(value => (data = value));
    component.onChangePagination(pagination);
    expect(data).toEqual(pagination);
  });

  it('shows the loading text until the table renders, the default or the one given', async () => {
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('mat-table')).toBeNull();
    expect(host.querySelector('p')?.textContent).toBe('loading data...');

    componentRef.setInput('loadingText', 'Loading the list…');
    fixture.detectChanges();

    expect(host.querySelector('p')?.textContent).toBe('Loading the list…');

    await renderTable(fixture);

    expect(host.querySelector('mat-table')).not.toBeNull();
    expect(host.querySelector('p')).toBeNull();
  });

  describe('the texts of sorting', () => {
    const announce = () => vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    const sortable = async () => {
      componentRef.setInput('columnProperties', [
        { key: 'name', title: 'Name', sorting: 'byName', formatting: { type: 'TEXT' } },
      ]);
      await renderTable(fixture);

      return fixture.nativeElement.querySelector('mat-header-cell') as HTMLElement;
    };

    it('keeps its own, which name the column by its sort id, when none are given', async () => {
      const announced = announce();
      const header = await sortable();

      header.click();
      fixture.detectChanges();

      expect(document.body.textContent).toContain('Ordenar per Name');
      expect(announced).toHaveBeenCalledWith(
        'Ordenant columna byName de forma ascendent',
        'assertive',
        1000
      );
    });

    it('says the ones given, which name the column by its title', async () => {
      const announced = announce();

      componentRef.setInput('sortTexts', {
        action: (title: string) => `Sort by ${title}`,
        announcement: (title: string, direction: string) => `Sorted by ${title}, ${direction}`,
      });

      const header = await sortable();
      let sorted;

      component.changeSorting.subscribe(value => (sorted = value));
      header.click();
      fixture.detectChanges();

      expect(document.body.textContent).toContain('Sort by Name');
      expect(document.body.textContent).not.toContain('Ordenar per Name');
      expect(announced).toHaveBeenCalledWith('Sorted by Name, asc', 'assertive', 1000);
      expect(sorted).toEqual({ active: 'byName', direction: 'asc' });
    });
  });

  it('should have no accessibility violations', async () => {
    await renderTable(fixture);

    expect(fixture.nativeElement.querySelector('mat-table')).not.toBeNull();

    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});

type Row = BaseEntity & { id: string; name: string; note: string };

@Component({
  imports: [SharedTableUiComponent, SharedTableCellDirective],
  template: `
    <plastik-shared-table
      caption="People"
      [data]="rows()"
      [columnProperties]="columns()"
      [resultsLength]="rows().length"
      [noPagination]="true"
      [scrollRegionLabel]="scrollRegionLabel()">
      <ng-template let-row let-index="index" plastikTableCell="note" [plastikTableCellOf]="rows()">
        <em class="note">{{ index }}:{{ row.note }}:{{ suffix() }}</em>
      </ng-template>
      <ng-template plastikTableCell="missing" [plastikTableCellOf]="rows()">
        <em class="missing">never drawn</em>
      </ng-template>
    </plastik-shared-table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly rows = signal<Row[]>([
    { id: 'a', name: '<b>Anna</b>', note: 'first' },
    { id: 'b', name: 'Bernat', note: 'second' },
  ]);
  readonly columns = signal<TableColumnFormatting<Row, FormattingTypes>[]>([
    { key: 'name', title: 'Name', pathToKey: 'name', sticky: true, formatting: { type: 'TEXT' } },
    { key: 'note', title: 'Note', pathToKey: 'note', formatting: { type: 'TEXT' } },
    {
      key: 'menu',
      title: 'Actions',
      pathToKey: 'id',
      stickyEnd: true,
      isTitleVisuallyHidden: true,
      formatting: { type: 'TEXT' },
    },
  ]);
  readonly suffix = signal('x');
  readonly scrollRegionLabel = signal('');
}

describe('SharedTableUiComponent, the optional additions', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HTMLElement;
  // Material's sticky styler observes sizes too: each observer is kept with what it watches.
  let observers: { callback: (entries: unknown[]) => void; targets: Element[] }[];
  const disconnect = vi.fn();

  const cells = (column: string) =>
    Array.from(host.querySelectorAll<HTMLElement>(`mat-cell.mat-column-${column}`));
  const header = (column: string) =>
    host.querySelector<HTMLElement>(`mat-header-cell.mat-column-${column}`);
  const scroller = () => host.querySelector<HTMLElement>('plastik-shared-table > div');

  /**
   * Gives the scroll container a content and a visible width, and reports the resize.
   * @param {number} scrollWidth The width of what scrolls.
   * @param {number} clientWidth The width that shows.
   */
  async function resizeTo(scrollWidth: number, clientWidth: number): Promise<void> {
    const element = scroller() as HTMLElement;

    Object.defineProperty(element, 'scrollWidth', { configurable: true, value: scrollWidth });
    Object.defineProperty(element, 'clientWidth', { configurable: true, value: clientWidth });
    observers.forEach(observer => observer.callback([]));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    observers = [];
    disconnect.mockReset();
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn(function (callback: (entries: unknown[]) => void) {
        const observer = { callback, targets: [] as Element[] };

        observers.push(observer);

        return {
          observe: (target: Element) => observer.targets.push(target),
          unobserve: vi.fn(),
          disconnect,
        };
      })
    );

    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.nativeElement;
  });

  afterEach(() => vi.unstubAllGlobals());

  it('draws a column from its template, with the row and its index', async () => {
    await renderTable(fixture);

    expect(cells('note').map(cell => cell.querySelector('.note')?.textContent)).toEqual([
      '0:first:x',
      '1:second:x',
    ]);
    // A template whose key names no column is ignored.
    expect(host.querySelector('.missing')).toBeNull();
  });

  it('keeps the default cell, escaped, for a column with no template', async () => {
    await renderTable(fixture);

    expect(cells('name')[0].querySelector('b')).toBeNull();
    expect(cells('name')[0].textContent).toContain('<b>Anna</b>');
  });

  it('redraws a templated cell when a signal it reads changes', async () => {
    await renderTable(fixture);

    fixture.componentInstance.suffix.set('y');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(cells('note')[0].querySelector('.note')?.textContent).toBe('0:first:y');
  });

  it('pins a column to the end edge only when asked', async () => {
    await renderTable(fixture);

    expect(cells('menu')[0].classList).toContain('mat-mdc-table-sticky-border-elem-right');
    expect(cells('name')[0].classList).toContain('mat-mdc-table-sticky-border-elem-left');
    expect(cells('note')[0].classList).not.toContain('mat-mdc-table-sticky');
  });

  it('keeps a column title for assistive technology only when asked', async () => {
    await renderTable(fixture);

    expect(header('menu')?.querySelector('.cdk-visually-hidden')?.textContent).toBe('Actions');
    expect(header('name')?.querySelector('.cdk-visually-hidden')).toBeNull();
    expect(header('name')?.textContent).toContain('Name');
  });

  it('is no scroll region without a label, clipped or not', async () => {
    await renderTable(fixture);
    await resizeTo(900, 600);

    // Nothing watches the container: with no label the table reads no layout of its own.
    expect(observers.some(observer => observer.targets.includes(scroller() as Element))).toBe(
      false
    );
    expect(scroller()?.getAttribute('role')).toBeNull();
    expect(scroller()?.getAttribute('tabindex')).toBeNull();
    expect(scroller()?.getAttribute('aria-label')).toBeNull();
    expect(scroller()?.classList).not.toContain('plastik-table-clipped');
  });

  it('becomes a named, focusable region while the table is clipped, and only then', async () => {
    fixture.componentInstance.scrollRegionLabel.set('People, scrolls sideways');
    await renderTable(fixture);

    expect(scroller()?.getAttribute('role')).toBeNull();

    await resizeTo(900, 600);

    expect(scroller()?.getAttribute('role')).toBe('region');
    expect(scroller()?.getAttribute('tabindex')).toBe('0');
    expect(scroller()?.getAttribute('aria-label')).toBe('People, scrolls sideways');
    expect(scroller()?.classList).toContain('plastik-table-clipped');
    expect(scroller()?.classList).toContain('make-it-focusable');
    expect(await axe(host)).toHaveNoViolations();

    await resizeTo(600, 600);

    expect(scroller()?.getAttribute('role')).toBeNull();
    expect(scroller()?.getAttribute('tabindex')).toBeNull();
    expect(scroller()?.classList).not.toContain('plastik-table-clipped');
  });

  it('stops observing when the table is destroyed', async () => {
    fixture.componentInstance.scrollRegionLabel.set('People, scrolls sideways');
    await renderTable(fixture);

    fixture.destroy();

    expect(disconnect).toHaveBeenCalled();
  });

  it('works where the browser has no ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    fixture.componentInstance.scrollRegionLabel.set('People, scrolls sideways');

    await renderTable(fixture);

    expect(scroller()?.getAttribute('role')).toBeNull();
    expect(cells('name')).toHaveLength(2);
  });
});
