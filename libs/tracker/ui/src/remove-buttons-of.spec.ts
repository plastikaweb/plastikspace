import { ChangeDetectionStrategy, Component, signal, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { removeButtonsOf } from './remove-buttons-of';
import { TrackerRemovableTagChipComponent } from './tracker-removable-tag-chip.component';

@Component({
  selector: 'tracker-chips-host',
  imports: [TrackerRemovableTagChipComponent],
  template: `
    @for (name of names(); track name) {
      <tracker-removable-tag-chip [tag]="{ name, color: '', icon: '' }" [removeLabel]="name" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ChipsHostComponent {
  readonly names = signal(['menjar', 'casa', 'llum']);
  private readonly chips = viewChildren(TrackerRemovableTagChipComponent);
  readonly buttons = removeButtonsOf(this.chips);
}

describe('removeButtonsOf', () => {
  it('gives the button of each tag in order, and follows the tags that go', () => {
    const fixture = TestBed.createComponent(ChipsHostComponent);
    const { names, buttons } = fixture.componentInstance;
    const labels = (): (string | null)[] =>
      buttons().map(({ nativeElement }) => nativeElement.getAttribute('aria-label'));

    fixture.detectChanges();
    expect(labels()).toEqual(['menjar', 'casa', 'llum']);

    names.set(['menjar', 'llum']);
    fixture.detectChanges();
    expect(labels()).toEqual(['menjar', 'llum']);
  });
});
