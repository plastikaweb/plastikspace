import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TrackerExpense } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { createExpense, createTag, TODAY } from '../testing/records';
import { textOf } from '../testing/text-of';
import { TrackerExpenseDetailComponent } from './tracker-expense-detail.component';

registerLocaleData(localeCa);

describe('the detail of an expense', () => {
  const close = vi.fn();

  const paint = (changes: Partial<TrackerExpense>, isPlanned = false): HTMLElement => {
    const fixture = TestBed.createComponent(TrackerExpenseDetailComponent);

    fixture.componentRef.setInput('listed', {
      expense: createExpense('a', changes),
      tags: [createTag('menjar'), createTag('casa')],
      isPlanned,
    });
    fixture.componentRef.setInput('today', TODAY);
    fixture.detectChanges();

    return fixture.nativeElement;
  };
  const lines = (detail: HTMLElement): string[] =>
    [...detail.querySelectorAll('dl > div')].map(textOf);

  beforeEach(() => {
    close.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: LOCALE_ID, useValue: 'ca' },
        { provide: MatDialogRef, useValue: { close } },
      ],
    });

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', {
      'expenses.detail.vat.line': '{{rate}} · {{base}} · {{vat}}',
      'expenses.detail.vat.rest': 'rest {{amount}}',
    });
    translate.use('ca');
  });

  it('shows only the lines that have something', () => {
    const detail = paint({ date: '2026-12-15' });

    expect(textOf(detail.querySelector('h2') as Element)).toBe('a');
    expect(lines(detail)).toEqual([
      'expenses.form.date Dimarts, 15 des. 2026',
      'nav.tags menjar casa',
    ]);
    expect(detail.textContent).not.toContain('expenses.detail.planned');
  });

  it('shows everything an expense can say', () => {
    const detail = paint({
      amountCents: 1210,
      merchant: 'Forn',
      paymentMethod: 'card',
      note: 'Una nota',
      vatLines: [{ rate: 2100, baseCents: 1000, vatCents: 210 }],
    });

    expect(lines(detail).slice(2)).toEqual([
      'expenses.form.merchant Forn',
      'expenses.form.payment.label expenses.form.payment.card',
      'expenses.detail.vat.label 21 % · 10,00 € · 2,10 €',
      'expenses.form.note Una nota',
    ]);
  });

  it('puts several VAT rates in a table, and says what is left with none', () => {
    const detail = paint({
      amountCents: 2810,
      vatLines: [
        { rate: 2100, baseCents: 1000, vatCents: 210 },
        { rate: 1000, baseCents: 1000, vatCents: 100 },
      ],
    });

    expect([...detail.querySelectorAll('tbody tr')].map(textOf)).toEqual([
      '21 % 10,00 € 2,10 €',
      '10 % 10,00 € 1,00 €',
    ]);
    expect(detail.textContent).toContain('rest 5,00');
  });

  it('says that a planned expense does not count yet', () => {
    expect(paint({ date: '2026-12-30' }, true).textContent).toContain('expenses.detail.planned');
  });

  it('lets the keyboard scroll what does not fit', () => {
    const content = paint({}).querySelector('mat-dialog-content');

    expect(content?.getAttribute('tabindex')).toBe('0');
    // The global styles draw the focus ring of what has this class.
    expect(content?.classList).toContain('make-it-focusable');
    expect(content?.getAttribute('aria-label')).toBe('a');
  });

  it('closes with what was asked for', () => {
    const buttons = [...paint({}).querySelectorAll('button')];

    buttons.forEach(button => button.click());

    expect(close.mock.calls.flat()).toEqual([undefined, 'delete', 'duplicate', 'edit']);
  });

  it('has no accessibility violations', async () => {
    const detail = paint(
      {
        merchant: 'Forn',
        vatLines: [
          { rate: 2100, baseCents: 500, vatCents: 105 },
          { rate: 1000, baseCents: 100, vatCents: 10 },
        ],
      },
      true
    );

    expect(await axe(detail)).toHaveNoViolations();
  });
});
