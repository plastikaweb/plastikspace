import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TRACKER_URLS, TrackerExpensesQuery } from '@plastik/tracker/entities';

import { createExpense, ExpenseSheetDriver, prepareSheet } from './expense-sheet-driver';

registerLocaleData(localeCa);

const AMOUNT = 'fields.amount.label';
const DATE = 'expenses.form.date';
const SAVE = 'expenses.sheet.save';
const CLOSE = 'common.close';
const UNDO = 'common.undo.action';

describe('the sheet of an expense with a list on screen', () => {
  let screen: ExpenseSheetDriver;
  const lunch = createExpense('lunch', { date: '2026-11-03' });
  let changed: string[];

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 28, 12) });
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'ca' }] });
    screen = prepareSheet();
    changed = [];
    screen.expenses.update.mockImplementation(async (_, changes) => ({ ...lunch, ...changes }));
    screen.editor.changed$.subscribe(id => changed.push(id));
  });

  afterEach(async () => {
    screen.editor.close();
    await screen.settle();
    vi.useRealTimers();
  });

  const showMonth = (from: string, to: string, filters: Partial<TrackerExpensesQuery> = {}): void =>
    screen.expenses.query.set({
      from,
      to,
      minCents: null,
      maxCents: null,
      tags: [],
      tagsMode: 'any',
      withoutTags: [],
      ...filters,
    });
  const goTo = (url: string): void => {
    vi.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue(url);
  };

  it('tells what it saved once the sheet has closed, and what it undid', async () => {
    showMonth('2026-11-01', '2026-11-30');
    void screen.editor.edit(lunch);
    await screen.settle();
    await screen.type(AMOUNT, '13');

    expect(changed).toEqual([]);

    await screen.click(SAVE);

    expect(changed).toEqual(['lunch']);
    expect(screen.hasText('expenses.notice.editedElsewhere')).toBe(false);

    await screen.click(UNDO);

    expect(changed).toEqual(['lunch', 'lunch']);
  });

  it('tells nothing of a sheet closed without saving', async () => {
    void screen.editor.edit(lunch);
    await screen.settle();
    await screen.click(CLOSE);

    expect(changed).toEqual([]);
  });

  it.each([
    ['editedElsewhere', '03/11/2026', 'de novembre de 2026'],
    ['addedElsewhere', '03/10/2026', 'd’octubre de 2026'],
    ['plannedElsewhere', '03/04/2027', 'd’abril de 2027'],
  ])('says to which month it went when the list does not show it (%s)', async (key, day, month) => {
    const notice = `expenses.notice.${key}`;
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', { [notice]: 'al mes {{month}}' });
    translate.use('ca');
    showMonth('2026-12-01', '2026-12-31');
    void (key === 'editedElsewhere' ? screen.editor.edit(lunch) : screen.editor.duplicate(lunch));
    await screen.settle();
    await screen.type(AMOUNT, '13');
    await screen.type(DATE, day);
    await screen.click(SAVE);

    expect(screen.hasText(`al mes ${month}`)).toBe(true);
    expect(screen.button(UNDO)).toBeTruthy();
  });

  it.each([
    ['editedHidden', '03/11/2026'],
    ['addedHidden', '03/11/2026'],
    ['plannedHidden', '30/12/2026'],
  ])('says that the filters on screen do not show what it saved (%s)', async (key, day) => {
    goTo(`${TRACKER_URLS.expenses}?period=all&min=2000`);
    showMonth('2026-11-01', '2026-12-31', { minCents: 2000 });
    void (key === 'editedHidden' ? screen.editor.edit(lunch) : screen.editor.duplicate(lunch));
    await screen.settle();
    await screen.type(AMOUNT, '13');
    await screen.type(DATE, day);
    await screen.click(SAVE);

    expect(screen.hasText(`expenses.notice.${key}`)).toBe(true);
    expect(screen.button(UNDO)).toBeTruthy();
  });

  it.each([
    ['the filters show it', `${TRACKER_URLS.expenses}?min=1000`, 1000, 'edited'],
    ['the list is of another screen', TRACKER_URLS.bin, 2000, 'edited'],
  ])('does not speak of the filters when %s', async (_, url, minCents, key) => {
    goTo(url);
    showMonth('2026-11-01', '2026-11-30', { minCents });
    void screen.editor.edit(lunch);
    await screen.settle();
    await screen.type(AMOUNT, '13');
    await screen.click(SAVE);

    expect(screen.hasText(`expenses.notice.${key}`)).toBe(true);
    expect(screen.hasText('expenses.notice.editedHidden')).toBe(false);
  });

  it('says the month before the filters when both leave it out', async () => {
    goTo(TRACKER_URLS.expenses);
    showMonth('2026-12-01', '2026-12-31', { minCents: 2000 });
    void screen.editor.edit(lunch);
    await screen.settle();
    await screen.type(AMOUNT, '13');
    await screen.click(SAVE);

    expect(screen.hasText('expenses.notice.editedElsewhere')).toBe(true);
  });
});
