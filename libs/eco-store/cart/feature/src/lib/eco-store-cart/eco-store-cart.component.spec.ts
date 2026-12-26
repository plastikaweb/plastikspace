import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore as memberStore } from '@plastik/auth/pocketbase/data-access/testing';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore as tenantStore } from '@plastik/eco-store/tenant/testing';
import { axe } from 'vitest-axe';
import { EcoStoreCartComponent } from './eco-store-cart.component';

describe('EcoStoreCartComponent', () => {
  let component: EcoStoreCartComponent;
  let fixture: ComponentFixture<EcoStoreCartComponent>;

  beforeEach(async () => {
    memberStore.hasAddressesError.set(false);
    memberStore.getUserAddresses.mockReset().mockResolvedValue(undefined);
    tenantStore.hasAddressesError.set(false);
    tenantStore.getTenantAddresses.mockReset().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [EcoStoreCartComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: ecoStoreTenantStore, useValue: tenantStore },
        { provide: pocketBaseUserProfileStore, useValue: memberStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreCartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });

  const retryButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('plastik-shared-retry-alert button');

  it('should say nothing about the addresses while they have not failed', () => {
    expect(retryButton()).toBeNull();
  });

  it('should ask again only for the addresses of the member when only those failed', () => {
    memberStore.hasAddressesError.set(true);
    fixture.detectChanges();
    retryButton()?.click();

    expect(memberStore.getUserAddresses).toHaveBeenCalledTimes(1);
    expect(tenantStore.getTenantAddresses).not.toHaveBeenCalled();
  });

  it('should ask again only for the addresses of the cooperative when only those failed', () => {
    tenantStore.hasAddressesError.set(true);
    fixture.detectChanges();
    retryButton()?.click();

    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(1);
    expect(memberStore.getUserAddresses).not.toHaveBeenCalled();
  });
});
