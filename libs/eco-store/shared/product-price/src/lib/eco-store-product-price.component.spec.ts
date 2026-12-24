import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import { provideTranslateService } from '@ngx-translate/core';
import { EcoStoreProductPriceComponent } from './eco-store-product-price.component';

describe('EcoStoreProductPriceComponent', () => {
  let component: EcoStoreProductPriceComponent;
  let fixture: ComponentFixture<EcoStoreProductPriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreProductPriceComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreProductPriceComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('price', 10.5);
    fixture.componentRef.setInput('unitType', 'unit');
    fixture.componentRef.setInput('unitBase', 'unit');
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the integer, decimal and symbol of the price', () => {
    const text = (selector: string) => fixture.nativeElement.querySelector(selector).textContent;

    expect(text('.price-integer')).toBe('10');
    expect(text('.price-decimal')).toBe('50');
    expect(text('.price-symbol')).toBe('€');

    fixture.componentRef.setInput('price', 0);
    fixture.detectChanges();

    expect(text('.price-integer')).toBe('0');
    expect(text('.price-decimal')).toBe('00');
  });

  it('should not build a number formatter when the price or the size change', () => {
    const NumberFormat = Intl.NumberFormat;
    const formatter = vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (
      locales,
      options
    ) {
      return new NumberFormat(locales, options);
    } as typeof Intl.NumberFormat);

    fixture.componentRef.setInput('price', 3.2);
    fixture.detectChanges();
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.price-decimal').textContent).toBe('20');
    expect(formatter).not.toHaveBeenCalled();
  });

  it('should apply the correct classes based on size', () => {
    fixture.componentRef.setInput('size', 'detail');
    fixture.detectChanges();
    expect(component['containerClass']()).toBe('flex w-full');

    fixture.componentRef.setInput('size', 'md');
    fixture.detectChanges();
    expect(component['containerClass']()).toBe('flex space-y-1');
  });
});
