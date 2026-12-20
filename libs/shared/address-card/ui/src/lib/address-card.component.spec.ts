import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddressCardComponent } from './address-card.component';
import { UserContact } from '@plastik/core/entities';
import { provideTranslateService } from '@ngx-translate/core';
import { describe, expect, it, beforeEach, vi } from 'vitest';

describe('AddressCardComponent', () => {
  let component: AddressCardComponent;
  let fixture: ComponentFixture<AddressCardComponent>;

  const mockAddress: UserContact = {
    id: '1',
    name: 'Home',
    address: 'Main Street 123',
    zip: '08001',
    city: 'Barcelona',
    phone: '123456789',
    default: true,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddressCardComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddressCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('address', mockAddress);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectionChange event when clicked', () => {
    const emitSpy = vi.spyOn(component.selectionChange, 'emit');
    const cardElement = fixture.nativeElement.querySelector('.address-card');

    cardElement.click();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should apply selected class when selected is true', () => {
    fixture.componentRef.setInput('selected', true);
    fixture.detectChanges();
    const cardElement = fixture.nativeElement.querySelector('.address-card');

    expect(cardElement.classList.contains('selected')).toBe(true);
  });

  it('should apply opacity-50 class when disabled is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cardElement = fixture.nativeElement.querySelector('.address-card');

    expect(cardElement.classList.contains('opacity-50')).toBe(true);
  });

  it('should leave the keyboard to the projected control', () => {
    const cardElement = fixture.nativeElement.querySelector('.address-card');

    expect(cardElement.hasAttribute('tabindex')).toBe(false);
    expect(cardElement.hasAttribute('aria-label')).toBe(false);
  });

  it.each([
    ['disabled', true],
    ['interactive', false],
  ])('should not emit on a click when %s is %s', (input, value) => {
    fixture.componentRef.setInput(input, value);
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.selectionChange, 'emit');

    fixture.nativeElement.querySelector('.address-card').click();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should say in words that the address is the default one', () => {
    const hidden = fixture.nativeElement.querySelector('.sr-only');

    expect(hidden.textContent).toContain('profile.addresses.form.default.label');
  });

  it('should put detailsId on the element that describes the address', () => {
    fixture.componentRef.setInput('detailsId', 'details-1');
    fixture.detectChanges();

    const text = fixture.nativeElement.querySelector('#details-1').textContent;

    expect(text).toContain('Main Street 123');
    expect(text).toContain('123456789');
    expect(text).toContain('profile.addresses.form.default.label');
  });
});
