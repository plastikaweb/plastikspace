import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SHARED_CHIP_TYPES } from '@plastik/shared/entities';
import { axe } from 'vitest-axe';
import { SharedChipComponent } from './shared-chip.component';

describe('SharedChipComponent', () => {
  let component: SharedChipComponent;
  let fixture: ComponentFixture<SharedChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedChipComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedChipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });

  it('should display the label', () => {
    fixture.componentRef.setInput('label', 'Test Label');
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('span');

    expect(element.textContent).toContain('Test Label');
  });

  it('should carry the neutral variant when no type is given', () => {
    expect(fixture.nativeElement.getAttribute('data-status')).toBe('neutral');
  });

  it('should carry the neutral variant when a caller passes no type at run time', () => {
    // What a lookup in a map of states gives for a state the map does not list.
    fixture.componentRef.setInput('type', undefined);
    fixture.detectChanges();

    expect(fixture.nativeElement.getAttribute('data-status')).toBe('neutral');
  });

  it.each(SHARED_CHIP_TYPES)(
    'should carry the %s type as the variant of the status binding',
    type => {
      fixture.componentRef.setInput('type', type);
      fixture.detectChanges();

      expect(fixture.nativeElement.getAttribute('data-status')).toBe(type);
    }
  );

  it('should paint every type with the bound pair, and choose no color of its own', () => {
    const classNames = SHARED_CHIP_TYPES.map(type => {
      fixture.componentRef.setInput('type', type);
      fixture.detectChanges();

      return (fixture.nativeElement.querySelector('span') as HTMLElement).className;
    });

    // One class list for the eight types: nothing in it depends on the type.
    expect(new Set(classNames).size).toBe(1);
    expect(classNames[0]).toContain('bg-status-bg');
    expect(classNames[0]).toContain('text-status-fg');
    expect(classNames[0]).toContain('border-status-edge');
    // No palette step, no Material role and no `dark:` variant: the binding owns the colors.
    expect(classNames[0]).not.toMatch(/-\d{2,3}\b|-sys-|dark:/);
  });

  it('should display an icon when provided', () => {
    fixture.componentRef.setInput('icon', 'check');
    fixture.detectChanges();
    const iconElement = fixture.nativeElement.querySelector('mat-icon');

    expect(iconElement).toBeTruthy();
  });
});
