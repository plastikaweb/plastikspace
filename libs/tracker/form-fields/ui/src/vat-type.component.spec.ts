import { signal, WritableSignal } from '@angular/core';
import { TrackerVatLine } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { cleanText } from './testing/clean-text';
import { FormDriver, openForm } from './testing/form-driver';
import { TRACKER_VAT_TYPE } from './provide-tracker-form-fields';

describe('TrackerVatTypeComponent', () => {
  let amountCents: WritableSignal<number | null>;

  const open = (amount: number | null, vat?: readonly TrackerVatLine[]): Promise<FormDriver> => {
    amountCents = signal(amount);

    return openForm([{ key: 'vat', type: TRACKER_VAT_TYPE, props: { amountCents } }], { vat });
  };

  const vatOf = (screen: FormDriver): unknown => screen.control('vat').value;

  const quotas = (screen: FormDriver): string[] =>
    [...screen.root.querySelectorAll('.vat')].map(cleanText);

  const setAmount = async (screen: FormDriver, cents: number | null): Promise<void> => {
    amountCents.set(cents);
    await screen.settled();
  };

  it('has no accessibility errors, with a rate and another one being written', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    await screen.click(screen.button('fields.vat.other.open'));

    expect(await axe(screen.root)).toHaveNoViolations();
  });

  it('is optional: opening it changes nothing', async () => {
    const screen = await open(12100);

    expect(vatOf(screen) ?? null).toBeNull();
    expect(screen.form.valid).toBe(true);
    expect(screen.form.pristine).toBe(true);
    expect(screen.inputs()).toHaveLength(0);
  });

  it('works everything out with one rate, and follows the amount', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 10000, vatCents: 2100 }]);
    expect(screen.inputs()[0].value).toBe('100,00');
    expect(quotas(screen)).toEqual(['21,00 €']);
    expect(screen.form.dirty).toBe(true);

    await setAmount(screen, 24200);
    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 20000, vatCents: 4200 }]);
    expect(screen.inputs()[0].value).toBe('200,00');
  });

  it('keeps the lines of a refund negative, and shows them without the sign', async () => {
    const screen = await open(-12100);

    await screen.click(screen.button('21 %'));

    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: -10000, vatCents: -2100 }]);
    expect(screen.inputs()[0].value).toBe('100,00');
    expect(quotas(screen)).toEqual(['21,00 €']);
  });

  it('waits for the amount without losing the rate', async () => {
    const screen = await open(null);

    await screen.click(screen.button('10 %'));
    expect(vatOf(screen) ?? null).toBeNull();
    expect(screen.text('[role=status]')).toBe('fields.vat.noAmount');
    expect(quotas(screen)).toEqual(['–']);

    await setAmount(screen, 1100);
    expect(vatOf(screen)).toEqual([{ rate: 1000, baseCents: 1000, vatCents: 100 }]);
  });

  it('works out a base only when it is the one missing', async () => {
    const screen = await open(23100);

    await screen.click(screen.button('10 %'));
    await screen.click(screen.button('21 %'));

    expect(screen.root.querySelectorAll('mat-label')).toHaveLength(2);
    expect(quotas(screen)).toEqual(['–', '–']);
    expect(vatOf(screen)).toBeNull();
    expect(screen.text('[role=status]')).toBe('fields.vat.missingBase');

    // The common rates keep their order: 21 % first.
    await screen.type(screen.inputs()[0], '100');
    expect(vatOf(screen)).toEqual([
      { rate: 2100, baseCents: 10000, vatCents: 2100 },
      { rate: 1000, baseCents: 10000, vatCents: 1000 },
    ]);
    expect(screen.inputs()[1].value).toBe('100,00');
  });

  it('saves the lines that are known while two bases are missing', async () => {
    const screen = await open(23100);

    await screen.click(screen.button('21 %'));
    await screen.click(screen.button('10 %'));
    await screen.click(screen.button('4 %'));
    await screen.type(screen.inputs()[0], '100');

    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 10000, vatCents: 2100 }]);
    expect(screen.text('[role=status]')).toBe('fields.vat.missingBase');
  });

  it('does not save a line with a base of zero', async () => {
    const screen = await open(23100);

    await screen.click(screen.button('21 %'));
    await screen.type(screen.inputs()[0], '0');
    expect(vatOf(screen)).toBeNull();

    await screen.click(screen.button('10 %'));
    expect(vatOf(screen)).toEqual([{ rate: 1000, baseCents: 21000, vatCents: 2100 }]);
  });

  it('shows the base worked out again when the typed one is deleted', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    await screen.type(screen.inputs()[0], '50');
    expect(screen.text('[role=status]')).toMatch(/^left 60,50/);
    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 5000, vatCents: 1050 }]);

    await screen.type(screen.inputs()[0], '');
    expect(screen.inputs()[0].value).toBe('');

    screen.inputs()[0].blur();
    await screen.settled();
    expect(screen.inputs()[0].value).toBe('100,00');
  });

  it('warns when the lines go past the amount, and is saved with no VAT', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    await screen.type(screen.inputs()[0], '200');

    expect(vatOf(screen)).toBeNull();
    expect(screen.form.valid).toBe(true);
    expect(screen.text('[role=status] [data-status=warning]')).toMatch(/^over by 121,00/);

    await screen.type(screen.inputs()[0], '100');
    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 10000, vatCents: 2100 }]);
  });

  it('goes back to no VAT, not to an empty list, when the last rate goes', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    await screen.click(screen.button('21 %'));

    expect(vatOf(screen)).toBeNull();
  });

  it('gives the whole amount to the rate that is left', async () => {
    const screen = await open(12100);

    await screen.click(screen.button('21 %'));
    await screen.click(screen.button('10 %'));
    await screen.type(screen.inputs()[0], '50');
    await screen.click(screen.button('10 %'));

    expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 10000, vatCents: 2100 }]);
  });

  describe('with saved lines', () => {
    // One cent away from what the field would work out.
    const SAVED = [{ rate: 2100, baseCents: 10001, vatCents: 2099 }];

    it('leaves them as they were while nothing changes', async () => {
      const screen = await open(12100, SAVED);

      expect(vatOf(screen)).toEqual(SAVED);
      expect(screen.form.pristine).toBe(true);
      expect(screen.inputs()[0].value).toBe('100,01');
    });

    it('works them out with another amount, and has them back with theirs', async () => {
      const screen = await open(12100, SAVED);

      await setAmount(screen, 24200);
      expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 20000, vatCents: 4200 }]);

      await setAmount(screen, 12100);
      expect(vatOf(screen)).toEqual(SAVED);
    });

    it('keeps the base of the only line when it did not cover the amount', async () => {
      const partial = [{ rate: 2100, baseCents: 5000, vatCents: 1050 }];
      const screen = await open(12100, partial);

      await setAmount(screen, 24200);

      expect(vatOf(screen)).toEqual(partial);
      expect(screen.inputs()[0].value).toBe('50,00');
      expect(screen.text('[role=status]')).toMatch(/^left 181,50/);
    });

    it.each([
      ['an expense', 1],
      ['a refund', -1],
    ])('works out only the last base of %s with two lines', async (_kind, sign) => {
      const screen = await open(sign * 23100, [
        { rate: 2100, baseCents: sign * 10000, vatCents: sign * 2100 },
        { rate: 1000, baseCents: sign * 10000, vatCents: sign * 1000 },
      ]);

      await setAmount(screen, sign * 34100);

      expect(vatOf(screen)).toEqual([
        { rate: 2100, baseCents: sign * 10000, vatCents: sign * 2100 },
        { rate: 1000, baseCents: sign * 20000, vatCents: sign * 2000 },
      ]);
      expect(screen.inputs().map(({ value }) => value)).toEqual(['100,00', '200,00']);
    });

    it('forgets them when the form is emptied', async () => {
      const screen = await open(12100, SAVED);

      amountCents.set(null);
      screen.options.resetModel?.({});
      await screen.settled();

      expect(screen.inputs()).toHaveLength(0);
      expect(vatOf(screen) ?? null).toBeNull();
      expect(screen.form.pristine).toBe(true);
    });
  });

  describe('with another rate', () => {
    it('adds it with Enter, without submitting the form', async () => {
      const screen = await open(10500);

      await screen.click(screen.button('fields.vat.other.open'));

      const [input] = screen.inputs();

      expect(document.activeElement).toBe(input);

      await screen.type(input, '5,5');
      expect((await screen.press(input, 'Enter')).defaultPrevented).toBe(true);
      expect(vatOf(screen)).toMatchObject([{ rate: 550 }]);
      expect(document.activeElement).toBe(screen.button('5,5 %'));

      // It stays on offer.
      await screen.click(screen.button('5,5 %'));
      expect(screen.button('5,5 %').getAttribute('aria-pressed')).toBe('false');
    });

    it('leaves a rate chosen when the same one is written', async () => {
      const screen = await open(12100);

      await screen.click(screen.button('21 %'));
      await screen.click(screen.button('fields.vat.other.open'));
      await screen.type(screen.inputs()[0], '21');
      await screen.click(screen.button('fields.vat.other.add'));

      expect(screen.button('21 %').getAttribute('aria-pressed')).toBe('true');
      expect(vatOf(screen)).toEqual([{ rate: 2100, baseCents: 10000, vatCents: 2100 }]);
      expect(document.activeElement).toBe(screen.button('21 %'));
    });

    it('explains what to write when it is not a percentage', async () => {
      const screen = await open(10500);

      await screen.click(screen.button('fields.vat.other.open'));
      await screen.type(screen.inputs()[0], 'cinc');
      await screen.click(screen.button('fields.vat.other.add'));

      expect(screen.errors()).toEqual(['fields.vat.other.error']);
      expect(document.activeElement).toBe(screen.inputs()[0]);
    });

    it('closes with Escape, and the dialog around it does not', async () => {
      const screen = await open(10500);
      const onEscape = vi.fn();

      screen.root.addEventListener('keydown', onEscape);
      await screen.click(screen.button('fields.vat.other.open'));
      await screen.press(screen.inputs()[0], 'Escape');

      expect(screen.inputs()).toHaveLength(0);
      expect(onEscape).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(screen.button('fields.vat.other.open'));
    });
  });
});
