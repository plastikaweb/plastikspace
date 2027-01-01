import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTooltip } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { FormlyModule } from '@ngx-formly/core';

import { InputPasswordWithVisibilityTypeComponent } from './input-password-with-visibility-type.component';
import { provideTranslateService } from '@ngx-translate/core';

describe('InputPasswordWithVisibilityTypeComponent', () => {
  let component: InputPasswordWithVisibilityTypeComponent;
  let fixture: ComponentFixture<InputPasswordWithVisibilityTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        FormlyModule.forRoot({
          types: [
            {
              name: 'password-with-visibility',
              component: InputPasswordWithVisibilityTypeComponent,
            },
          ],
        }),
      ],
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(InputPasswordWithVisibilityTypeComponent);
    component = fixture.componentInstance;
    const fieldConfig = {
      key: 'password',
      type: 'password-with-visibility',
      formControl: new FormControl(),
      props: {
        type: 'password',
        label: 'Contrasenya',
        placeholder: 'Contrasenya',
        required: true,
        minLength: 8,
        maxLength: 25,
      },
    };

    component.field = fieldConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle password visibility when hidePassword is called', () => {
    const initialVisibility = component.hiddenPass();
    const event = new Event('click');

    component.hidePassword(event);

    expect(component.hiddenPass()).toBe(!initialVisibility);
  });

  it('should say in the name of the button, and in nothing else, what a press does', async () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    await fixture.whenStable();

    expect(button.getAttribute('aria-label')).toBe('common.form.showPassword: Contrasenya');

    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-label')).toBe('common.form.hidePassword: Contrasenya');
    // A pressed state would contradict it: «Hide password, pressed».
    expect(button.hasAttribute('aria-pressed')).toBe(false);
    // Material describes the button with its tooltip when the two texts differ.
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should show the name of the button as its tooltip', () => {
    const button = fixture.debugElement.query(By.directive(MatTooltip));

    expect(button.injector.get(MatTooltip).message).toBe(
      button.nativeElement.getAttribute('aria-label')
    );
  });

  it('should leave the naming of the input to the form field when props.label is set', () => {
    // The Material wrapper draws `props.label`; a second label here would be read twice.
    expect(fixture.nativeElement.querySelector('label')).toBeNull();
  });

  it('should name the input itself when the field has no visible label', () => {
    const unlabelled = TestBed.createComponent(InputPasswordWithVisibilityTypeComponent);

    unlabelled.componentInstance.field = {
      key: 'password',
      type: 'password-with-visibility',
      formControl: new FormControl(),
      props: { type: 'password' },
    };
    unlabelled.detectChanges();

    const input: HTMLInputElement = unlabelled.nativeElement.querySelector('input');
    const label: HTMLLabelElement = unlabelled.nativeElement.querySelector('label');

    expect(label.textContent).toContain('common.form.password');
    expect(label.htmlFor).toBe(input.id);
    expect(unlabelled.nativeElement.querySelector('button').getAttribute('aria-label')).toBe(
      'common.form.showPassword'
    );
  });

  it('should carry the name of the field only when the field has one', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    expect(input.hasAttribute('name')).toBe(false);

    const named = TestBed.createComponent(InputPasswordWithVisibilityTypeComponent);

    named.componentInstance.field = {
      key: 'password',
      name: 'password',
      type: 'password-with-visibility',
      formControl: new FormControl(),
      props: { type: 'password', label: 'Contrasenya' },
    };
    named.detectChanges();

    expect(named.nativeElement.querySelector('input').getAttribute('name')).toBe('password');
  });

  it('should keep the visibility toggle in the keyboard tab order (A11Y-006, WCAG 2.1.1)', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    // No `tabindex="-1"`: the native button stays reachable by keyboard.
    expect(button.getAttribute('tabindex')).toBeNull();
    expect(button.tabIndex).toBe(0);
  });

  it('should select the input content on focus when props.selectOnFocus is set', () => {
    component.field.props = { ...component.field.props, selectOnFocus: true };
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const selectSpy = vi.spyOn(input, 'select');

    input.dispatchEvent(new FocusEvent('focus'));

    expect(selectSpy).toHaveBeenCalled();
  });

  it('should NOT select the input content on focus by default', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const selectSpy = vi.spyOn(input, 'select');

    input.dispatchEvent(new FocusEvent('focus'));

    expect(selectSpy).not.toHaveBeenCalled();
  });
});
