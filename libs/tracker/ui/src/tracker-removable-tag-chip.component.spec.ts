import { ComponentFixture, TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';

import { TrackerRemovableTagChipComponent } from './tracker-removable-tag-chip.component';

describe('TrackerRemovableTagChipComponent', () => {
  let fixture: ComponentFixture<TrackerRemovableTagChipComponent>;
  let button: HTMLButtonElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(TrackerRemovableTagChipComponent);
    fixture.componentRef.setInput('tag', { name: 'aigua', color: 'cel', icon: 'water_drop' });
    fixture.componentRef.setInput('removeLabel', 'Remove aigua');
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  it('shows the tag with a button at its end, named by its label', () => {
    const chip: HTMLElement = fixture.nativeElement.querySelector('tracker-tag-chip');

    expect(chip.getAttribute('data-tag')).toBe('cel');
    expect(chip.querySelector('span')?.textContent).toBe('aigua');
    expect(chip.lastElementChild).toBe(button);
    expect(button.getAttribute('aria-label')).toBe('Remove aigua');
    expect(button.type).toBe('button');
  });

  it('hands over the press on its button, in time to stop it', () => {
    const outside = vi.fn();

    fixture.componentInstance.removed.subscribe(event => event.stopPropagation());
    fixture.nativeElement.addEventListener('click', outside);
    button.click();

    expect(outside).not.toHaveBeenCalled();
  });

  it('says nothing when the press is on the tag', () => {
    const removed = vi.fn();

    fixture.componentInstance.removed.subscribe(removed);
    fixture.nativeElement.querySelector('span').click();
    expect(removed).not.toHaveBeenCalled();

    button.click();
    expect(removed).toHaveBeenCalledOnce();
  });

  it('gives its button, for who moves the focus', () => {
    expect(fixture.componentInstance.removeButton().nativeElement).toBe(button);
  });

  it('has no accessibility violations', async () => {
    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
