import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuTrigger } from '@angular/material/menu';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  provideTranslateCompiler,
  provideTranslateService,
  TranslateService,
} from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { mockPocketBase } from '@plastik/core/api-pocketbase/testing';
import { PocketBaseUser } from '@plastik/core/entities';
import { provideEnvironmentPocketBaseTranslationMock } from '@plastik/core/environments/testing';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { mockEcoStoreCartStore } from '@plastik/eco-store/cart/data-access/testing';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore } from '@plastik/eco-store/tenant/testing';
import { LanguageSwitcherService } from '@plastik/shared/translation';
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { axe } from 'vitest-axe';
import { EcoMobileNavComponent } from './mobile-nav.component';

const providers = [
  provideRouter([]),
  provideTranslateService(),
  ...provideEnvironmentPocketBaseTranslationMock(),
  {
    provide: LanguageSwitcherService,
    useValue: {
      init: vi.fn().mockReturnValue('en'),
      save: vi.fn(),
      currentLanguage: signal('en'),
    },
  },
  {
    provide: POCKETBASE_INSTANCE,
    useValue: mockPocketBase,
  },
  {
    provide: ecoStoreTenantStore,
    useValue: mockEcoStoreTenantStore,
  },
  {
    provide: ecoStoreCartStore,
    useValue: mockEcoStoreCartStore,
  },
];

describe('EcoMobileNavComponent', () => {
  let component: EcoMobileNavComponent;
  let fixture: ComponentFixture<EcoMobileNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoMobileNavComponent],
      providers: [
        ...providers,
        {
          provide: pocketBaseUserProfileStore,
          useValue: mockPocketBaseUserProfileStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoMobileNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have aria-hidden="true" on mat-icons', () => {
    const matIcons: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('mat-icon');

    expect(matIcons.length).toBeGreaterThan(0);
    matIcons.forEach(icon => {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });

  it('should name the navigation', () => {
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');

    expect(nav.getAttribute('aria-label')).toBe('common.a11y.mobileNavigation');
  });

  // RouterLink also matches the host of an item, and gives it a tabindex, when this component imports it.
  it('should leave the focus to the link inside each item', () => {
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelectorAll('eco-mobile-nav-item > a[href]').length).toBe(5);
    expect(root.querySelectorAll('eco-mobile-nav-item[tabindex]').length).toBe(0);
  });

  describe('cart with products', () => {
    const itemsCount = signal(3);

    /**
     * What a screen reader takes as the name of the cart link: its text, without the hidden parts.
     * @returns {string} The text with its white space collapsed.
     */
    function getCartLinkName(): string {
      const link: HTMLElement = fixture.nativeElement.querySelector('a[href="/cistella"]');
      const copy = link.cloneNode(true) as HTMLElement;

      copy.querySelectorAll('[aria-hidden="true"]').forEach(hidden => hidden.remove());

      expect(link.hasAttribute('aria-label')).toBe(false);

      return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
    }

    beforeEach(() => {
      itemsCount.set(3);
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [EcoMobileNavComponent],
        providers: [
          ...providers,
          provideTranslateService({
            compiler: provideTranslateCompiler(TranslateFormatJsCompiler),
          }),
          { provide: pocketBaseUserProfileStore, useValue: mockPocketBaseUserProfileStore },
          {
            provide: ecoStoreCartStore,
            useValue: { ...mockEcoStoreCartStore, itemsCount, isEmpty: signal(false) },
          },
        ],
      });
      const translate = TestBed.inject(TranslateService);

      translate.setTranslation('ca', {
        common: {
          a11y: { productsCount: '{count, plural, one {# producte} other {# productes}}' },
        },
        store: { menu: { cart: 'Cistella' } },
      });
      translate.use('ca');
      fixture = TestBed.createComponent(EcoMobileNavComponent);
      fixture.detectChanges();
    });

    it('should say how many products the cart has', () => {
      expect(getCartLinkName()).toBe('3 productes Cistella');

      itemsCount.set(1);
      fixture.detectChanges();

      expect(getCartLinkName()).toBe('1 producte Cistella');
    });

    it('should have no accessibility violations', async () => {
      const results = await axe(fixture.nativeElement);

      expect(results).toHaveNoViolations();
    });
  });

  describe('account menu of a signed-in member', () => {
    let trigger: HTMLButtonElement;

    beforeEach(() => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [EcoMobileNavComponent],
        providers: [
          ...providers,
          {
            provide: pocketBaseUserProfileStore,
            useValue: {
              ...mockPocketBaseUserProfileStore,
              isAuthenticated: signal(true),
              user: signal({ name: 'Anna Puig', role: 'MEMBER' } as PocketBaseUser),
              userFirstName: signal('Anna'),
              userInitials: signal('AP'),
            },
          },
        ],
      });
      fixture = TestBed.createComponent(EcoMobileNavComponent);
      fixture.detectChanges();
      trigger = fixture.nativeElement.querySelector('[aria-haspopup="menu"]');
    });

    // A native button is what makes the browser focus it and turn Enter and Space into a click.
    it('should open the menu from a button', () => {
      expect(trigger.tagName).toBe('BUTTON');
      expect(trigger.type).toBe('button');
      expect(trigger.textContent).toContain('Anna');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');

      trigger.click();
      fixture.detectChanges();

      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(document.querySelector('[role="menu"]')?.textContent).toContain('store.menu.logout');
    });

    it('should return the focus to the button when the menu closes', () => {
      trigger.focus();
      trigger.click();
      fixture.detectChanges();

      fixture.debugElement
        .query(By.directive(MatMenuTrigger))
        .injector.get(MatMenuTrigger)
        .closeMenu();
      fixture.detectChanges();

      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(trigger);
    });

    it('should have no accessibility violations', async () => {
      const results = await axe(fixture.nativeElement);

      expect(results).toHaveNoViolations();
    });
  });
});
