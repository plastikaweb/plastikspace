import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { AlertType } from '@plastik/core/entities';
import { axe } from 'vitest-axe';
import { SharedAlertUiComponent } from './shared-alert-ui.component';

describe('SharedAlertUiComponent', () => {
  let fixture: ComponentFixture<SharedAlertUiComponent>;

  /**
   * Creates the component fixture with the given alert type and closable flag.
   * @param {AlertType} type - The semantic alert type.
   * @param {boolean} closable - Whether the close button should be rendered.
   * @returns {ComponentFixture<SharedAlertUiComponent>} The component fixture.
   */
  function createComponent(type: AlertType, closable = false) {
    fixture = TestBed.createComponent(SharedAlertUiComponent);
    fixture.componentRef.setInput('type', type);
    fixture.componentRef.setInput('closable', closable);
    fixture.detectChanges();

    return fixture;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedAlertUiComponent],
      providers: [provideTranslateService()],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent('info');
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should carry each type as the variant of the status binding', () => {
    const types: AlertType[] = ['info', 'warning', 'success', 'error'];

    for (const type of types) {
      createComponent(type);
      const el: HTMLElement = fixture.nativeElement;

      expect(el.getAttribute('data-status')).toBe(type);
      // The variant is the only thing that changes with the type: no class names it.
      expect(el.className).not.toContain(type);
    }
  });

  it('should mark a closable alert, and only that one', () => {
    createComponent('info', true);
    expect(fixture.nativeElement.classList).toContain('closable');

    createComponent('info', false);
    expect(fixture.nativeElement.classList).not.toContain('closable');
  });

  it('should render the correct icon for each type', () => {
    const icons: [AlertType, string][] = [
      ['info', 'info'],
      ['warning', 'warning'],
      ['success', 'check_circle'],
      ['error', 'error'],
    ];

    for (const [type, icon] of icons) {
      createComponent(type);
      const matIcon = fixture.debugElement.query(By.css('mat-icon.plastik-alert__icon'));

      expect(matIcon.nativeElement.textContent.trim()).toBe(icon);
    }
  });

  it('should not render the close button when closable is false', () => {
    createComponent('info', false);
    const closeBtn = fixture.debugElement.query(By.css('button[matIconButton]'));

    expect(closeBtn).toBeNull();
  });

  it('should render the close button when closable is true', () => {
    createComponent('info', true);
    const closeBtn = fixture.debugElement.query(By.css('button[matIconButton]'));

    expect(closeBtn).not.toBeNull();
  });

  it('should mirror the close button aria-label in its matTooltip', () => {
    createComponent('info', true);
    const closeBtn = fixture.debugElement.query(By.css('button[matIconButton]'));
    const tooltip = closeBtn.injector.get(MatTooltip);
    const ariaLabel = closeBtn.nativeElement.getAttribute('aria-label');

    expect(ariaLabel).toBe('common.close');
    expect(tooltip.message).toBe(ariaLabel);
  });

  it('should emit closed event when close button is clicked', () => {
    createComponent('info', true);
    const closedSpy = vi.spyOn(fixture.componentInstance.closed, 'emit');
    const closeBtn = fixture.debugElement.query(By.css('button[matIconButton]'));

    closeBtn.nativeElement.click();
    expect(closedSpy).toHaveBeenCalledOnce();
  });

  it.each<[AlertType, string]>([
    ['error', 'alert'],
    ['warning', 'status'],
    ['info', 'status'],
    ['success', 'status'],
  ])('should be announced, when its type is %s, as %s', (type, role) => {
    createComponent(type);
    const el: HTMLElement = fixture.nativeElement;

    expect(el.getAttribute('role')).toBe(role);
    // It would contradict the urgency that the role already has.
    expect(el.hasAttribute('aria-live')).toBe(false);
  });

  it('should pass accessibility check for the info type', async () => {
    createComponent('info');
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});
