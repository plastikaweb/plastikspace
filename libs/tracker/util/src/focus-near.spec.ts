import { ElementRef } from '@angular/core';

import { focusNear } from './focus-near';

describe('focusNear', () => {
  const buttonWith = (text: string): ElementRef<HTMLElement> => {
    const button = document.createElement('button');

    button.textContent = text;
    document.body.append(button);

    return new ElementRef(button);
  };

  const focused = (): string | null | undefined => document.activeElement?.textContent;

  afterEach(() => document.body.replaceChildren());

  it('goes to the one in the place of the one that has gone', () => {
    focusNear([buttonWith('a'), buttonWith('c')], 1, buttonWith('search'));

    expect(focused()).toBe('c');
  });

  it('goes to the last one when the last one has gone', () => {
    focusNear([buttonWith('a'), buttonWith('b')], 2, buttonWith('search'));

    expect(focused()).toBe('b');
  });

  it('goes to the fallback when none is left', () => {
    focusNear([], 0, buttonWith('search'));

    expect(focused()).toBe('search');
  });
});
