import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FieldTypeConfig } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';
import { AddressSelectorProps } from './address-selector-props';
import { AddressSelectorTypeComponent } from './address-selector-type.component';

describe('AddressSelectorTypeComponent', () => {
  let component: AddressSelectorTypeComponent;
  let fixture: ComponentFixture<AddressSelectorTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddressSelectorTypeComponent, ReactiveFormsModule],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddressSelectorTypeComponent);
    component = fixture.componentInstance;

    // Mock formly field and props
    component.field = {
      formControl: new FormControl(),
      parent: new FormGroup({}),
      props: {
        addresses: [
          {
            id: '1',
            name: 'Home',
            fullName: 'John Doe',
            address: '123 Main St',
            city: 'City',
            zip: '12345',
            country: 'Country',
            phone: '123456789',
            default: true,
          },
        ],
        editable: true,
      },
    } as unknown as FieldTypeConfig<AddressSelectorProps>;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render address cards', () => {
    const cards = fixture.nativeElement.querySelectorAll('mat-card');

    expect(cards.length).toBe(1);

    const title = fixture.nativeElement.querySelector('h3');

    expect(title.textContent).toContain('Home');
  });

  it('should update form control when a card is clicked', () => {
    const card = fixture.nativeElement.querySelector('mat-card');

    card.click();
    fixture.detectChanges();

    expect(component.formControl.value).toEqual(component.props.addresses[0]);
  });

  it('should call onEdit when edit button is clicked', () => {
    const onEditSpy = vi.fn();

    component.field = {
      ...component.field,
      props: {
        ...component.field.props,
        editable: true,
        onEdit: onEditSpy,
      },
    };
    fixture.detectChanges();

    const editButton = fixture.nativeElement.querySelector('button');

    expect(editButton).toBeTruthy();
    expect(editButton.textContent).toContain('cart.shipping.address.edit');

    editButton.click();
    expect(onEditSpy).toHaveBeenCalledWith(component.props.addresses[0]);
  });

  it('should name the edit button after its address', () => {
    const editButton = fixture.nativeElement.querySelector('button');

    expect(editButton.getAttribute('aria-label')).toBe('cart.shipping.address.edit: Home');
  });

  it('should offer a native radio, named and described by its address', () => {
    const radio: HTMLElement = fixture.nativeElement.querySelector('mat-radio-button');
    const input = radio.querySelector('input') as HTMLInputElement;
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    const details = fixture.nativeElement.querySelector(`#${describedBy}`);

    expect(radio.classList).not.toContain('hidden');
    expect(input.getAttribute('aria-label')).toBe('Home');
    expect(details?.textContent).toContain('123 Main St');
    expect(details?.textContent).toContain('123456789');
  });

  it('should update the form control from the radio', () => {
    fixture.nativeElement.querySelector('input[type="radio"]').click();

    expect(component.formControl.value).toEqual(component.props.addresses[0]);
  });

  it('should disable the radio with the control', () => {
    component.formControl.disable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input[type="radio"]').disabled).toBe(true);
  });

  it('should not select the address on Enter over the edit button', () => {
    const editButton = fixture.nativeElement.querySelector('button');

    editButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(component.formControl.value).toBeNull();
  });

  it('should have no accessibility violations', async () => {
    await fixture.whenStable();
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});
