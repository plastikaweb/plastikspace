import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { By } from '@angular/platform-browser';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { TextFormlyModule } from '@plastik/shared/form/text';
import { provideEcoStoreCartFormly } from './eco-store-cart-formly.providers';

@Component({
  imports: [ReactiveFormsModule, FormlyModule, TextFormlyModule],
  template: `
    <form [formGroup]="form"><formly-form [form]="form" [fields]="fields()" [model]="{}" /></form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly form = new FormGroup({});
  readonly fields = signal<FormlyFieldConfig[]>([
    {
      key: 'day',
      type: 'select',
      props: { label: 'day', options: [], addonRight: { icon: 'calendar_month', type: 'icon' } },
    },
    { type: 'text', props: { text: 'Ring the bell' } },
  ]);
}

describe('provideEcoStoreCartFormly', () => {
  let fixture: ComponentFixture<HostComponent>;
  let element: HTMLElement;

  // Only the providers of the cart route: what another route registers must not be needed here.
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideTranslateService(), provideEcoStoreCartFormly()],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should draw the icon of a select with addonRight', () => {
    expect(element.querySelector('mat-form-field mat-icon')?.textContent?.trim()).toBe(
      'calendar_month'
    );
  });

  it('should give the panel of a select the width of its field', () => {
    const select = fixture.debugElement.query(By.directive(MatSelect));

    expect((select.componentInstance as MatSelect).panelWidth).toBe('auto');
  });

  it('should render a type registered by a module the component imports', () => {
    expect(element.textContent).toContain('Ring the bell');
  });
});
