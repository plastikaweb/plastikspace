import { axe } from 'vitest-axe';

import { FormDriver, openForm } from './testing/form-driver';
import { TRACKER_FILTER_AMOUNT_TYPE } from './provide-tracker-form-fields';

describe('TrackerFilterAmountTypeComponent', () => {
  const open = (min: number | null = null): Promise<FormDriver> =>
    openForm(
      [
        {
          key: 'min',
          type: TRACKER_FILTER_AMOUNT_TYPE,
          props: { label: 'Minimum', placeholder: 'No limit' },
        },
      ],
      { min }
    );

  const leave = async (screen: FormDriver): Promise<void> => {
    screen.inputs()[0].blur();
    await screen.settled();
  };

  it('has a label, a placeholder and no accessibility errors', async () => {
    const screen = await open();

    expect(screen.text('mat-label')).toBe('Minimum');
    expect(screen.inputs()[0].placeholder).toBe('No limit');
    expect(await axe(screen.root)).toHaveNoViolations();
  });

  it('may stay empty', async () => {
    const screen = await open();

    screen.inputs()[0].focus();
    await leave(screen);

    expect(screen.form.valid).toBe(true);
    expect(screen.errors()).toEqual([]);
  });

  it('keeps whole cents, with no sign', async () => {
    const screen = await open(1250);

    expect(screen.inputs()[0].value).toBe('12,50');

    await screen.type(screen.inputs()[0], '-20,5');

    expect(screen.control('min').value).toBe(2050);
  });

  it('says that a text is not an amount on leaving the field, and no longer once it is one', async () => {
    const screen = await open();

    await screen.type(screen.inputs()[0], 'abc');

    expect(screen.form.valid).toBe(false);
    expect(screen.errors()).toEqual([]);

    await leave(screen);

    expect(screen.errors()).toEqual(['write an amount']);

    await screen.type(screen.inputs()[0], '12');

    expect(screen.form.valid).toBe(true);
    expect(screen.errors()).toEqual([]);
  });

  it.each(['abc', 'abc12'])('forgets «%s» when the form is filled again', async text => {
    const screen = await open();

    await screen.type(screen.inputs()[0], text);
    await leave(screen);
    screen.control('min').setValue(null);
    await screen.settled();

    expect(screen.inputs()[0].value).toBe('');
    expect(screen.form.valid).toBe(true);
  });

  it('takes the largest amount that an address does, and no more', async () => {
    const screen = await open();

    await screen.type(screen.inputs()[0], '9999999,99');

    expect(screen.form.valid).toBe(true);

    await screen.type(screen.inputs()[0], '10000000');
    await leave(screen);

    expect(screen.errors()).toEqual(['too large']);
  });
});
