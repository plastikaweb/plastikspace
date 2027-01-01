import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';

import { TrackerTagChipComponent } from './tracker-tag-chip.component';

@Component({
  imports: [TrackerTagChipComponent],
  template: `
    <tracker-tag-chip [tag]="tag()"><button type="button">Remove</button></tracker-tag-chip>
  `,
})
class HostComponent {
  readonly tag = signal({ name: 'aigua', color: 'cel', icon: 'water_drop' });
}

describe('TrackerTagChipComponent', () => {
  const render = (tag?: { name: string; color: string; icon: string }): HTMLElement => {
    const fixture = TestBed.createComponent(HostComponent);

    if (tag) {
      fixture.componentInstance.tag.set(tag);
    }

    fixture.detectChanges();

    return fixture.nativeElement.querySelector('tracker-tag-chip');
  };

  it('shows the name after the icon, on the color of the tag, and its content last', () => {
    const chip = render();

    expect([...chip.children].map(({ textContent }) => textContent?.trim())).toEqual([
      'water_drop',
      'aigua',
      'Remove',
    ]);
    expect(chip.querySelector('mat-icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(chip.getAttribute('data-tag')).toBe('cel');
  });

  it('shows only the name of a tag whose color and icon it does not know', () => {
    const chip = render({ name: 'aigua', color: 'fúcsia', icon: 'rocket' });

    expect(chip.querySelector('mat-icon')).toBeNull();
    expect(chip.getAttribute('data-tag')).toBe('');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render())).toHaveNoViolations();
  });
});
