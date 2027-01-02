import { signal, WritableSignal } from '@angular/core';
import { axe } from 'vitest-axe';

import { cleanText } from './testing/clean-text';
import { FormDriver, openForm } from './testing/form-driver';
import { TRACKER_AMOUNT_TYPE } from './provide-tracker-form-fields';

describe('TrackerAmountTypeComponent', () => {
  let isRefund: WritableSignal<boolean>;

  const open = (amountCents?: number): Promise<FormDriver> => {
    isRefund = signal(false);

    return openForm(
      [{ key: 'amountCents', type: TRACKER_AMOUNT_TYPE, props: { isRefund } }],
      amountCents === undefined ? {} : { amountCents }
    );
  };

  const write = async (screen: FormDriver, text: string): Promise<unknown> => {
    await screen.type(screen.inputs()[0], text);

    return screen.control('amountCents').value;
  };

  // What a screen reader adds to the name of the input.
  const descriptionOf = (input: HTMLInputElement): string =>
    (input.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map(id => cleanText(document.getElementById(id)))
      .join(' ')
      .trim();

  it('has no accessibility errors', async () => {
    const screen = await open();

    expect(await axe(screen.root)).toHaveNoViolations();
    expect(screen.inputs()[0].inputMode).toBe('decimal');
    expect(screen.inputs()[0].getAttribute('aria-required')).toBe('true');
    // The form finds the field to focus by the id that Formly gave it.
    expect(screen.inputs()[0].id).toContain('amountCents');
  });

  it.each([
    ['12,40', 1240],
    ['12.40', 1240],
    ['12,', 1200],
    ['1.234,50', 123450],
    ['7', 700],
    ['-3,5', -350],
    ['dotze', null],
    ['', null],
  ])('reads «%s» as %s cents', async (text, cents) => {
    const screen = await open();

    expect(await write(screen, text)).toBe(cents);
  });

  it('is easy to read without the focus and to correct with it', async () => {
    const screen = await open(123450);
    const [input] = screen.inputs();

    expect(input.value).toBe('1.234,50');

    input.focus();
    expect(input.value).toBe('1234,50');

    input.blur();
    expect(input.value).toBe('1.234,50');
    expect(screen.form.pristine).toBe(true);
  });

  it('says nothing until the form is submitted', async () => {
    const screen = await open();

    screen.inputs()[0].focus();
    screen.inputs()[0].blur();
    await screen.settled();
    expect(screen.errors()).toEqual([]);

    await screen.submit();
    expect(screen.errors()).toEqual(['write an amount']);
    expect(descriptionOf(screen.inputs()[0])).toBe('write an amount');

    await write(screen, 'dotze');
    // Material does not say it of an input that is required and empty.
    expect(screen.inputs()[0].getAttribute('aria-invalid')).toBe('true');

    await write(screen, '5');
    expect(screen.errors()).toEqual([]);
    expect(screen.inputs()[0].getAttribute('aria-invalid')).toBe('false');
  });

  it('rejects zero, and keeps a text that is not an amount', async () => {
    const screen = await open();

    await write(screen, '0,00');
    expect(screen.form.valid).toBe(false);

    await write(screen, 'dotze');
    screen.inputs()[0].blur();
    expect(screen.inputs()[0].value).toBe('dotze');
    expect(screen.form.valid).toBe(false);
  });

  describe('of a refund', () => {
    it('is negative as soon as the signal says so', async () => {
      const screen = await open(1240);

      isRefund.set(true);
      await screen.settled();

      expect(screen.control('amountCents').value).toBe(-1240);
      expect(screen.inputs()[0].value).toMatch(/^[-−]12,40$/);

      isRefund.set(false);
      await screen.settled();
      expect(screen.control('amountCents').value).toBe(1240);
    });

    it('tells the signal when it opens or is written with a minus', async () => {
      const screen = await open(-500);

      expect(isRefund()).toBe(true);
      expect(screen.form.pristine).toBe(true);

      // Another amount over the selected text is still a refund.
      expect(await write(screen, '8')).toBe(-800);
      expect(isRefund()).toBe(true);
    });

    it('stops being one when the form writes a positive amount', async () => {
      const screen = await open(-500);

      screen.control('amountCents').setValue(500);
      await screen.settled();

      expect(isRefund()).toBe(false);
      expect(screen.control('amountCents').value).toBe(500);
      expect(await write(screen, '8')).toBe(800);
    });

    it('stops being one when the minus is deleted', async () => {
      const screen = await open();

      await write(screen, '-8');
      expect(isRefund()).toBe(true);

      expect(await write(screen, '8')).toBe(800);
      expect(isRefund()).toBe(false);
    });
  });
});
