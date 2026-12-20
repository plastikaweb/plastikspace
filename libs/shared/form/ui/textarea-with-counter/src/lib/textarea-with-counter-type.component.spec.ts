import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { FormlyModule } from '@ngx-formly/core';

import { TextareaWithCounterTypeComponent } from './textarea-with-counter-type.component';

describe('TextareaWithCounterTypeComponent', () => {
  let component: TextareaWithCounterTypeComponent;
  let fixture: ComponentFixture<TextareaWithCounterTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
      imports: [
        ReactiveFormsModule,
        MatInputModule,
        FormlyModule.forRoot({
          types: [
            {
              name: 'textarea-with-counter',
              component: TextareaWithCounterTypeComponent,
            },
          ],
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextareaWithCounterTypeComponent);
    component = fixture.componentInstance;
    const fieldConfig = {
      key: 'textarea',
      type: 'textarea-with-counter',
      formControl: new FormControl(),
      props: {
        label: 'Textarea',
        placeholder: 'Enter text',
        required: true,
        maxLength: 100,
      },
    };

    component.field = fieldConfig;
    fixture.detectChanges();
  });

  test('should create', () => {
    expect(component).toBeTruthy();
  });

  test('should expose aria-live="polite" on the character counter hint', () => {
    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.getAttribute('aria-live')).toBe('polite');
  });

  test('should carry the warning variant, shown as text, when the count reaches 90% of maxLength', () => {
    component.formControl.setValue('a'.repeat(90));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.getAttribute('data-status')).toBe('warning');
    expect(hint.classList.contains('text-status-ink')).toBe(true);
  });

  test('should carry the warning variant up to one character under maxLength', () => {
    component.formControl.setValue('a'.repeat(99));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.getAttribute('data-status')).toBe('warning');
  });

  test('should carry the error variant, shown as text, when the count reaches maxLength', () => {
    const maxLength = 100;

    component.formControl.setValue('a'.repeat(maxLength));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.getAttribute('data-status')).toBe('error');
    expect(hint.classList.contains('text-status-ink')).toBe(true);
  });

  test('should carry no variant and keep the color of a hint below 90% of maxLength', () => {
    component.formControl.setValue('a'.repeat(89));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.hasAttribute('data-status')).toBe(false);
    expect(hint.classList.contains('text-status-ink')).toBe(false);
  });

  test('should carry no variant in a field with no limit, whatever its length', () => {
    component.field = { ...component.field, props: { ...component.props, maxLength: undefined } };
    component.formControl.setValue('a'.repeat(500));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.hasAttribute('data-status')).toBe(false);
    expect(hint.classList.contains('text-status-ink')).toBe(false);
  });

  test('should name no color class of a state on the counter', () => {
    component.formControl.setValue('a'.repeat(100));
    fixture.detectChanges();

    const hint = fixture.nativeElement.querySelector('mat-hint');

    expect(hint.className).not.toMatch(/text-(warning|error)\b/);
  });

  describe('the rows it shows', () => {
    const autosizeOf = (
      rendered: ComponentFixture<TextareaWithCounterTypeComponent>
    ): CdkTextareaAutosize =>
      rendered.debugElement
        .query(By.directive(CdkTextareaAutosize))
        .injector.get(CdkTextareaAutosize);

    test('should start at one row when the field asks for none', () => {
      expect(autosizeOf(fixture).minRows).toBe(1);
    });

    test('should start at the rows of `minRows` and stop growing at `maxRows`', () => {
      const sized = TestBed.createComponent(TextareaWithCounterTypeComponent);

      sized.componentInstance.field = {
        ...component.field,
        props: { ...component.props, minRows: 4, maxRows: 12 },
      };
      sized.detectChanges();

      expect(autosizeOf(sized).minRows).toBe(4);
      expect(autosizeOf(sized).maxRows).toBe(12);
    });
  });
});
