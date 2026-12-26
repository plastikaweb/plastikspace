import { TestBed } from '@angular/core/testing';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore as memberStore } from '@plastik/auth/pocketbase/data-access/testing';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore as tenantStore } from '@plastik/eco-store/tenant/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CartAddressesService } from './cart-addresses.service';

type Outcome = 'on their way' | 'loaded' | 'failed';

/**
 * Puts the addresses of a store in a state.
 * @param {typeof memberStore | typeof tenantStore} store The store.
 * @param {Outcome} outcome How its request ended, if it did.
 */
function setAddresses(store: typeof memberStore | typeof tenantStore, outcome: Outcome): void {
  store.addressesLoaded.set(outcome === 'loaded');
  store.hasAddressesError.set(outcome === 'failed');
}

describe('CartAddressesService', () => {
  let service: CartAddressesService;

  beforeEach(() => {
    memberStore.isLoading.set(false);
    memberStore.getUserAddresses.mockReset().mockResolvedValue(undefined);
    tenantStore.getTenantAddresses.mockReset().mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        { provide: pocketBaseUserProfileStore, useValue: memberStore },
        { provide: ecoStoreTenantStore, useValue: tenantStore },
      ],
    });
    service = TestBed.inject(CartAddressesService);
  });

  it.each<[Outcome, Outcome, object]>([
    ['loaded', 'loaded', { settled: true, failed: false, ready: true, pending: false }],
    ['failed', 'loaded', { settled: true, failed: true, ready: false, pending: false }],
    ['loaded', 'failed', { settled: true, failed: true, ready: false, pending: false }],
    ['failed', 'failed', { settled: true, failed: true, ready: false, pending: false }],
    ['on their way', 'loaded', { settled: false, failed: false, ready: false, pending: true }],
    ['loaded', 'on their way', { settled: false, failed: false, ready: false, pending: true }],
  ])('those of the member %s, those of the cooperative %s', (own, shared, expected) => {
    setAddresses(memberStore, own);
    memberStore.isLoading.set(own === 'on their way');
    setAddresses(tenantStore, shared);

    expect({
      settled: service.areSettled(),
      failed: service.hasFailed(),
      ready: service.areReady(),
      pending: service.arePending(),
    }).toEqual(expected);
  });

  it('are ready when nobody has asked for those of the member', () => {
    setAddresses(memberStore, 'on their way');
    setAddresses(tenantStore, 'loaded');

    expect(service.areReady()).toBe(true);
  });

  it('load asks for both', () => {
    service.load();

    expect(memberStore.getUserAddresses).toHaveBeenCalledTimes(1);
    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(1);
  });

  it('whenTenantSettled asks for those of the cooperative when nobody has', async () => {
    setAddresses(tenantStore, 'on their way');
    TestBed.tick();
    await service.whenTenantSettled();

    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(1);
  });

  it.each<Outcome>(['loaded', 'failed'])(
    'whenTenantSettled asks for nothing when those of the cooperative %s',
    async outcome => {
      setAddresses(tenantStore, outcome);
      TestBed.tick();
      await service.whenTenantSettled();

      expect(tenantStore.getTenantAddresses).not.toHaveBeenCalled();
    }
  );

  it('whenTenantSettled joins the request on its way, and asks again once it has ended', async () => {
    let endRequest = (): void => undefined;
    const settled = vi.fn();

    setAddresses(tenantStore, 'on their way');
    tenantStore.getTenantAddresses.mockImplementationOnce(
      () => new Promise<void>(resolve => (endRequest = resolve))
    );
    TestBed.tick();
    service.load();
    const waiting = service.whenTenantSettled().then(settled);

    await new Promise(resolve => setTimeout(resolve));
    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(1);
    expect(settled).not.toHaveBeenCalled();

    endRequest();
    await waiting;
    service.load();
    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(2);
  });

  it('whenTenantSettled waits for a retry that is on its way', async () => {
    let endRequest = (): void => undefined;
    const settled = vi.fn();

    setAddresses(memberStore, 'loaded');
    setAddresses(tenantStore, 'failed');
    tenantStore.getTenantAddresses.mockImplementationOnce(() => {
      // As the store does: a new request clears the error of the last one.
      setAddresses(tenantStore, 'on their way');

      return new Promise<void>(resolve => (endRequest = resolve));
    });
    TestBed.tick();
    const retry = service.retryFailed();
    const waiting = service.whenTenantSettled().then(settled);

    await new Promise(resolve => setTimeout(resolve));
    expect(settled).not.toHaveBeenCalled();

    endRequest();
    await Promise.all([retry, waiting]);
    expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(1);
  });

  it.each<[Outcome, Outcome, number, number]>([
    ['failed', 'loaded', 1, 0],
    ['loaded', 'failed', 0, 1],
    ['failed', 'failed', 1, 1],
    ['loaded', 'loaded', 0, 0],
  ])(
    'retryFailed, those of the member %s and those of the cooperative %s, asks %i and %i times',
    async (own, shared, memberCalls, tenantCalls) => {
      setAddresses(memberStore, own);
      setAddresses(tenantStore, shared);
      await service.retryFailed();

      expect(memberStore.getUserAddresses).toHaveBeenCalledTimes(memberCalls);
      expect(tenantStore.getTenantAddresses).toHaveBeenCalledTimes(tenantCalls);
    }
  );
});
