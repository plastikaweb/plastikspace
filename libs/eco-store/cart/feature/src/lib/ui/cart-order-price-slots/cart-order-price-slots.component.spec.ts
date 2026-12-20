import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';
import { CartOrderPriceSlotsComponent } from './cart-order-price-slots.component';

describe('CartOrderPriceSlotsComponent', () => {
  let component: CartOrderPriceSlotsComponent;
  let fixture: ComponentFixture<CartOrderPriceSlotsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [CartOrderPriceSlotsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CartOrderPriceSlotsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('tiers', []);
    fixture.componentRef.setInput('cartTotal', 0);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should carry the info variant while shipping is not free, and success once it is', () => {
    const strip = (): HTMLElement =>
      fixture.nativeElement.querySelector('.cart-order-price-slots__shipping');

    fixture.componentRef.setInput('tiers', [
      { min: 0, cost: 3 },
      { min: 30, cost: 0 },
    ]);
    fixture.componentRef.setInput('cartTotal', 10);
    fixture.detectChanges();

    expect(strip().getAttribute('data-status')).toBe('info');

    fixture.componentRef.setInput('cartTotal', 30);
    fixture.detectChanges();

    expect(strip().getAttribute('data-status')).toBe('success');
    // The pair of the variant is what colors the strip, in both states.
    expect(strip().classList).toContain('bg-status-bg');
    expect(strip().classList).toContain('text-status-fg');
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});
