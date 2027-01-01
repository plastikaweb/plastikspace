import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';

import { TrackerStateBlockComponent } from './tracker-state-block.component';

@Component({
  imports: [TrackerStateBlockComponent],
  template: `
    <tracker-state-block
      body="Here they will be."
      heading="No tags yet"
      icon="sell"
      [headingLevel]="level()">
      <button type="button">Add one</button>
    </tracker-state-block>
  `,
})
class HostComponent {
  readonly level = signal<2 | 3>(2);
}

describe('TrackerStateBlockComponent', () => {
  const render = (level: 2 | 3): HTMLElement => {
    const fixture = TestBed.createComponent(HostComponent);

    fixture.componentInstance.level.set(level);
    fixture.detectChanges();

    return fixture.nativeElement;
  };

  it('says what happens, and has its button last', () => {
    const block = render(2).querySelector('tracker-state-block');
    const icon = block?.querySelector('mat-icon');

    expect(icon?.textContent?.trim()).toBe('sell');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(block?.querySelector('p')?.textContent?.trim()).toBe('Here they will be.');
    expect(block?.lastElementChild?.textContent).toBe('Add one');
  });

  it.each([2, 3] as const)('has its heading at level %i, and only that one', level => {
    const headings = render(level).querySelectorAll('h1, h2, h3, h4, h5, h6');

    expect([...headings].map(({ tagName, textContent }) => [tagName, textContent])).toEqual([
      [`H${level}`, 'No tags yet'],
    ]);
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render(2))).toHaveNoViolations();
  });
});
