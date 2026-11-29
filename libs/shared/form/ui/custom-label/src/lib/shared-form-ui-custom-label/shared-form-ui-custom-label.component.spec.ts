import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SharedFormUiCustomLabelComponent } from './shared-form-ui-custom-label.component';

describe('SharedFormUiCustomLabelComponent', () => {
  let component: SharedFormUiCustomLabelComponent;
  let fixture: ComponentFixture<SharedFormUiCustomLabelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedFormUiCustomLabelComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedFormUiCustomLabelComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should carry the neutral variant while it checks nothing', () => {
    expect(fixture.nativeElement.getAttribute('data-status')).toBe('neutral');
  });

  it.each([
    [{ checkValidation: true, isValid: 'valid' }, 'success'],
    [{ checkValidation: true, isValid: 'error' }, 'error'],
    [{ checkValidation: true, isValid: 'untouched' }, 'neutral'],
    [{ checkValidation: true }, 'neutral'],
    [{ checkValidation: true, isValid: 'pending' }, 'neutral'],
    [{ checkValidation: false, isValid: 'error' }, 'neutral'],
  ] as const)('should show %o as the status variant %s', async (props, status) => {
    fixture.componentRef.setInput('field', { props: { label: 'label', key: 'key', ...props } });
    await fixture.whenStable();

    expect(fixture.nativeElement.getAttribute('data-status')).toBe(status);
    // The variant is all that says the state: no class of the label names one.
    expect(fixture.nativeElement.innerHTML).not.toMatch(/(valid|error|pending)-message/);
  });
});
