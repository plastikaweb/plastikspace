import { CurrencyPipe } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { FieldTypeConfig } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';
import { ShippingMethodSelectorProps } from './shipping-method-selector-props';
import { ShippingMethodSelectorTypeComponent } from './shipping-method-selector-type.component';

describe('ShippingMethodSelectorTypeComponent', () => {
  let component: ShippingMethodSelectorTypeComponent;
  let fixture: ComponentFixture<ShippingMethodSelectorTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShippingMethodSelectorTypeComponent, CurrencyPipe],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ShippingMethodSelectorTypeComponent);
    component = fixture.componentInstance;

    // Mock formly field and props
    component.field = {
      formControl: new FormControl(),
      parent: new FormGroup({}),
      props: {
        shippingMethodOptions: [
          {
            type: 'delivery',
            icon: 'local_shipping',
            cost: 5,
          },
          {
            type: 'pickup',
            icon: 'store',
            cost: 0,
          },
        ],
      },
    } as FieldTypeConfig<ShippingMethodSelectorProps>;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all shipping method options', () => {
    const cards = fixture.nativeElement.querySelectorAll('mat-card');

    expect(cards.length).toBe(2);

    const titles = fixture.nativeElement.querySelectorAll('mat-card-title');

    expect(titles[0].textContent).toContain('cart.shipping.method.delivery.title');
    expect(titles[1].textContent).toContain('cart.shipping.method.pickup.title');
  });

  it('should update form control when a card is clicked', () => {
    const cards = fixture.nativeElement.querySelectorAll('mat-card');

    cards[0].click();
    fixture.detectChanges();

    expect(component.formControl.value).toBe('delivery');

    cards[1].click();
    fixture.detectChanges();

    expect(component.formControl.value).toBe('pickup');
  });

  it('should display free label when cost is 0', () => {
    fixture.detectChanges();
    const badges = fixture.nativeElement.querySelectorAll('mat-card-subtitle span');

    expect(badges[1].textContent).toContain('cart.shipping.freeAlways');
  });

  it('should show free from label when cost is greater than 0', () => {
    fixture.detectChanges();
    const badges = fixture.nativeElement.querySelectorAll('mat-card-subtitle span');

    expect(badges[0].textContent).toContain('cart.shipping.freeFrom');
  });

  it('should offer native radios, named by the method and described by its cost', () => {
    const radios: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('mat-radio-button')];
    const textOf = (input: HTMLInputElement, attribute: string) =>
      fixture.nativeElement.querySelector(`#${input.getAttribute(attribute)}`)?.textContent ?? '';
    const input = radios[0].querySelector('input') as HTMLInputElement;

    expect(radios[0].classList).not.toContain('hidden');
    expect(textOf(input, 'aria-labelledby')).toContain('cart.shipping.method.delivery.title');
    expect(textOf(input, 'aria-describedby')).toContain('cart.shipping.freeFrom');
  });

  it('should leave the keyboard to the radios', () => {
    const cards: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('mat-card')];

    expect(cards.some(card => card.hasAttribute('tabindex'))).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
  });

  it('should update the form control from a radio', () => {
    fixture.nativeElement.querySelectorAll('input[type="radio"]')[1].click();

    expect(component.formControl.value).toBe('pickup');
  });

  it('should disable the radios with the control', () => {
    component.formControl.disable();
    fixture.detectChanges();

    const inputs: HTMLInputElement[] = [
      ...fixture.nativeElement.querySelectorAll('input[type="radio"]'),
    ];

    expect(inputs.every(input => input.disabled)).toBe(true);
  });

  it('should not set the value again when the chosen method is clicked', () => {
    const card = fixture.nativeElement.querySelector('mat-card');

    card.click();
    const setValue = vi.spyOn(component.formControl, 'setValue');

    card.click();

    expect(setValue).not.toHaveBeenCalled();
  });

  it('should have no accessibility violations', async () => {
    await fixture.whenStable();
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});
