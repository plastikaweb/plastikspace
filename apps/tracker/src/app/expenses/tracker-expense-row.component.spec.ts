import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { TrackerExpense } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { createExpense, createTag } from '../testing/records';
import { textOf } from '../testing/text-of';
import { TrackerExpenseRowComponent } from './tracker-expense-row.component';

describe('the row of an expense', () => {
  const paint = (
    changes: Partial<TrackerExpense>,
    { tagNames = ['menjar'], isPlanned = false } = {}
  ): HTMLElement => {
    const fixture = TestBed.createComponent(TrackerExpenseRowComponent);

    fixture.componentRef.setInput('listed', {
      expense: createExpense('a', changes),
      tags: tagNames.map(name => createTag(name)),
      isPlanned,
    });
    fixture.detectChanges();

    return fixture.nativeElement;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  });

  it('says the concept, the amount and the tags', () => {
    const row = paint({ name: 'Dinar', amountCents: 1250 }, { tagNames: ['menjar', 'feina'] });

    expect(textOf(row)).toMatch(/Dinar.*12,50\s€.*menjar.*feina/);
  });

  it('is called by its tags when it has no concept, with the merchant under them', () => {
    const row = paint({ name: '', merchant: 'Forn' }, { tagNames: ['menjar', 'feina'] });

    expect(textOf(row)).toMatch(/menjar.*feina.*10,00\s€.*Forn/);
    expect(row.querySelector('tracker-tag-line')).toBeNull();
  });

  it.each(['', 'Dinar'])('counts the tags after the third one (concept «%s»)', name => {
    const row = paint({ name }, { tagNames: ['a1', 'b2', 'c3', 'd4', 'e5'] });

    expect(textOf(row)).toContain('+2 expenses.list.moreTags');
  });

  it.each([
    ['a planned one', { amountCents: -100 }, true, ['expenses.list.planned']],
    ['a refund', { amountCents: -100 }, false, ['expenses.list.refund']],
    ['a refund that already says so', { amountCents: -100, name: 'Devolució' }, false, []],
    ['any other', {}, false, []],
  ])('marks %s', (_, changes, isPlanned, marks) => {
    const text = textOf(paint(changes, { isPlanned }));
    const keys = ['expenses.list.planned', 'expenses.list.refund'];

    expect(keys.filter(key => text.includes(key))).toEqual(marks);
  });

  it('ends with its day, for who does not see under which one it is', () => {
    const [november, december] = ['2026-11-14', '2026-12-14'].map(date =>
      textOf(paint({ name: 'Lloguer', date }))
    );

    expect(november).toMatch(/, November 14, 2026$/);
    expect(december).toMatch(/, December 14, 2026$/);
  });

  it('has no accessibility violations', async () => {
    const row = paint({ merchant: 'Forn' }, { tagNames: ['a', 'b', 'c', 'd'], isPlanned: true });

    expect(await axe(row)).toHaveNoViolations();
  });
});
