import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NavigationService } from '@plastik/core/router-state';
import { PwaNavigationService } from '@plastik/eco-store/shared/utils';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { EcoStoreAuthFeatureForgotPasswordSentComponent } from './eco-store-auth-feature-forgot-password-sent.component';

describe('EcoStoreAuthFeatureForgotPasswordSentComponent', () => {
  let component: EcoStoreAuthFeatureForgotPasswordSentComponent;
  let fixture: ComponentFixture<EcoStoreAuthFeatureForgotPasswordSentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreAuthFeatureForgotPasswordSentComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        {
          provide: ecoStoreTenantStore,
          useValue: {
            tenant: vi.fn(() => ({})),
          },
        },
        {
          provide: NavigationService,
          useValue: { back: vi.fn() },
        },
        {
          provide: PwaNavigationService,
          useValue: { isStandalone: vi.fn(() => false) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreAuthFeatureForgotPasswordSentComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('paints the note about the spam folder as the info variant of the status binding', () => {
    const host: HTMLElement = fixture.nativeElement;
    const notes = host.querySelectorAll('[content] [data-status]');

    expect(notes).toHaveLength(1);
    expect(notes[0].getAttribute('data-status')).toBe('info');
    expect(notes[0].textContent).toContain('auth.forgotPasswordSent.checkSpam');
    expect(Array.from(notes[0].classList)).toEqual(
      expect.arrayContaining(['bg-status-bg', 'text-status-fg', 'border-status-edge'])
    );
  });

  it('keeps its icons away from assistive technology', () => {
    const host: HTMLElement = fixture.nativeElement;
    const icons = host.querySelectorAll('[content] mat-icon');

    expect(icons).toHaveLength(2);
    icons.forEach(icon => expect(icon.getAttribute('aria-hidden')).toBe('true'));
  });
});
