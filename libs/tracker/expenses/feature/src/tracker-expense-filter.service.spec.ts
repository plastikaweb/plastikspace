import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TrackerExpensesFilter } from '@plastik/tracker/util';
import { Subject, throwError } from 'rxjs';

import { DECEMBER, FiltersDriver, prepareFilters } from './testing/filters-driver';
import { PanelHostComponent } from './testing/panel-host.component';
import { TrackerFilterFocus } from './tracker-expense-filter-panel.component';

const CLEAR = 'expenses.filter.clear';
const CLOSE = 'expenses.filter.close';
const MIN = 'expenses.filter.amount.min';
const MAX = 'expenses.filter.amount.max';
const FROM = 'expenses.filter.dates.from';
const TO = 'expenses.filter.dates.to';
const WANTED = 'expenses.filter.tags.wanted';
const UNWANTED = 'expenses.filter.tags.unwanted';
const SHOW = 'expenses.filter.show';
const SHOW_COUNT = 'expenses.filter.showCount';

let screen: FiltersDriver;

beforeEach(() => {
  screen = prepareFilters();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('the sheet of the filters', () => {
  let result: TrackerExpensesFilter | null | undefined;

  const open = async (
    filter: TrackerExpensesFilter = DECEMBER,
    focus: TrackerFilterFocus = 'title'
  ): Promise<void> => {
    result = undefined;
    void screen.filters.open({ filter, focus, opener: screen.opener }).then(chosen => {
      result = chosen;
    });
    await screen.settle();
  };
  const countIsOut = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 320));
  const apply = async (): Promise<void> => {
    screen.sheet()?.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await new Promise(resolve => setTimeout(resolve, 30));
    await screen.settle();
  };

  it('gives the filter that was made, and the focus back', async () => {
    await open();
    await screen.addTag(WANTED, 'menjar');
    await screen.addTag(UNWANTED, 'casa');
    await screen.type(MIN, '12,50');
    expect(result).toBeUndefined();

    await apply();

    expect(result).toEqual({
      ...DECEMBER,
      tags: ['menjar'],
      withoutTags: ['casa'],
      minCents: 1250,
    });
    expect(screen.sheet()).toBeNull();
    expect(document.activeElement).toBe(screen.opener);
  });

  it('gives nothing when it is closed, or applied as it was', async () => {
    await open();
    await screen.addTag(WANTED, 'menjar');
    await screen.click(CLOSE);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(result).toBeNull();

    await open();
    await apply();
    expect(result).toBeNull();
  });

  it('shows the filter it is given', async () => {
    await open({ ...DECEMBER, tags: ['menjar', 'casa'], tagsMode: 'all', minCents: 500 });

    expect(screen.field(MIN).value).toBe('5,00');
    expect(screen.sheet()?.querySelectorAll('tracker-tag-chip')).toHaveLength(2);
    expect(screen.button('expenses.filter.tags.mode.all')?.getAttribute('aria-checked')).toBe(
      'true'
    );
  });

  it('asks how the tags combine only with two or more', async () => {
    await open({ ...DECEMBER, tags: ['menjar'] });
    expect(screen.button('expenses.filter.tags.mode.all')).toBeNull();

    await screen.addTag(WANTED, 'casa');
    await screen.click('expenses.filter.tags.mode.all');
    await apply();

    expect(result).toMatchObject({ tags: ['menjar', 'casa'], tagsMode: 'all' });
  });

  it('does not apply a minimum that is no amount, and takes the focus to it', async () => {
    await open();
    await screen.write(MIN, 'abc');
    await apply();

    expect(screen.sheet()).not.toBeNull();
    expect(screen.errors()).toEqual(['fields.amount.error']);
    expect(document.activeElement).toBe(screen.field(MIN));
  });

  it('wants the ends in order, whichever changes', async () => {
    await open();
    await screen.type(MAX, '10');
    await screen.type(MIN, '20');
    expect(screen.errors()).toEqual(['expenses.filter.amount.error']);

    await screen.type(MIN, '10');
    expect(screen.errors()).toEqual([]);

    await screen.type(FROM, '20/12/2026');
    await screen.type(TO, '19/12/2026');
    expect(screen.errors()).toEqual(['expenses.filter.dates.error']);

    await screen.type(TO, '20/12/2026');
    await apply();
    expect(result).toMatchObject({
      period: { from: '2026-12-20', to: '2026-12-20' },
      minCents: 1000,
      maxCents: 1000,
    });
  });

  it.each([
    ['31/12/1899', 'expenses.filter.dates.limits'],
    ['01/01/3000', 'expenses.filter.dates.limits'],
    ['31/02/2026', 'expenses.form.error.dateInvalid'],
  ])('says what is wrong with the date %s', async (day, error) => {
    await open();
    await screen.type(FROM, day);
    await screen.type(TO, '');

    expect(screen.errors()).toEqual([error]);
  });

  it('fills the dates with a quick period and keeps its name', async () => {
    await open();
    await screen.click('expenses.period.last12Months');

    expect(screen.button('expenses.period.last12Months')?.getAttribute('aria-pressed')).toBe(
      'true'
    );
    expect(screen.field(TO).value).not.toBe('');

    await screen.addTag(WANTED, 'menjar');
    await apply();
    expect(result).toMatchObject({ period: { kind: 'last-12-months' }, tags: ['menjar'] });
  });

  it('takes everything away but the period, and leaves the focus in its title', async () => {
    // Without a size, as in jsdom, the dialog takes its title for one that cannot have the focus.
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    await open({ ...DECEMBER, tags: ['menjar'], maxCents: 900 });
    await screen.write(MIN, 'abc');
    await screen.click(CLEAR);

    expect(screen.button(CLEAR)).toBeNull();
    expect(screen.field(MIN).value).toBe('');
    expect(document.activeElement?.tagName).toBe('H2');

    await apply();
    expect(result).toEqual(DECEMBER);
  });

  it('opens on the first date when the dates were asked for', async () => {
    await open(DECEMBER, 'dates');

    expect(document.activeElement).toBe(screen.field(FROM));
  });

  it('says how many expenses there would be, and never the ones of another filter', async () => {
    await open();
    expect(screen.button(SHOW)).not.toBeNull();

    await countIsOut();
    await screen.settle();
    expect(screen.button(SHOW_COUNT)).not.toBeNull();
    expect(screen.countExpenses).toHaveBeenLastCalledWith(
      expect.objectContaining({ from: '2026-12-01', to: '2026-12-31', tags: [] }),
      'expenses_count_sheet'
    );

    screen.countExpenses.mockReturnValue(new Subject());
    await screen.addTag(WANTED, 'menjar');
    expect(screen.button(SHOW)).not.toBeNull();

    await countIsOut();
    await screen.settle();
    expect(screen.countExpenses).toHaveBeenCalledTimes(2);
    expect(screen.button(SHOW)).not.toBeNull();
  });

  it('goes on counting after a count that failed', async () => {
    screen.countExpenses.mockReturnValueOnce(throwError(() => new Error('offline')));
    await open();
    await countIsOut();
    await screen.settle();
    expect(screen.button(SHOW)).not.toBeNull();

    await screen.addTag(WANTED, 'menjar');
    await countIsOut();
    await screen.settle();
    expect(screen.button(SHOW_COUNT)).not.toBeNull();
  });

  it('closes when the session ends, and gives nothing', async () => {
    await open();
    await screen.addTag(WANTED, 'menjar');
    screen.session.user.set(null);
    await screen.settle();

    expect(screen.sheet()).toBeNull();
    expect(result).toBeNull();
  });
});

describe('the panel of the filters', () => {
  const filter = signal(DECEMBER);
  const onChanged = vi.fn<(filter: TrackerExpensesFilter) => void>();
  const onClosed = vi.fn();

  const open = async (focus: TrackerFilterFocus = 'title'): Promise<void> => {
    const fixture = TestBed.createComponent(PanelHostComponent);

    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    screen.filters
      .createPanel(fixture.componentInstance.place(), { filter, onChanged, onClosed })
      .instance.focus(focus);
    fixture.detectChanges();
    await screen.settle();
  };

  beforeEach(() => {
    filter.set(DECEMBER);
    onChanged.mockReset();
    onClosed.mockReset();
  });

  it('opens on its title, or on the first date', async () => {
    await open();
    expect(document.activeElement?.tagName).toBe('H2');

    document.body.replaceChildren();
    await open('dates');
    expect(document.activeElement).toBe(screen.field(FROM));
  });

  it('gives a tag at once, and an amount on leaving its field', async () => {
    await open();
    await screen.addTag(WANTED, 'menjar');
    expect(onChanged).toHaveBeenLastCalledWith({ ...DECEMBER, tags: ['menjar'] });

    await screen.write(MIN, '5');
    expect(onChanged).toHaveBeenCalledTimes(1);

    await screen.type(MIN, '50');
    expect(onChanged).toHaveBeenCalledTimes(2);
    expect(onChanged).toHaveBeenLastCalledWith({ ...DECEMBER, tags: ['menjar'], minCents: 5000 });
  });

  it('gives a quick period and the way to combine the tags at once', async () => {
    await open();
    await screen.click('expenses.period.last12Months');
    expect(onChanged).toHaveBeenLastCalledWith({
      ...DECEMBER,
      period: { kind: 'last-12-months' },
    });

    await screen.addTag(WANTED, 'menjar');
    await screen.addTag(WANTED, 'casa');
    await screen.click('expenses.filter.tags.mode.all');
    expect(onChanged).toHaveBeenLastCalledWith({
      ...DECEMBER,
      period: { kind: 'last-12-months' },
      tags: ['menjar', 'casa'],
      tagsMode: 'all',
    });
  });

  it('gives a day as it is picked in the calendar', async () => {
    await open();
    screen
      .field(FROM)
      .closest('mat-form-field')
      ?.querySelector<HTMLButtonElement>('mat-datepicker-toggle button')
      ?.click();
    await screen.settle();
    [...document.querySelectorAll<HTMLButtonElement>('button.mat-calendar-body-cell')]
      .find(day => day.textContent?.trim() === '10')
      ?.click();
    await screen.settle();

    expect(onChanged).toHaveBeenCalledExactlyOnceWith({
      ...DECEMBER,
      period: { kind: 'range', from: '2026-12-10', to: '2026-12-31' },
    });
  });

  it('gives nothing while something is wrong', async () => {
    await open();
    await screen.type(MIN, 'abc');

    expect(screen.errors()).toEqual(['fields.amount.error']);
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('ends with the second of two quick changes, though the first one comes back before', async () => {
    await open();
    await screen.addTag(WANTED, 'menjar');
    await screen.addTag(WANTED, 'casa');
    const [[first], [second]] = onChanged.mock.calls;

    filter.set(first);
    await screen.settle();
    filter.set(second);
    await screen.settle();

    expect(document.querySelectorAll('tracker-tag-chip')).toHaveLength(2);
    expect(onChanged).toHaveBeenCalledTimes(2);
  });

  it('fills itself again when the filter changes from out of it, without giving it back', async () => {
    await open();
    await screen.type(MIN, 'abc');
    filter.set({ ...DECEMBER, tags: ['casa'], maxCents: 900 });
    await screen.settle();

    expect(screen.field(MAX).value).toBe('9,00');
    expect(screen.field(MIN).value).toBe('');
    expect(document.querySelectorAll('tracker-tag-chip')).toHaveLength(1);
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('takes everything away but the period, with the focus in its title', async () => {
    filter.set({ ...DECEMBER, tags: ['casa'] });
    await open();
    await screen.click(CLEAR);

    expect(onChanged).toHaveBeenCalledExactlyOnceWith(DECEMBER);
    expect(document.activeElement?.tagName).toBe('H2');
  });

  it('closes with its button and with Escape', async () => {
    await open();
    await screen.click(CLOSE);
    screen.field(MIN).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(onClosed).toHaveBeenCalledTimes(2);
  });
});
